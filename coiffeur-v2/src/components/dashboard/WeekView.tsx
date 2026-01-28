"use client";

import { useState } from "react";
import { format, addDays, isSameDay, startOfWeek } from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Calendar, Clock, Coffee } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { DaySummary } from "@/lib/dashboard-types";

// --- Types ---
interface WeekViewProps {
    weekSummary: DaySummary[];
    currentWeekStart: Date;
    onWeekChange: (newWeekStart: Date) => void;
    onDaySelect: (date: Date) => void;
}

// --- Component ---
export default function WeekView({
    weekSummary,
    currentWeekStart,
    onWeekChange,
    onDaySelect
}: WeekViewProps) {
    const today = new Date();

    const goToPreviousWeek = () => {
        onWeekChange(addDays(currentWeekStart, -7));
    };

    const goToNextWeek = () => {
        onWeekChange(addDays(currentWeekStart, 7));
    };

    const goToThisWeek = () => {
        onWeekChange(startOfWeek(new Date(), { weekStartsOn: 1 }));
    };

    // Format week range for header
    const weekEndDate = addDays(currentWeekStart, 6);
    const weekRangeText = `${format(currentWeekStart, "d MMM", { locale: fr })} - ${format(weekEndDate, "d MMM yyyy", { locale: fr })}`;

    return (
        <div className="flex flex-col h-full bg-[#09090B]/80 backdrop-blur-2xl rounded-[24px] border border-white/[0.08] shadow-[0_0_0_1px_rgba(255,255,255,0.02)] overflow-hidden relative">

            {/* Ambient Glows (Matching DayView) */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

            {/* --- Header (Height matched to DayView) --- */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-white/[0.06] relative z-20">
                <div className="flex items-center gap-6">
                    <button
                        id="current-week-btn"
                        onClick={goToThisWeek}
                        className="px-4 py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.05] rounded-lg text-zinc-300 hover:text-white text-xs font-semibold tracking-wide transition-all shadow-sm"
                        aria-label="Cette semaine"
                    >
                        Cette semaine
                    </button>

                    <div className="flex items-center gap-4">
                        <button
                            id="prev-week-btn"
                            onClick={goToPreviousWeek}
                            className="p-2 rounded-full hover:bg-white/[0.08] text-zinc-400 hover:text-white transition-all transition-colors"
                            aria-label="Semaine précédente"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col items-center">
                            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-zinc-400 capitalize tracking-tight">
                                {weekRangeText}
                            </h2>
                            <span className="text-xs text-zinc-500 font-medium tracking-widest uppercase opacity-60">Vue Hebdomadaire</span>
                        </div>

                        <button
                            id="next-week-btn"
                            onClick={goToNextWeek}
                            className="p-2 rounded-full hover:bg-white/[0.08] text-zinc-400 hover:text-white transition-all transition-colors"
                            aria-label="Semaine suivante"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Right section (Empty for alignment with DayView) */}
                <div className="flex items-center gap-4">
                    <div className="w-[140px] h-9" /> {/* Visual spacer for DayView's buttons */}
                </div>
            </div>

            {/* Week Grid */}
            <div className="flex-1 overflow-auto p-6 relative z-10 custom-scrollbar">
                <motion.div
                    className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-7"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    {weekSummary.map((day, index) => (
                        <DaySummaryCard
                            key={day.dateStr}
                            day={day}
                            isToday={isSameDay(day.date, today)}
                            onClick={() => onDaySelect(day.date)}
                            index={index}
                        />
                    ))}
                </motion.div>
            </div>
        </div>
    );
}

// --- Day Summary Card ---
interface DaySummaryCardProps {
    day: DaySummary;
    isToday: boolean;
    onClick: () => void;
    index: number;
}

