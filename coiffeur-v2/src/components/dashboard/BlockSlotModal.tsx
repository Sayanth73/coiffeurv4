"use client";

import { useRouter } from "next/navigation";
import { X, Coffee, Clock, Calendar, CheckCircle2 } from "lucide-react";
import { format, addDays } from "date-fns";
import { fr } from "date-fns/locale";
import { useState, useTransition, useEffect } from "react";
import { blockSlotAction } from "@/app/actions";
import { motion, AnimatePresence } from "framer-motion";

interface BlockSlotModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentDate: Date;
    tenantId: string;
}

export default function BlockSlotModal({
    isOpen,
    onClose,
    currentDate,
    tenantId
}: BlockSlotModalProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [reason, setReason] = useState("Pause déjeuner");
    const [isFullDay, setIsFullDay] = useState(false);
    const [startDate, setStartDate] = useState(format(currentDate, "yyyy-MM-dd"));
    const [endDate, setEndDate] = useState(format(currentDate, "yyyy-MM-dd"));
    const [startTime, setStartTime] = useState("12:00");
    const [duration, setDuration] = useState(60);

    useEffect(() => {
        if (isOpen) {
            setStartDate(format(currentDate, "yyyy-MM-dd"));
            setEndDate(format(currentDate, "yyyy-MM-dd"));
            setStartTime("12:00");
            setReason("Pause déjeuner");
            setDuration(60);
            setIsFullDay(false);
            setError(null);
        }
    }, [isOpen, currentDate]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        startTransition(async () => {
            const result = await blockSlotAction({
                tenantId,
                date: new Date(startDate),
                endDate: isFullDay ? new Date(endDate) : new Date(startDate),
                time: isFullDay ? "00:00" : startTime,
                duration: isFullDay ? undefined : duration,
                reason,
                isFullDay
            });

            if (result.success) {
                onClose();
                router.refresh();
            } else {
                setError(result.error || "Erreur lors du blocage.");
            }
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-[#09090B] border border-white/10 w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden relative z-10"
            >
                {/* Header Decoration */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500/0 via-amber-500 to-amber-500/0" />

                <div className="p-8">
                    {/* Title Section */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 border border-amber-500/20">
                                <Coffee className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-white tracking-tight">Indisponibilité</h2>
                                <p className="text-zinc-500 text-sm font-medium">Bloquer l'agenda pour des pauses ou vacances.</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-zinc-400 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-4 rounded-2xl mb-6 font-bold flex items-center gap-3"
                        >
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Reason Field */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Motif du blocage</label>
                            <input
                                type="text"
                                placeholder="Ex: Pause déjeuner, Congés, Travaux..."
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white placeholder-zinc-700 outline-none focus:border-amber-500/50 focus:bg-white/[0.05] transition-all font-medium"
                                required
                            />
                        </div>

                        {/* Full Day Toggle */}
                        <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                            <div className="flex items-center gap-3">
                                <Calendar className="w-5 h-5 text-zinc-500" />
                                <div>
                                    <p className="text-sm font-bold text-white">Journée entière</p>
                                    <p className="text-xs text-zinc-500">Bloque l'intégralité du planning</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsFullDay(!isFullDay)}
                                className={`w-12 h-6 rounded-full transition-all relative ${isFullDay ? "bg-amber-500" : "bg-zinc-800"}`}
                            >
                                <motion.div
                                    animate={{ x: isFullDay ? 26 : 4 }}
                                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg"
                                />
                            </button>
                        </div>

                        <AnimatePresence mode="wait">
                            {isFullDay ? (
                                <motion.div
                                    key="full-day-fields"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="grid grid-cols-2 gap-4"
                                >
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Date de début</label>
                                        <input
                                            type="date"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-mono"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Date de fin</label>
                                        <input
                                            type="date"
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-mono"
                                        />
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="partial-day-fields"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="grid grid-cols-2 gap-4"
                                >
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Début</label>
                                        <div className="relative">
                                            <input
                                                type="time"
                                                value={startTime}
                                                onChange={(e) => setStartTime(e.target.value)}
                                                className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-mono"
                                            />
                                            <Clock className="absolute right-4 top-4 w-5 h-5 text-zinc-700" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Durée (min)</label>
                                        <select
                                            value={duration}
                                            onChange={(e) => setDuration(parseInt(e.target.value))}
                                            className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-mono appearance-none"
                                        >
                                            <option value={15}>15 min</option>
                                            <option value={30}>30 min</option>
                                            <option value={45}>45 min</option>
                                            <option value={60}>1 heure</option>
                                            <option value={90}>1h 30</option>
                                            <option value={120}>2 heures</option>
                                            <option value={180}>3 heures</option>
                                            <option value={240}>4 heures</option>
                                        </select>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            disabled={isPending}
                            className={`
                                w-full h-16 rounded-[24px] font-black text-lg transition-all flex items-center justify-center gap-3
                                ${isPending
                                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                                    : "bg-amber-500 text-black hover:bg-amber-400 active:scale-[0.98] shadow-[0_20px_40px_rgba(245,158,11,0.2)]"
                                }
                            `}
                        >
                            {isPending ? (
                                <div className="w-6 h-6 border-4 border-black/20 border-t-black rounded-full animate-spin" />
                            ) : (
                                <>
                                    Bloquer l'agenda
                                    <CheckCircle2 className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}
