"use server";

import { getAvailableSlots, TimeSlot } from "@/lib/availability";
import { getTenantById } from "@/lib/tenant";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { sendSMS } from "@/lib/sms";
import { addMinutes, format, endOfDay } from "date-fns";
import { fr } from "date-fns/locale";
import { revalidatePath } from "next/cache";
import { getCurrentTenantId } from "@/lib/dashboard-actions";

export async function fetchAvailableSlotsAction(
    tenantId: string,
    date: Date,
    serviceDuration: number
): Promise<TimeSlot[]> {
    const tenant = await getTenantById(tenantId);

    if (!tenant || !tenant.opening_hours) {
        return [];
    }

    return await getAvailableSlots(tenantId, date, serviceDuration, tenant.opening_hours);
}

export async function createAppointmentAction(formData: {
    tenantId: string;
    serviceId: string;
    serviceName: string;
    date: Date;
    time: string;
    clientPhone: string;
    clientName: string;
}) {
    // 1. Double-check availability (Race condition prevention)
    // We fetch the opening hours via getTenantById to reuse getAvailableSlots logic
    const tenant = await getTenantById(formData.tenantId);
    if (!tenant || !tenant.opening_hours) {
        return { success: false, error: "Salon introuvable." };
    }

    const supabaseAdmin = await createAdminClient();
    // Fetch the service for duration (could be optimized by passing duration in form)
    const { data: service } = await supabaseAdmin
        .from('services')
        .select('duration_minutes')
        .eq('id', formData.serviceId)
        .single();

    if (!service) return { success: false, error: "Service introuvable." };

    const slots = await getAvailableSlots(formData.tenantId, formData.date, service.duration_minutes, tenant.opening_hours);
    const selectedSlot = slots.find(s => s.time === formData.time);

    if (!selectedSlot || !selectedSlot.available) {
        return { success: false, error: "Ce créneau a été réservé entre temps. Veuillez en choisir un autre." };
    }

    // 2. Calculate final times
    const [hours, minutes] = formData.time.split(":").map(Number);
    const startsAt = new Date(formData.date);
    startsAt.setHours(hours, minutes, 0, 0);
    const endsAt = addMinutes(startsAt, service.duration_minutes);

    // 3. Insert into database (using admin client to bypass misconfigured RLS)
    const { data, error } = await supabaseAdmin
        .from('appointments')
        .insert({
            tenant_id: formData.tenantId,
            service_id: formData.serviceId,
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            client_phone: formData.clientPhone,
            client_name: formData.clientName,
            status: 'booked'
        })
        .select()
        .single();

    if (error) {
        console.error('Booking error:', error);
        return { success: false, error: error.message };
    }

    // 4. Send SMS Confirmation (Non-blocking failure)
    try {
        const formattedDate = format(startsAt, "d MMMM à HH:mm", { locale: fr });
        await sendSMS({
            to: formData.clientPhone,
            message: `Bonjour ${formData.clientName}, votre rendez-vous chez Coiffeur pour "${formData.serviceName}" est confirmé le ${formattedDate}. À bientôt !`
        });
    } catch (smsError) {
        // We log the error but we DO NOT fail the request, because the booking is secured in DB.
        console.error("Failed to send confirmation SMS:", smsError);
    }

    revalidatePath('/dashboard');
    return { success: true, appointment: data };
}

export async function getServicesForBooking() {
    const tenantId = await getCurrentTenantId();
    if (!tenantId) return [];

    const supabaseAdmin = await createAdminClient();

    const { data: services, error } = await supabaseAdmin
        .from('services')
        .select('id, name, duration_minutes, price')
        .eq('tenant_id', tenantId)
        .eq('is_active', true)
        .order('name');

    if (error) {
        console.error("Error fetching services:", error);
        return [];
    }

    return services;
}

