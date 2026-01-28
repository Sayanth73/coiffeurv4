"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { startOfWeek, format } from "date-fns";
import { Calendar, CalendarDays, Receipt } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import DayView from "@/components/dashboard/DayView";
import WeekView, { WeekViewSkeleton } from "@/components/dashboard/WeekView";
import DailyFinancialSummary from "@/components/dashboard/DailyFinancialSummary";
import ZTicketModal from "@/components/dashboard/ZTicketModal";
import { fetchWeekSummaryAction } from "@/app/actions";
import type { DaySummary } from "@/lib/dashboard-types";

type ViewMode = "day" | "week";

// Wrapper component to handle client-side date state and view toggling
export default function DashboardClient({
    initialAppointments,
    initialDate,
    tenantId,
    initialWeekSummary
}: {
    initialAppointments: any[];
    initialDate: Date;
    tenantId: string;
    initialWeekSummary?: DaySummary[];
}) {
    const router = useRouter();
    const [date, setDate] = useState(initialDate);
    const [viewMode, setViewMode] = useState<ViewMode>("day");
    const [weekStart, setWeekStart] = useState(() => startOfWeek(initialDate, { weekStartsOn: 1 }));
    const [weekSummary, setWeekSummary] = useState<DaySummary[]>(initialWeekSummary || []);
    const [isLoadingWeek, setIsLoadingWeek] = useState(false);
    const [isZTicketOpen, setIsZTicketOpen] = useState(false);

    // Fetch week summary when switching to week view or changing week
    useEffect(() => {
        if (viewMode === "week") {
            setIsLoadingWeek(true);
            fetchWeekSummaryAction(weekStart)
                .then(setWeekSummary)
                .finally(() => setIsLoadingWeek(false));
        }
    }, [viewMode, weekStart]);

    const handleDateChange = (newDate: Date) => {
        setDate(newDate);
        const dateStr = format(newDate, 'yyyy-MM-dd');

        // Preserve current search params (like ?tenant=) but update/add date
        const params = new URLSearchParams(window.location.search);
        params.set("date", dateStr);

        router.push(`/dashboard?${params.toString()}`, { scroll: false });
    };

    const handleWeekChange = (newWeekStart: Date) => {
        setWeekStart(newWeekStart);
    };

    const handleDaySelect = (selectedDate: Date) => {
        const dateObj = selectedDate instanceof Date ? selectedDate : new Date(selectedDate);
        const dateStr = format(dateObj, 'yyyy-MM-dd');

        // Update local state first for instant UI response
        setDate(dateObj);
        setViewMode("day");

        // Preserve current search params
        const params = new URLSearchParams(window.location.search);
        params.set("date", dateStr);

        router.push(`/dashboard?${params.toString()}`, { scroll: false });
    };

    return (
        <div className="flex flex-col h-full bg-[#09090B]">
            {/* View Toggle Bar */}
            <div className="flex items-center justify-center gap-4 mb-4 sm:mb-6">
                <div className="inline-flex rounded-2xl bg-zinc-900/80 p-1 sm:p-1.5 border border-white/5 backdrop-blur-xl shadow-2xl">
                    <button
                        onClick={() => setViewMode("day")}
                        className={`
                            flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all duration-300 uppercase tracking-tight
                            ${viewMode === "day"
                                ? "bg-white text-black shadow-[0_10px_20px_rgba(255,255,255,0.1)] scale-[1.02]"
                                : "text-zinc-500 hover:text-white hover:bg-white/5"
                            }
                        `}
                    >
                        <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Jour</span>
                    </button>
                    <button
                        onClick={() => setViewMode("week")}
                        className={`
                            flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all duration-300 uppercase tracking-tight
                            ${viewMode === "week"
                                ? "bg-white text-black shadow-[0_10px_20px_rgba(255,255,255,0.1)] scale-[1.02]"
                                : "text-zinc-500 hover:text-white hover:bg-white/5"
                            }
                        `}
                    >
                        <CalendarDays className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Semaine</span>
                    </button>
                </div>
            </div>

            {/* View Content */}
            <div className="flex-1 min-h-0 relative group">
                <AnimatePresence mode="popLayout">
                    {viewMode === "day" ? (
                        <motion.div
                            key="day-view"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            transition={{ duration: 0.2, ease: "easeInOut" }}
                            className="h-full w-full px-4 lg:px-8 pb-8"
                        >
                            <DayView
                                appointments={initialAppointments}
                                currentDate={date}
                                onDateChange={handleDateChange}
                                tenantId={tenantId}
                            />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="week-view"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2, ease: "easeInOut" }}
                            className="h-full w-full px-4 lg:px-8 pb-8"
                        >
                            {isLoadingWeek ? (
                                <WeekViewSkeleton />
                            ) : (
                                <WeekView
                                    weekSummary={weekSummary}
                                    currentWeekStart={weekStart}
                                    onWeekChange={handleWeekChange}
                                    onDaySelect={handleDaySelect}
                                />
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Floating Z-Ticket Button (Bottom Right) */}
                <div className="absolute bottom-6 right-6 z-50">
                    <button
                        onClick={() => setIsZTicketOpen(true)}
                        className="w-14 h-14 flex items-center justify-center rounded-full bg-black border border-white/10 text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] hover:scale-110 hover:rotate-3 transition-all active:scale-95 group-hover:opacity-100 opacity-80"
                        title="Ticket Z (Clôture)"
                    >
                        <Receipt className="w-6 h-6" />
                    </button>
                </div>

                <ZTicketModal
                    isOpen={isZTicketOpen}
                    onClose={() => setIsZTicketOpen(false)}
                    tenantId={tenantId}
                />
            </div>
        </div>
    );
}
