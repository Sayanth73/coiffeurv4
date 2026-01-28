"use client";

import { useState, useEffect } from "react";
import { format, addDays, startOfDay, isSameDay, addMinutes, isBefore } from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Clock, User, Calendar as CalendarIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Types (we'll move these to a shared file later)
interface SimpleAppointment {
    id: string;
    client_name: string;
    service_name: string; // We'll need to join this
    starts_at: string;
    duration_minutes: number;
    status: string;
}

interface DayViewProps {
    appointments: SimpleAppointment[];
    currentDate: Date;
    onDateChange: (date: Date) => void;
    openingTime?: string; // "09:00"
    closingTime?: string; // "19:00"
}

export default function DayView({
    appointments,
    currentDate,
    onDateChange,
    openingTime = "09:00",
    closingTime = "20:00"
}: DayViewProps) {

    // Generate time slots for the grid background
    const startHour = parseInt(openingTime.split(":")[0]);
    const endHour = parseInt(closingTime.split(":")[0]);
    const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);

    return (
        <div className="flex flex-col h-full bg-zinc-900/50 rounded-[32px] border border-white/5 overflow-hidden">
            {/* Header: Date Navigation */}
            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-black/40 backdrop-blur-sm">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => onDateChange(new Date())}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-zinc-400 hover:text-white text-xs font-bold uppercase tracking-wider transition-all"
                    >
                        Aujourd'hui
                    </button>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onDateChange(addDays(currentDate, -1))}
                            className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-all"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <h2 className="text-xl font-black text-white capitalize min-w-[200px] text-center">
                            {format(currentDate, "EEEE d MMMM", { locale: fr })}
                        </h2>
                        <button
                            onClick={() => onDateChange(addDays(currentDate, 1))}
                            className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-all"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Stats Summary */}
                <div className="flex items-center gap-6 text-sm">
                    <div className="flex flex-col items-end">
                        <span className="text-zinc-500 text-xs font-bold uppercase">Rendez-vous</span>
                        <span className="text-white font-black">{appointments.length}</span>
                    </div>
                </div>
            </div>

            {/* Scrollable Timeline Area */}
            <div className="flex-1 overflow-y-auto relative custom-scrollbar">
                <div className="min-h-[1200px] relative w-full pt-4">

                    {/* Time Grid Lines */}
                    {hours.map((hour) => (
                        <div key={hour} className="flex w-full h-[100px] group relative">
                            {/* Time Label */}
                            <div className="w-20 shrink-0 text-right pr-4">
                                <span className="text-zinc-500 font-bold -translate-y-2 inline-block text-sm">
                                    {hour}:00
                                </span>
                            </div>

                            {/* Horizontal Line Container (Clean - No Zebra) */}
                            <div className="flex-1 border-t border-white/10 group-hover:border-white/20 transition-colors relative">
                                {/* Half-hour marker */}
                                <div className="absolute top-1/2 left-0 right-0 border-t border-white/5 border-dashed" />
                            </div>
                        </div>
                    ))}

                    {/* Current Time Indicator (Red Line) */}
                    {isSameDay(new Date(), currentDate) && (
                        <CurrentTimeIndicator startHour={startHour} />
                    )}

                    {/* Appointments Render */}
                    <div className="absolute top-4 left-20 right-4 bottom-0">
                        <AnimatePresence>
                            {appointments.map((apt) => {
                                const start = new Date(apt.starts_at);
                                const startMinutes = (start.getHours() - startHour) * 60 + start.getMinutes();
                                const height = apt.duration_minutes * (100 / 60); // 100px per hour
                                const top = startMinutes * (100 / 60);
                                const isShort = apt.duration_minutes <= 30;

                                return (
                                    <motion.div
                                        key={apt.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="absolute left-0 right-0 px-2"
                                        style={{ top: `${top}px`, height: `${height}px` }}
                                    >
                                        <div className={`h-full w-full bg-zinc-100 text-zinc-900 rounded-lg shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all cursor-pointer relative overflow-hidden group border border-white/10 ${isShort ? 'pl-3 pr-4 py-1 flex items-center' : 'p-3'}`}>

                                            {/* Colored Accent Bar */}
                                            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[var(--tenant-primary)]" />

                                            <div className="relative z-10 w-full pl-1">
                                                <div className={`flex ${isShort ? 'items-center gap-4' : 'flex-col gap-0.5'}`}>

                                                    {/* Time & Client */}
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <span className="text-[11px] font-black text-zinc-400 font-mono tracking-tight bg-zinc-200/50 px-1.5 rounded-md">
                                                            {format(start, "HH:mm")}
                                                        </span>
                                                        <h4 className="font-bold text-black text-sm leading-tight truncate">
                                                            {apt.client_name}
                                                        </h4>
                                                    </div>

                                                    {/* Service Name */}
                                                    <p className={`text-xs text-zinc-500 font-semibold leading-tight ${isShort ? 'ml-auto truncate' : ''}`}>
                                                        {apt.service_name}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>

                </div>
            </div>
        </div>
    );
}

// Helper for Real-time Indicator
function CurrentTimeIndicator({ startHour }: { startHour: number }) {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 60000); // Update every minute
        return () => clearInterval(interval);
    }, []);

    const minutesFromStart = (now.getHours() - startHour) * 60 + now.getMinutes();
    if (minutesFromStart < 0) return null;

    const top = minutesFromStart * (100 / 60);

    return (
        <div
            className="absolute left-20 right-0 border-t-2 border-red-500 z-50 pointer-events-none flex items-center"
            style={{ top: `${top + 16}px` }} // +16 for the pt-4 offset
        >
            <div className="h-2 w-2 rounded-full bg-red-500 absolute -left-1" />
        </div>
    );
}