export async function cancelAppointmentAction(appointmentId: string) {
    // 1. Security: Verify tenant ownership
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant) return { success: false, error: "Non autorisé." };

    // 2. Fetch appointment details (for SMS and verification)
    const supabaseAdmin = await createAdminClient();
    const { data: appointment, error: fetchError } = await supabaseAdmin
        .from('appointments')
        .select('client_phone, client_name, starts_at, tenant_id')
        .eq('id', appointmentId)
        .eq('tenant_id', currentUserTenant)
        .single();

    if (fetchError || !appointment) {
        return { success: false, error: "Rendez-vous introuvable ou non autorisé." };
    }

    // 2. Delete the appointment (using admin client to bypass misconfigured RLS)
    const { error } = await supabaseAdmin
        .from('appointments')
        .delete()
        .eq('id', appointmentId);

    if (error) {
        console.error("Cancel error:", error);
        return { success: false, error: "Impossible d'annuler le rendez-vous." };
    }

    // 3. Send SMS (Non-blocking)
    if (appointment.client_phone) {
        try {
            const dateStr = format(new Date(appointment.starts_at), "d MMMM à HH:mm", { locale: fr });
            await sendSMS({
                to: appointment.client_phone,
                message: `Bonjour ${appointment.client_name}, votre rendez-vous du ${dateStr} a bien été annulé.`
            });
        } catch (smsError) {
            console.error("Failed to send cancellation SMS:", smsError);
        }
    }

    revalidatePath('/dashboard');
    return { success: true };
}

export async function blockSlotAction(formData: {
    tenantId: string;
    date: Date;
    endDate?: Date; // Support multi-day blocks
    time: string;
    duration?: number; // Minutes for partial day, or null for full day
    reason: string;
    isFullDay?: boolean;
}) {
    const supabase = await createClient();

    // Security: Verify tenant ownership again
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== formData.tenantId) {
        return { success: false, error: "Non autorisé." };
    }

    // 1. Calculate final times
    const [hours, minutes] = formData.time.split(":").map(Number);
    const startsAt = new Date(formData.date);
    startsAt.setHours(hours, minutes, 0, 0);

    let endsAt: Date;
    if (formData.isFullDay && formData.endDate) {
        endsAt = endOfDay(new Date(formData.endDate));
    } else {
        endsAt = addMinutes(startsAt, formData.duration || 60);
    }

    // 2. Overlap Check: Check for existing blocked slots that overlap
    const { data: overlapping } = await supabase
        .from('blocked_slots')
        .select('id')
        .eq('tenant_id', formData.tenantId)
        .or(`starts_at.lte.${endsAt.toISOString()},ends_at.gte.${startsAt.toISOString()}`)
        .limit(1);

    // Note: We use the logic (StartA < EndB) AND (EndA > StartB) for overlap
    // But since it's SQL, we check if there's any record that satisfies it.
    // Let's refine the query for more precision:
    const { data: preciseOverlap } = await supabase
        .from('blocked_slots')
        .select('id')
        .eq('tenant_id', formData.tenantId)
        .filter('starts_at', 'lt', endsAt.toISOString())
        .filter('ends_at', 'gt', startsAt.toISOString())
        .limit(1);

    if (preciseOverlap && preciseOverlap.length > 0) {
        return { success: false, error: "Un blocage existe déjà sur cette période." };
    }

    // 3. Insert into blocked_slots table (using admin client to bypass misconfigured RLS)
    const supabaseAdmin = await createAdminClient();
    const { error } = await supabaseAdmin
        .from('blocked_slots')
        .insert({
            tenant_id: formData.tenantId,
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            reason: formData.reason
        });

    if (error) {
        console.error('Block slot error:', error);
        return { success: false, error: "Impossible de créer le blocage." };
    }

    revalidatePath('/dashboard');
    return { success: true };
}