function DaySummaryCard({ day, isToday, onClick, index }: DaySummaryCardProps) {
    const hasAppointments = day.appointmentCount > 0;
    const hasBlocked = day.blockedCount > 0;
    const isEmpty = !hasAppointments && !hasBlocked;

    return (
        <motion.button
            id={`day-card-${day.dateStr}`}
            onClick={onClick}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.03, ease: "easeOut" }}
            className={`
                relative p-5 rounded-2xl text-left transition-all group
                border backdrop-blur-sm h-[160px] flex flex-col
                hover:scale-[1.02] active:scale-[0.98]
                ${isToday
                    ? "bg-white/10 border-white/20 ring-1 ring-white/20"
                    : "bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.05]"
                }
            `}
        >
            {/* Today Badge */}
            {isToday && (
                <div className="absolute -top-2 -right-2 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-white text-black rounded-full shadow-[0_4px_12px_rgba(255,255,255,0.2)] z-10">
                    Aujourd'hui
                </div>
            )}

            {/* Day Name & Date */}
            <div className="mb-3">
                <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${isToday ? "text-white" : "text-zinc-500"}`}>
                    {format(day.date, "EEEE", { locale: fr })}
                </p>
                <p className={`text-3xl font-black tracking-tighter ${isToday ? "text-white" : "text-transparent bg-clip-text bg-gradient-to-br from-white to-zinc-500"}`}>
                    {format(day.date, "d", { locale: fr })}
                </p>
            </div>

            {/* Stats */}
            <div className="mt-auto">
                {isEmpty ? (
                    <div className="text-zinc-600 text-[11px] font-semibold italic opacity-60">
                        Aucun RDV
                    </div>
                ) : (
                    <div className="space-y-1.5">
                        {/* Appointment Count */}
                        {hasAppointments && (
                            <div className="flex items-center gap-2 text-[11px] font-bold">
                                <span className={`h-1.5 w-1.5 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)] ${isToday ? "bg-white" : "bg-blue-500"}`} />
                                <span className="text-zinc-300">
                                    <span className="text-white">{day.appointmentCount}</span> RDV
                                </span>
                            </div>
                        )}

                        {/* Blocked Count */}
                        {hasBlocked && (
                            <div className="flex items-center gap-2 text-[11px] font-bold">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                                <span className="text-zinc-300">
                                    <span className="text-amber-500">{day.blockedCount}</span> BLOQUÉ
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Hover Arrow */}
            <div className="absolute bottom-5 right-5 text-zinc-700 group-hover:text-white group-hover:translate-x-1 transition-all opacity-0 group-hover:opacity-100">
                <ChevronRight className="w-4 h-4" />
            </div>
        </motion.button>
    );
}

// --- Skeleton View (Perfect Match to New Layout) ---
export function WeekViewSkeleton() {
    return (
        <div className="flex flex-col h-full bg-[#09090B]/80 backdrop-blur-2xl rounded-[24px] border border-white/[0.08] overflow-hidden animate-pulse">
            <div className="h-[93px] border-b border-white/[0.06] px-8 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div className="w-[100px] h-8 bg-white/5 rounded-lg" />
                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 bg-white/5 rounded-full" />
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-32 h-6 bg-white/5 rounded-md" />
                            <div className="w-20 h-3 bg-white/5 rounded-sm" />
                        </div>
                        <div className="w-9 h-9 bg-white/5 rounded-full" />
                    </div>
                </div>
                <div className="w-[140px] h-9 bg-white/[0.02] rounded-lg" />
            </div>
            <div className="p-6 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-7">
                {[...Array(7)].map((_, i) => (
                    <div
                        key={i}
                        className="h-[160px] bg-white/[0.02] border border-white/5 rounded-2xl p-5 flex flex-col justify-between"
                    >
                        <div className="space-y-2">
                            <div className="w-12 h-2 bg-white/5 rounded" />
                            <div className="w-10 h-10 bg-white/5 rounded-lg" />
                        </div>
                        <div className="space-y-1">
                            <div className="w-16 h-2 bg-white/5 rounded" />
                            <div className="w-12 h-2 bg-white/5 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
