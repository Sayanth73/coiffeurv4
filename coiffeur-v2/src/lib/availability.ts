import { addMinutes, format, isAfter, isBefore, parse, startOfDay, isEqual, endOfDay } from "date-fns";
import { createClient, createAdminClient } from "./supabase/server";

export interface TimeSlot {
    time: string; // "09:00"
    available: boolean;
}

/**
 * Generates available time slots for a specific day.
 */
export async function getAvailableSlots(
    tenantId: string,
    date: Date,
    serviceDuration: number,
    openingHours: any
): Promise<TimeSlot[]> {
    const dayName = format(date, "eeee").toLowerCase();
    const dayConfig = openingHours[dayName];

    if (!dayConfig || !dayConfig.open || !dayConfig.close) {
        return [];
    }

    const slots: TimeSlot[] = [];
    const start = parse(dayConfig.open, "HH:mm", date);
    const end = parse(dayConfig.close, "HH:mm", date);

    // 1. Fetch existing appointments AND blocked slots for this tenant and date
    const supabaseAdmin = await createAdminClient();
    const dateStr = format(date, "yyyy-MM-dd");

    // Parallel fetch for better performance
    const [appointmentsResult, blockedResult] = await Promise.all([
        supabaseAdmin
            .from("appointments")
            .select("starts_at, ends_at")
            .eq("tenant_id", tenantId)
            .gte("starts_at", startOfDay(date).toISOString())
            .lte("starts_at", endOfDay(date).toISOString()),
        supabaseAdmin
            .from("blocked_slots")
            .select("starts_at, ends_at")
            .eq("tenant_id", tenantId)
            .lt("starts_at", endOfDay(date).toISOString())
            .gt("ends_at", startOfDay(date).toISOString())
    ]);

    const appointments = appointmentsResult.data || [];
    const blockedSlots = blockedResult.data || [];

    if (appointmentsResult.error) {
        console.error("[getAvailableSlots] Error fetching appointments:", appointmentsResult.error);
    }
    if (blockedResult.error) {
        console.error("[getAvailableSlots] Error fetching blocked slots:", blockedResult.error);
    }

    // Combine appointments and blocked slots for unified overlap check
    const allBlockedTimes = [
        ...appointments.map(a => ({ starts_at: a.starts_at, ends_at: a.ends_at })),
        ...blockedSlots.map(b => ({ starts_at: b.starts_at, ends_at: b.ends_at }))
    ];

    let currentSlot = start;
    const now = new Date();

    while (isBefore(addMinutes(currentSlot, serviceDuration), end) || isEqual(addMinutes(currentSlot, serviceDuration), end)) {
        const slotStr = format(currentSlot, "HH:mm");
        const slotEnd = addMinutes(currentSlot, serviceDuration);

        // Check if slot is in the past
        const isPast = isAfter(now, currentSlot) && format(now, "yyyy-MM-dd") === dateStr;

        // Check for overlaps with existing appointments AND blocked slots
        const isBooked = allBlockedTimes.some(block => {
            const blockStart = new Date(block.starts_at);
            const blockEnd = new Date(block.ends_at);

            // Overlap logic: (StartA < EndB) and (EndA > StartB)
            return isBefore(currentSlot, blockEnd) && isAfter(slotEnd, blockStart);
        });

        slots.push({
            time: slotStr,
            available: !isPast && !isBooked
        });

        // Strategy: Move by 30 minutes increments (configurable later)
        currentSlot = addMinutes(currentSlot, 30);
    }

    return slots;
}