export async function updateAppointmentAction(
    appointmentId: string,
    formData: {
        tenantId: string;
        serviceId: string;
        date: Date;
        time: string;
        clientPhone: string;
        clientName: string;
    }
) {
    const supabaseAdmin = await createAdminClient();

    // 1. Security: Verify tenant ownership
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== formData.tenantId) {
        return { success: false, error: "Non autorisé." };
    }

    // 2. Fetch current appointment and salon info
    const [aptResult, tenant] = await Promise.all([
        supabaseAdmin.from('appointments').select('*').eq('id', appointmentId).eq('tenant_id', formData.tenantId).single(),
        getTenantById(formData.tenantId)
    ]);

    const currentApt = aptResult.data;

    if (aptResult.error || !currentApt || !tenant || !tenant.opening_hours) {
        console.error("Update Pre-check Error:", aptResult.error);
        return { success: false, error: "Rendez-vous ou salon introuvable." };
    }

    // 3. Fetch service duration
    const { data: service, error: serviceError } = await supabaseAdmin
        .from('services')
        .select('duration_minutes, name')
        .eq('id', formData.serviceId)
        .single();

    if (serviceError || !service) return { success: false, error: "Service introuvable." };

    // 3. Calculate times
    const [hours, minutes] = formData.time.split(":").map(Number);
    const startsAt = new Date(formData.date);
    startsAt.setHours(hours, minutes, 0, 0);
    const endsAt = addMinutes(startsAt, service.duration_minutes);

    // 4. Overlap Check (Excluding the current appointment itself)
    const slots = await getAvailableSlots(formData.tenantId, formData.date, service.duration_minutes, tenant.opening_hours);

    // 4. Overlap Check (Excluding the current appointment itself)
    const { data: overlapping } = await supabaseAdmin
        .from('appointments')
        .select('id')
        .eq('tenant_id', formData.tenantId)
        .neq('id', appointmentId)
        .filter('starts_at', 'lt', endsAt.toISOString())
        .filter('ends_at', 'gt', startsAt.toISOString())
        .limit(1);

    const { data: overlappingBlocked } = await supabaseAdmin
        .from('blocked_slots')
        .select('id')
        .eq('tenant_id', formData.tenantId)
        .filter('starts_at', 'lt', endsAt.toISOString())
        .filter('ends_at', 'gt', startsAt.toISOString())
        .limit(1);

    if ((overlapping && overlapping.length > 0) || (overlappingBlocked && overlappingBlocked.length > 0)) {
        return { success: false, error: "Ce créneau n'est pas disponible." };
    }

    // 5. Update database (using admin client to bypass misconfigured RLS)
    const { error } = await supabaseAdmin
        .from('appointments')
        .update({
            service_id: formData.serviceId,
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            client_phone: formData.clientPhone,
            client_name: formData.clientName
        })
        .eq('id', appointmentId)
        .eq('tenant_id', formData.tenantId);

    if (error) {
        console.error('Update appointment error:', error);
        return { success: false, error: error.message };
    }

    // 6. SMS (Optional notification for reschedule)
    const isRescheduled = currentApt.starts_at !== startsAt.toISOString();
    if (isRescheduled && formData.clientPhone) {
        try {
            const formattedDate = format(startsAt, "d MMMM à HH:mm", { locale: fr });
            await sendSMS({
                to: formData.clientPhone,
                message: `Bonjour ${formData.clientName}, votre rendez-vous a été décalé au ${formattedDate}. Cordialement.`
            });
        } catch (smsError) {
            console.error("Reschedule SMS error:", smsError);
        }
    }

    revalidatePath('/dashboard');
    return { success: true };
}

