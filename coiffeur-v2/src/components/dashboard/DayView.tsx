"use client";

import { useState, useEffect } from "react";
import { format, addDays, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Coffee } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- Types ---
interface SimpleAppointment {
    id: string;
    client_name: string;
    client_phone?: string;
    service_name: string;
    service_id?: string;
    service_price?: number;
    starts_at: string;
    ends_at: string;
    duration_minutes: number;
    status: string;
    price_paid?: number;
    payment_method?: string;
}

interface DayViewProps {
    appointments: SimpleAppointment[];
    currentDate: Date;
    onDateChange: (date: Date) => void;
    openingTime?: string;
    closingTime?: string;
    tenantId?: string;
}

// --- Component ---
import NewBookingModal from "@/components/dashboard/NewBookingModal";
import AppointmentDetailsModal from "@/components/dashboard/AppointmentDetailsModal";
import BlockSlotModal from "@/components/dashboard/BlockSlotModal";
import BlockedSlotDetailsModal from "@/components/dashboard/BlockedSlotDetailsModal";

// --- Component ---
export default function DayView({
    appointments,
    currentDate,
    onDateChange,
    openingTime = "09:00",
    closingTime = "20:00",
    tenantId = "demo"
}: DayViewProps) {

    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [selectedTime, setSelectedTime] = useState("09:00");
    const [selectedAppointment, setSelectedAppointment] = useState<SimpleAppointment | null>(null);
    const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
    const [selectedBlockedSlot, setSelectedBlockedSlot] = useState<SimpleAppointment | null>(null);

    const startHour = parseInt(openingTime.split(":")[0]);
    const endHour = parseInt(closingTime.split(":")[0]);
    const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);

    const handleTimeSlotClick = (hour: number) => {
        const timeStr = `${hour.toString().padStart(2, '0')}:00`;
        setSelectedTime(timeStr);
        setIsBookingModalOpen(true);
    };

    return (
        <div className="flex flex-col h-full bg-[#09090B]/80 backdrop-blur-2xl rounded-[24px] border border-white/[0.08] shadow-[0_0_0_1px_rgba(255,255,255,0.02)] overflow-hidden relative">

            {/* Appointment Details Modal */}
            <AppointmentDetailsModal
                isOpen={!!selectedAppointment}
                onClose={() => setSelectedAppointment(null)}
                appointment={selectedAppointment}
                tenantId={tenantId}
            />

            {/* Block Slot Modal */}
            <BlockSlotModal
                isOpen={isBlockModalOpen}
                onClose={() => setIsBlockModalOpen(false)}
                currentDate={currentDate}
                tenantId={tenantId}
            />

            {/* New Booking Modal */}
            <NewBookingModal
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                currentDate={currentDate}
                selectedTimeStr={selectedTime}
                tenantId={tenantId}
            />

            {/* Blocked Slot Details Modal */}
            <BlockedSlotDetailsModal
                isOpen={!!selectedBlockedSlot}
                onClose={() => setSelectedBlockedSlot(null)}
                slot={selectedBlockedSlot}
                tenantId={tenantId}
            />

            {/* Ambient Glows */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

            {/* --- Header --- */}
            {/* --- Header --- */}
            <div className="relative flex items-center justify-between px-4 sm:px-8 py-4 sm:py-6 border-b border-white/[0.06] z-20 h-20">
                {/* Left: Today Button */}
                <div className="flex items-center z-10">
                    <button
                        onClick={() => onDateChange(new Date())}
                        className="px-3 sm:px-4 py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.05] rounded-xl text-zinc-300 hover:text-white text-xs font-bold tracking-wide transition-all shadow-sm active:scale-95"
                    >
                        <span className="sm:hidden">Today</span>
                        <span className="hidden sm:inline">Aujourd'hui</span>
                    </button>
                </div>

                {/* Center: Date Navigation (Absolute Centered) */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 sm:gap-6 z-0 w-full justify-center pointer-events-none">
                    <button
                        onClick={() => onDateChange(addDays(currentDate, -1))}
                        className="p-2 rounded-full hover:bg-white/[0.08] text-zinc-500 hover:text-white transition-all pointer-events-auto active:scale-90"
                    >
                        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                    </button>

                    <div className="flex flex-col items-center min-w-[140px]">
                        <h2 className="text-base sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-400 capitalize tracking-tight text-center leading-none mb-1">
                            {format(currentDate, "EEEE d MMM", { locale: fr })}
                        </h2>
                        <span className="text-[9px] sm:text-[10px] text-zinc-600 font-bold tracking-[0.2em] uppercase">{format(currentDate, "yyyy")}</span>
                    </div>

                    <button
                        onClick={() => onDateChange(addDays(currentDate, 1))}
                        className="p-2 rounded-full hover:bg-white/[0.08] text-zinc-500 hover:text-white transition-all pointer-events-auto active:scale-90"
                    >
                        <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-3 sm:gap-4 z-10">
                    <button
                        onClick={() => setIsBlockModalOpen(true)}
                        className="hidden sm:flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-500 rounded-xl text-xs font-bold transition-all active:scale-95"
                    >
                        <Coffee className="w-4 h-4" />
                        <span>Pause</span>
                    </button>

                    <div className="px-3 sm:px-4 py-1.5 rounded-full bg-black/40 border border-white/[0.08] flex items-center gap-2 shadow-inner">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)] animate-pulse"></div>
                        <span className="text-xs font-bold text-emerald-100/80 whitespace-nowrap tabular-nums">
                            {appointments.filter(a => a.status !== 'blocked').length} <span className="hidden lg:inline">RDV</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* --- Timeline Grid --- */}
            <div className="flex-1 overflow-y-auto relative custom-scrollbar z-10 overscroll-contain">
                <div className="min-h-[1200px] relative w-full pt-6 pr-6 pb-20">

                    {/* Grid Background */}
                    <div className="absolute inset-0 top-6">
                        {hours.map((hour) => (
                            <div
                                key={hour}
                                onClick={() => handleTimeSlotClick(hour)}
                                className="flex w-full h-[100px] items-start group cursor-cell hover:bg-white/[0.02] transition-colors"
                            >
                                <div className="w-20 shrink-0 text-right pr-6 -translate-y-3 pointer-events-none">
                                    <span className="text-[13px] font-medium text-zinc-600 group-hover:text-zinc-400 transition-colors tabular-nums tracking-tight">
                                        {hour}:00
                                    </span>
                                </div>
                                <div className="flex-1 border-t border-white/[0.03] w-full group-hover:border-white/[0.06] transition-colors pointer-events-none" />
                            </div>
                        ))}
                    </div>

                    {/* Current Time Indicator */}
                    {isSameDay(new Date(), currentDate) && (
                        <CurrentTimeIndicator startHour={startHour} />
                    )}

                    {/* --- Appointments Layer --- */}
                    <div className="absolute top-6 left-20 right-4 bottom-0 pointer-events-none">
                        <AnimatePresence>
                            {appointments.map((apt) => {
                                const start = new Date(apt.starts_at);
                                const startMinutes = (start.getHours() - startHour) * 60 + start.getMinutes();
                                const height = Math.max(apt.duration_minutes * (100 / 60) - 6, 40);
                                const top = startMinutes * (100 / 60);
                                const isShort = apt.duration_minutes <= 30;
                                const isBlocked = apt.status === 'blocked';
                                const isCompleted = apt.status === 'completed';

                                return (
                                    <motion.div
                                        key={apt.id}
                                        initial={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(4px)" }}
                                        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                                        exit={{ opacity: 0, scale: 0.95, filter: "blur(4px)" }}
                                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                        className="absolute left-0 right-0 px-2 group z-10 pointer-events-auto"
                                        style={{ top: `${top}px`, height: `${height}px` }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (isBlocked) {
                                                setSelectedBlockedSlot(apt);
                                            } else {
                                                setSelectedAppointment(apt);
                                            }
                                        }}
                                    >
                                        <div className={`
                                            h-full w-full backdrop-blur-md rounded-lg border-l-[4px] ring-1 
                                            transition-all duration-300 ease-out cursor-pointer overflow-hidden
                                            ${isBlocked
                                                ? 'bg-amber-500/10 border-amber-500 ring-amber-500/20 shadow-[0_4px_16px_rgba(245,158,11,0.15)]'
                                                : isCompleted
                                                    ? 'bg-emerald-50/90 border-emerald-500 ring-emerald-500/10 opacity-90 hover:opacity-100 hover:bg-emerald-50 hover:shadow-[0_4px_12px_rgba(16,185,129,0.1)]'
                                                    : 'bg-white/95 border-blue-500 ring-white/50 shadow-[0_4px_16px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.2)] hover:scale-[1.01] hover:z-20 hover:bg-white'
                                            }
                                            ${isShort ? 'flex items-center px-3 gap-3' : 'p-3 flex flex-col justify-start'}
                                        `}>
                                            {/* Time Tag */}
                                            <div className="shrink-0">
                                                <span className={`
                                                    font-bold tracking-tight font-mono
                                                    ${isBlocked ? 'text-amber-400' : isCompleted ? 'text-emerald-600' : 'text-blue-600'}
                                                    ${isShort ? 'text-[11px]' : `text-[12px] px-2 py-0.5 rounded border mb-1 inline-block ${isBlocked ? 'bg-amber-500/10 border-amber-500/30' : isCompleted ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-blue-50 border-blue-100/50'}`}
                                                `}>
                                                    {format(start, "HH:mm")}
                                                </span>
                                            </div>

                                            {/* Content */}
                                            <div className="min-w-0 flex-1 overflow-hidden">
                                                <div className={`flex ${isShort ? 'items-baseline gap-2' : 'flex-col'}`}>
                                                    <h4 className={`
                                                        font-bold truncate tracking-tight
                                                        ${isBlocked ? 'text-amber-200' : 'text-zinc-900'}
                                                        ${isShort ? 'text-[12px] leading-none' : 'text-[13px] leading-tight mb-0.5'}
                                                    `}>
                                                        {apt.client_name}
                                                    </h4>

                                                    <p className={`
                                                        font-medium truncate
                                                        ${isBlocked ? 'text-amber-500/70' : 'text-zinc-500'}
                                                        ${isShort ? 'text-[11px] opacity-80' : 'text-[11px]'}
                                                    `}>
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

function CurrentTimeIndicator({ startHour }: { startHour: number }) {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(interval);
    }, []);

    const minutesFromStart = (now.getHours() - startHour) * 60 + now.getMinutes();
    if (minutesFromStart < 0) return null;

    const top = minutesFromStart * (100 / 60);

    return (
        <div
            className="absolute left-20 right-0 z-50 pointer-events-none flex items-center group"
            style={{ top: `${top + 24}px` }}
        >
            <div className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.8)] absolute -left-1.5 ring-2 ring-[#09090B] z-10" />
            <div className="h-[2px] w-full bg-gradient-to-r from-rose-500 via-rose-500/50 to-transparent shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
        </div>
    );
}
