// Dashboard types - shared between server and client

export interface DaySummary {
    date: Date;
    dateStr: string; // "2026-01-25"
    appointmentCount: number;
    blockedCount: number;
    firstTime: string | null; // "09:00"
    lastTime: string | null; // "18:30"
    totalMinutes: number;
}

export interface SimpleAppointment {
    id: string;
    client_name: string;
    service_name: string;
    starts_at: string;
    duration_minutes: number;
    status: string;
}