export async function updateBlockedSlotAction(
    slotId: string,
    formData: {
        tenantId: string;
        date: Date;
        endDate?: Date;
        time: string;
        duration?: number;
        reason: string;
        isFullDay?: boolean;
    }
) {
    const supabaseAdmin = await createAdminClient();

    // 1. Security: Verify tenant ownership
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== formData.tenantId) {
        return { success: false, error: "Non autorisé." };
    }

    // Calculate final times
    const [hours, minutes] = formData.time.split(":").map(Number);
    const startsAt = new Date(formData.date);
    startsAt.setHours(hours, minutes, 0, 0);

    let endsAt: Date;
    if (formData.isFullDay && formData.endDate) {
        endsAt = endOfDay(new Date(formData.endDate));
    } else {
        endsAt = addMinutes(startsAt, formData.duration || 60);
    }

    // Overlap Check (Excluding current)
    const { data: preciseOverlap } = await supabaseAdmin
        .from('blocked_slots')
        .select('id')
        .eq('tenant_id', formData.tenantId)
        .neq('id', slotId)
        .filter('starts_at', 'lt', endsAt.toISOString())
        .filter('ends_at', 'gt', startsAt.toISOString())
        .limit(1);

    if (preciseOverlap && preciseOverlap.length > 0) {
        return { success: false, error: "Un blocage existe déjà sur cette période." };
    }


    const { error } = await supabaseAdmin
        .from('blocked_slots')
        .update({
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            reason: formData.reason
        })
        .eq('id', slotId);

    if (error) {
        console.error('Update block slot error:', error);
        return { success: false, error: "Erreur lors de la mise à jour." };
    }

    revalidatePath('/dashboard');
    return { success: true };
}

export async function deleteBlockedSlotAction(slotId: string) {
    const supabase = await createClient();

    // Security: Verify tenant ownership
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant) return { success: false, error: "Non autorisé." };

    const supabaseAdmin = await createAdminClient();
    const { error } = await supabaseAdmin
        .from('blocked_slots')
        .delete()
        .eq('id', slotId)
        .eq('tenant_id', currentUserTenant);

    if (error) {
        console.error("Delete blocked slot error:", error);
        return { success: false, error: "Impossible de supprimer le blocage." };
    }

    revalidatePath('/dashboard');
    return { success: true };
}

// Import getWeekSummary for the action
import { getWeekSummary } from "@/lib/dashboard-actions";
import type { DaySummary } from "@/lib/dashboard-types";

/**
 * Server Action to fetch week summary for client components.
 */
