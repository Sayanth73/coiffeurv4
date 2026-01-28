import { createClient, createAdminClient } from "@/lib/supabase/server";
import { startOfDay, endOfDay, addDays, startOfWeek, format, isBefore, isAfter } from "date-fns";

export async function getDashboardAppointments(date: Date) {
    const tenantId = await getCurrentTenantId();
    if (!tenantId) return [];

    const supabaseAdmin = await createAdminClient();

    // Parallel Fetching: Appointments + Blocked Slots
    const [appointmentsResult, blockedResult] = await Promise.all([
        supabaseAdmin
            .from("appointments")
            .select(`
                id,
                starts_at,
                ends_at,
                client_name,
                client_phone,
                service_id,
                status,
                price_paid,
                payment_method,
                services (name, duration_minutes, price)
            `)
            .eq("tenant_id", tenantId)
            .gte("starts_at", startOfDay(date).toISOString())
            .lte("starts_at", endOfDay(date).toISOString())
            .order("starts_at", { ascending: true }),

        supabaseAdmin
            .from("blocked_slots")
            .select('*')
            .eq("tenant_id", tenantId)
            .lt("starts_at", endOfDay(date).toISOString())
            .gt("ends_at", startOfDay(date).toISOString())
    ]);

    if (appointmentsResult.error || blockedResult.error) {
        console.error("DEBUG - Fetch Error:", appointmentsResult.error || blockedResult.error);
        return [];
    }

    console.log(`[Dashboard Fetch] Date: ${format(date, 'yyyy-MM-dd')}, Tenant: ${tenantId}, Apps: ${appointmentsResult.data?.length}, Blocked: ${blockedResult.data?.length}`);

    // Type definitions
    type AppointmentWithService = {
        id: string; starts_at: string; ends_at: string; client_name: string; client_phone: string; status: string;
        services: { name: string; duration_minutes: number; } | null;
    };

    // 1. Process Normal Appointments
    const appointments = (appointmentsResult.data as unknown as any[]).map(apt => {
        const start = new Date(apt.starts_at);
        const end = new Date(apt.ends_at);
        const diffMinutes = Math.round((end.getTime() - start.getTime()) / 60000);
        return {
            id: apt.id,
            starts_at: apt.starts_at,
            ends_at: apt.ends_at,
            service_name: apt.services?.name || "Service Inconnu",
            service_id: apt.service_id,
            service_price: apt.services?.price || 0,
            duration_minutes: apt.services?.duration_minutes || diffMinutes || 30,
            client_name: apt.client_name || "Client",
            client_phone: apt.client_phone,
            status: apt.status,
            price_paid: apt.price_paid,
            payment_method: apt.payment_method
        };
    });

    // 2. Process Blocked Slots (Convert to Appointment Shape)
    const blockedSlots = (blockedResult.data || []).map(slot => {
        const start = new Date(slot.starts_at);
        const end = new Date(slot.ends_at);
        const diffMinutes = Math.round((end.getTime() - start.getTime()) / 60000);
        return {
            id: slot.id,
            starts_at: slot.starts_at,
            ends_at: slot.ends_at,
            service_name: "Indisponible",
            duration_minutes: diffMinutes,
            client_name: slot.reason || "Pause / Bloqué",
            status: 'blocked'
        };
    });

    // 3. Merge & Sort
    const allItems = [...appointments, ...blockedSlots].sort((a, b) =>
        new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
    );

    return allItems;
}

export async function getCurrentTenantId() {
    // 1. Get Logged User using standard client (to verify auth)
    const supabaseAuth = await createClient();
    const { data: { user } } = await supabaseAuth.auth.getUser();

    if (!user) return null;

    // 2. Create Admin Client
    const supabaseAdmin = await createAdminClient();

    // 3. Get Tenant from user_roles
    const { data: role } = await supabaseAdmin
        .from('user_roles')
        .select('tenant_id')
        .eq('user_id', user.id)
        .single();

    return role?.tenant_id || null;
}

// Import types
import { DaySummary } from "@/lib/dashboard-types";
export type { DaySummary };

/**
 * Fetches a week's worth of appointment summaries.
 * Returns an array of 7 DaySummary objects.
 */
export async function getWeekSummary(weekStartDate: Date): Promise<DaySummary[]> {
    const tenantId = await getCurrentTenantId();
    if (!tenantId) return [];

    const supabaseAdmin = await createAdminClient();

    // Calculate week boundaries (Monday to Sunday if using startOfWeek with Monday)
    const weekStart = startOfDay(weekStartDate);
    const weekEnd = endOfDay(addDays(weekStart, 6));

    // Parallel fetch for entire week
    const [appointmentsResult, blockedResult] = await Promise.all([
        supabaseAdmin
            .from("appointments")
            .select("starts_at, ends_at")
            .eq("tenant_id", tenantId)
            .gte("starts_at", weekStart.toISOString())
            .lte("starts_at", weekEnd.toISOString())
            .order("starts_at", { ascending: true }),
        supabaseAdmin
            .from("blocked_slots")
            .select("starts_at, ends_at")
            .eq("tenant_id", tenantId)
            .lt("starts_at", weekEnd.toISOString())
            .gt("ends_at", weekStart.toISOString())
    ]);

    const appointments = appointmentsResult.data || [];
    const blockedSlots = blockedResult.data || [];

    // Initialize 7 days
    const summaries: DaySummary[] = [];

    for (let i = 0; i < 7; i++) {
        const dayDate = addDays(weekStart, i);
        const dateStr = format(dayDate, "yyyy-MM-dd");

        // Filter items for this day
        const dayAppointments = appointments.filter(a =>
            format(new Date(a.starts_at), "yyyy-MM-dd") === dateStr
        );
        const dayBlocked = blockedSlots.filter(b => {
            const blockStart = new Date(b.starts_at);
            const blockEnd = new Date(b.ends_at);
            return isBefore(blockStart, endOfDay(dayDate)) && isAfter(blockEnd, startOfDay(dayDate));
        });

        // Combine all items for time calculations
        const allItems = [...dayAppointments, ...dayBlocked].sort((a, b) =>
            new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
        );

        // Calculate first/last times
        let firstTime: string | null = null;
        let lastTime: string | null = null;
        let totalMinutes = 0;

        if (allItems.length > 0) {
            firstTime = format(new Date(allItems[0].starts_at), "HH:mm");
            const lastItem = allItems[allItems.length - 1];
            lastTime = format(new Date(lastItem.ends_at), "HH:mm");

            // Sum up appointment durations
            dayAppointments.forEach(a => {
                const start = new Date(a.starts_at);
                const end = new Date(a.ends_at);
                totalMinutes += Math.round((end.getTime() - start.getTime()) / 60000);
            });
        }

        summaries.push({
            date: dayDate,
            dateStr,
            appointmentCount: dayAppointments.length,
            blockedCount: dayBlocked.length,
            firstTime,
            lastTime,
            totalMinutes
        });
    }

    return summaries;
}