export async function fetchWeekSummaryAction(weekStartDate: Date): Promise<DaySummary[]> {
    return await getWeekSummary(weekStartDate);
}
export async function checkoutAppointmentAction(
    appointmentId: string,
    paymentData: {
        amount: number;
        method: 'card' | 'cash' | 'transfer';
        tenantId: string;
        paymentDate?: Date; // Optional backdating
    }
) {
    const supabaseAuth = await createClient();
    const { data: { user } } = await supabaseAuth.auth.getUser(); // Using existing supabase.auth.getUser()

    if (!user) return { success: false, error: "Non authentifié." };

    // 1. Security: Verify tenant access
    const currentUserTenant = await getCurrentTenantId();
    // Allow admin bypass or explicit tenant check
    if (!currentUserTenant || currentUserTenant !== paymentData.tenantId) {
        // Double check if user is admin/staff of this tenant through RLS implicitly?
        // Better to be strict:
        // For now, assume getCurrentTenantId handles the session logic correctly.
        return { success: false, error: "Non autorisé." };
    }

    const supabaseAdmin = await createAdminClient();
    // 2. Fetch current status to prevent double checkout
    const { data: currentApt } = await supabaseAdmin
        .from('appointments')
        .select('status')
        .eq('id', appointmentId)
        .single();

    if (currentApt?.status === 'completed') {
        return { success: false, error: "Ce rendez-vous est déjà encaissé." };
    }

    // Determine payment date (backdated or now)
    const paidAt = paymentData.paymentDate ? new Date(paymentData.paymentDate).toISOString() : new Date().toISOString();

    // 3. Update with Audit Trail, Price Precision, and Custom Date (using admin client to bypass misconfigured RLS)
    const { error } = await supabaseAdmin
        .from('appointments')
        .update({
            status: 'completed',
            payment_method: paymentData.method,
            price_paid: Math.round(paymentData.amount * 100) / 100, // Precision enforcement
            paid_at: paidAt,
            paid_by_id: user.id // Audit Trail: Who did this?
        })
        .eq('id', appointmentId)
        .eq('tenant_id', paymentData.tenantId);

    if (error) {
        console.error('Professional Checkout Error:', error);
        return { success: false, error: "L'opération a échoué. Veuillez vérifier votre connexion et réessayer." };
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/finances');
    return { success: true };
}

/**
 * Story 5.3: Z-Ticket / Daily Summary
 * Fetches financial aggregates for the current day
 */
export async function getDailyFinanceAction(tenantId: string, date?: Date) {
    // Security check
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    const queryDate = date ? new Date(date) : new Date();
    queryDate.setHours(0, 0, 0, 0);
    const startOfDay = queryDate.toISOString();

    const end = new Date(queryDate);
    end.setHours(23, 59, 59, 999);
    const endOfDay = end.toISOString();

    console.log("[Z-Ticket Debug] Start:", startOfDay, "End:", endOfDay, "Tenant:", tenantId);

    const supabaseAdmin = await createAdminClient();

    const { data, error } = await supabaseAdmin
        .from('appointments')
        .select('price_paid, payment_method, status, paid_at')
        .eq('tenant_id', tenantId)
        .eq('status', 'completed')
        .gte('paid_at', startOfDay)
        .lte('paid_at', endOfDay);

    if (data) {
        console.log("[Z-Ticket Debug] Found rows:", data.length, data);
    }

    if (error) {
        console.error('Error fetching daily finance:', error);
        return { total: 0, card: 0, cash: 0, transfer: 0, count: 0 };
    }

    const summary = (data || []).reduce((acc, apt) => {
        const amount = Number(apt.price_paid || 0);
        acc.total += amount;
        acc.count += 1;
        if (apt.payment_method === 'card') acc.card += amount;
        if (apt.payment_method === 'cash') acc.cash += amount;
        if (apt.payment_method === 'transfer') acc.transfer += amount;
        return acc;
    }, { total: 0, card: 0, cash: 0, transfer: 0, count: 0 });

    return summary;
}

/**
 * Story 6.1: Advanced Analytics
 * Fetches detailed financial stats for a given date range.
 */
export async function getAdvancedFinancialStatsAction(tenantId: string, fromDate: Date, toDate: Date) {
    console.log("--- FINANCIAL STATS DEBUG ---");
    console.log("Tenant:", tenantId);
    console.log("Range:", fromDate.toISOString(), "->", toDate.toISOString());

    // Security check
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Unauthorized");
    }

    const supabaseAdmin = await createAdminClient();

    const { data, error } = await supabaseAdmin
        .from('appointments')
        .select('id, price_paid, payment_method, status, paid_at, paid_by_id')
        .eq('tenant_id', tenantId)
        .eq('status', 'completed')
        .gte('paid_at', fromDate.toISOString())
        .lte('paid_at', toDate.toISOString());

    if (error) {
        console.error('Error fetching analytics:', error);
        return null;
    }

    console.log("Found Appointments:", data?.length);
    if (data && data.length > 0) console.log("Sample:", data[0]);
    console.log("-----------------------------");

    // Aggregations
    const stats = {
        totalRevenue: 0,
        totalCount: 0,
        averageTicket: 0,
        byPaymentMethod: { card: 0, cash: 0, transfer: 0 } as Record<string, number>,
        byStaff: {} as Record<string, { total: number, count: number }>,
        byDate: {} as Record<string, number>
    };

    (data || []).forEach(apt => {
        const amount = Number(apt.price_paid || 0);
        stats.totalRevenue += amount;
        stats.totalCount += 1;

        // Payment Method
        const method = apt.payment_method || 'unknown';
        if (!stats.byPaymentMethod[method]) stats.byPaymentMethod[method] = 0;
        stats.byPaymentMethod[method] += amount;

        // Staff (paid_by_id) - In future, join with users table for names
        const staffId = apt.paid_by_id || 'unknown';
        if (!stats.byStaff[staffId]) stats.byStaff[staffId] = { total: 0, count: 0 };
        stats.byStaff[staffId].total += amount;
        stats.byStaff[staffId].count += 1;

        // By Date (Day)
        const dayKey = new Date(apt.paid_at).toISOString().split('T')[0];
        if (!stats.byDate[dayKey]) stats.byDate[dayKey] = 0;
        stats.byDate[dayKey] += amount;
    });

    // Final Calc
    stats.averageTicket = stats.totalCount > 0 ? stats.totalRevenue / stats.totalCount : 0;

    return stats;
}

/**
 * Story 6.2: Accounting Export
 * Generates a CSV export of all sales for a period.
 */
export async function exportAccountingDataAction(tenantId: string, fromDate: Date, toDate: Date) {
    const supabase = await createClient();

    const supabaseAdmin = await createAdminClient();

    // Fetch appointments with potential items
    const { data, error } = await supabaseAdmin
        .from('appointments')
        .select(`
            id, 
            price_paid, 
            paid_at, 
            client_name, 
            payment_method, 
            status,
            sale_items (
                id,
                description,
                item_type,
                total_price,
                tax_rate
            )
        `)
        .eq('tenant_id', tenantId)
        .eq('status', 'completed')
        .gte('paid_at', fromDate.toISOString())
        .lte('paid_at', toDate.toISOString())
        .order('paid_at', { ascending: true });

    if (error) {
        throw new Error(error.message);
    }

    // Headers
    let csv = "Date;N° Ticket;Client;Désignation;Type;Prix HT;TVA;Prix TTC;Paiement\n";

    data.forEach(apt => {
        const date = new Date(apt.paid_at).toLocaleDateString("fr-FR");
        const ticketId = apt.id.slice(0, 8); // Short ID
        const client = apt.client_name || "Client de passage";
        const method = apt.payment_method === 'card' ? 'CB' : apt.payment_method === 'cash' ? 'Espèces' : 'Virement';

        // Case A: Granular Items exist
        if (apt.sale_items && apt.sale_items.length > 0) {
            apt.sale_items.forEach((item: any) => {
                const ttc = Number(item.total_price);
                const taxRate = Number(item.tax_rate) || 20;
                const ht = ttc / (1 + taxRate / 100);
                const tva = ttc - ht;

                csv += `${date};${ticketId};${client};${item.description};${item.item_type === 'product' ? 'PRODUIT' : 'SERVICE'};${ht.toFixed(2)};${tva.toFixed(2)};${ttc.toFixed(2)};${method}\n`;
            });
        }
        // Case B: Legacy (No items, just global price)
        else {
            const ttc = Number(apt.price_paid);
            const taxRate = 20; // Default assuming services are 20%
            const ht = ttc / (1 + taxRate / 100);
            const tva = ttc - ht;

            // Assume it's a Service if no details
            csv += `${date};${ticketId};${client};Prestation Coiffure;SERVICE;${ht.toFixed(2)};${tva.toFixed(2)};${ttc.toFixed(2)};${method}\n`;
        }
    });

    return csv;
}

/**
 * Fetches all active services for a tenant to be used in the checkout
 */
export async function getTenantServicesAction(tenantId: string) {
    const supabase = await createClient();

    // Security check
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    const supabaseAdmin = await createAdminClient();

    const { data, error } = await supabaseAdmin
        .from('services')
        .select('id, name, price, duration_minutes')
        .eq('tenant_id', tenantId)
        .eq('is_active', true)
        .order('name', { ascending: true });

    if (error) {
        console.error('Error fetching tenant services:', error);
        return [];
    }

    return data || [];
}

/**
 * Creates a new service for the tenant.
 */
export async function createServiceAction(tenantId: string, service: { name: string; price: number; duration_minutes: number; description?: string }) {
    const supabase = await createClient();

    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    const supabaseAdmin = await createAdminClient();
    const { data, error } = await supabaseAdmin
        .from('services')
        .insert({
            tenant_id: tenantId,
            name: service.name,
            price: service.price,
            duration_minutes: service.duration_minutes,
            description: service.description || null,
            is_active: true
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating service:', error);
        throw new Error(error.message);
    }

    revalidatePath('/dashboard/services');
    return data;
}

/**
 * Updates an existing service.
 */
export async function updateServiceAction(tenantId: string, serviceId: string, updates: { name?: string; price?: number; duration_minutes?: number; description?: string; is_active?: boolean }) {
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    const supabaseAdmin = await createAdminClient();
    const { data, error } = await supabaseAdmin
        .from('services')
        .update(updates)
        .eq('id', serviceId)
        .eq('tenant_id', tenantId)
        .select()
        .single();

    if (error) {
        console.error('Error updating service:', error);
        throw new Error(error.message);
    }

    revalidatePath('/dashboard/services');
    return data;
}

/**
 * Deletes (or deactivates) a service.
 */
export async function deleteServiceAction(tenantId: string, serviceId: string) {
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    // Soft delete: just set is_active to false (using admin client to bypass misconfigured RLS)
    const supabaseAdmin = await createAdminClient();
    const { error } = await supabaseAdmin
        .from('services')
        .update({ is_active: false })
        .eq('id', serviceId)
        .eq('tenant_id', tenantId);

    if (error) {
        console.error('Error deleting service:', error);
        throw new Error(error.message);
    }

    revalidatePath('/dashboard/services');
    return { success: true };
}

// ============================================================
//                    PRODUCTS ACTIONS
// ============================================================

/**
 * Fetches all active products for a tenant.
 */
export async function getProductsAction(tenantId: string) {
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    const supabaseAdmin = await createAdminClient();

    const { data, error } = await supabaseAdmin
        .from('products')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('is_active', true)
        .order('name', { ascending: true });

    if (error) {
        console.error('Error fetching products:', error);
        return [];
    }

    return data || [];
}

/**
 * Creates a new product for the tenant.
 */
export async function createProductAction(tenantId: string, product: { name: string; price: number; stock_quantity?: number; description?: string }) {
    const supabase = await createClient();

    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    const supabaseAdmin = await createAdminClient();
    const { data, error } = await supabaseAdmin
        .from('products')
        .insert({
            tenant_id: tenantId,
            name: product.name,
            price: product.price,
            stock_quantity: product.stock_quantity || 0,
            description: product.description || null,
            is_active: true
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating product:', error);
        throw new Error(error.message);
    }

    revalidatePath('/dashboard/products');
    return data;
}

/**
 * Updates an existing product.
 */
export async function updateProductAction(tenantId: string, productId: string, updates: { name?: string; price?: number; stock_quantity?: number; description?: string; is_active?: boolean }) {
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    const supabaseAdmin = await createAdminClient();
    const { data, error } = await supabaseAdmin
        .from('products')
        .update(updates)
        .eq('id', productId)
        .eq('tenant_id', tenantId)
        .select()
        .single();

    if (error) {
        console.error('Error updating product:', error);
        throw new Error(error.message);
    }

    revalidatePath('/dashboard/products');
    return data;
}

/**
 * Deletes (deactivates) a product.
 */
export async function deleteProductAction(tenantId: string, productId: string) {
    const currentUserTenant = await getCurrentTenantId();
    if (!currentUserTenant || currentUserTenant !== tenantId) {
        throw new Error("Non autorisé");
    }

    const supabaseAdmin = await createAdminClient();
    const { error } = await supabaseAdmin
        .from('products')
        .update({ is_active: false })
        .eq('id', productId)
        .eq('tenant_id', tenantId);

    if (error) {
        console.error('Error deleting product:', error);
        throw new Error(error.message);
    }

    revalidatePath('/dashboard/products');
    return { success: true };
}
