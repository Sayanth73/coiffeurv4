"use client";

import { useRouter } from "next/navigation";
import { X, Trash2, Calendar, Clock, Coffee, Edit3, CheckCircle2, ChevronLeft } from "lucide-react";
import { format, addMinutes } from "date-fns";
import { fr } from "date-fns/locale";
import { useState, useTransition, useEffect } from "react";
import { deleteBlockedSlotAction, updateBlockedSlotAction } from "@/app/actions";
import { motion, AnimatePresence } from "framer-motion";

interface BlockedSlotDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    slot: {
        id: string;
        client_name: string; // Used as reason in DayView mapping
        starts_at: string;
        ends_at: string;
        duration_minutes: number;
    } | null;
    tenantId: string;
}

export default function BlockedSlotDetailsModal({
    isOpen,
    onClose,
    slot,
    tenantId
}: BlockedSlotDetailsModalProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);

    // Edit Form State
    const [reason, setReason] = useState("");
    const [startTime, setStartTime] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [isFullDay, setIsFullDay] = useState(false);
    const [duration, setDuration] = useState(60);

    useEffect(() => {
        if (isOpen && slot) {
            const start = new Date(slot.starts_at);
            const end = new Date(slot.ends_at);

            setReason(slot.client_name);
            setStartDate(format(start, "yyyy-MM-dd"));
            setEndDate(format(end, "yyyy-MM-dd"));
            setStartTime(format(start, "HH:mm"));
            setDuration(slot.duration_minutes);

            // Check if it's a full day block (starts at 00:00 and spans to end of same or later day)
            const isFullDayDetected = format(start, "HH:mm") === "00:00" && slot.duration_minutes >= 1440;
            setIsFullDay(isFullDayDetected);

            setIsEditing(false);
            setShowConfirmDelete(false);
            setError(null);
        }
    }, [isOpen, slot]);

    if (!isOpen || !slot) return null;

    const handleDelete = () => {
        if (!showConfirmDelete) {
            setShowConfirmDelete(true);
            return;
        }

        startTransition(async () => {
            const result = await deleteBlockedSlotAction(slot.id);
            if (result.success) {
                onClose();
                router.refresh();
            } else {
                setError(result.error || "Erreur lors de la suppression");
                setShowConfirmDelete(false);
            }
        });
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        startTransition(async () => {
            const result = await updateBlockedSlotAction(slot.id, {
                tenantId,
                date: new Date(startDate),
                endDate: isFullDay ? new Date(endDate) : new Date(startDate),
                time: isFullDay ? "00:00" : startTime,
                duration: isFullDay ? undefined : duration,
                reason,
                isFullDay
            });

            if (result.success) {
                setIsEditing(false);
                router.refresh();
                onClose();
            } else {
                setError(result.error || "Erreur lors de la modification");
            }
        });
    };

    const start = new Date(slot.starts_at);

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
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${isEditing ? 'from-amber-500/0 via-amber-500 to-amber-500/0' : 'from-amber-500/0 via-amber-500 to-amber-500/0'}`} />

                <div className="p-8">
                    {/* Title Section */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            {isEditing ? (
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-zinc-400 hover:text-white transition-colors"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                            ) : (
                                <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 border border-amber-500/20">
                                    <Coffee className="w-6 h-6" />
                                </div>
                            )}
                            <div>
                                <h2 className="text-2xl font-black text-white tracking-tight">
                                    {isEditing ? "Modifier l'indisponibilité" : "Plage bloquée"}
                                </h2>
                                <p className="text-zinc-500 text-sm font-medium">
                                    {isEditing ? "Modifiez votre blocage" : "Détails de l'indisponibilité"}
                                </p>
                            </div>
                        </div>
                        {!isEditing && (
                            <button
                                onClick={onClose}
                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-zinc-400 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-4 rounded-2xl mb-6 font-bold flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                            {error}
                        </div>
                    )}

                    <AnimatePresence mode="wait">
                        {isEditing ? (
                            <motion.form
                                key="edit-block-form"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onSubmit={handleUpdate}
                                className="space-y-4"
                            >
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Motif</label>
                                    <input
                                        type="text"
                                        value={reason}
                                        onChange={(e) => setReason(e.target.value)}
                                        className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-medium"
                                    />
                                </div>

                                <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-5 h-5 text-zinc-500" />
                                        <p className="text-sm font-bold text-white">Journée entière</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsFullDay(!isFullDay)}
                                        className={`w-12 h-6 rounded-full transition-all relative ${isFullDay ? "bg-amber-500" : "bg-zinc-800"}`}
                                    >
                                        <motion.div
                                            animate={{ x: isFullDay ? 26 : 4 }}
                                            className="absolute top-1 w-4 h-4 bg-white rounded-full"
                                        />
                                    </button>
                                </div>

                                {isFullDay ? (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Début</label>
                                            <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-mono"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Fin</label>
                                            <input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-mono"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Heure</label>
                                            <input
                                                type="time"
                                                value={startTime}
                                                onChange={(e) => setStartTime(e.target.value)}
                                                className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-mono"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Durée (min)</label>
                                            <input
                                                type="number"
                                                value={duration}
                                                onChange={(e) => setDuration(parseInt(e.target.value))}
                                                className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-amber-500/50 transition-all font-mono"
                                            />
                                        </div>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="w-full h-16 bg-amber-500 text-black rounded-[24px] font-black text-lg hover:bg-amber-400 transition-all flex items-center justify-center gap-3 mt-4"
                                >
                                    {isPending ? <div className="w-6 h-6 border-4 border-black/20 border-t-black rounded-full animate-spin" /> : "Enregistrer les modifications"}
                                </button>
                            </motion.form>
                        ) : (
                            <motion.div
                                key="details-block-view"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-8"
                            >
                                <div className="bg-amber-500/5 border border-amber-500/10 rounded-3xl p-6 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-5">
                                        <Coffee className="w-24 h-24 text-amber-500" />
                                    </div>
                                    <h3 className="text-xl font-black text-amber-100 mb-1">{slot.client_name}</h3>
                                    <div className="flex items-center gap-4 text-amber-500/60 text-sm font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-4 h-4" />
                                            {isFullDay ? "Journée entière" : `${slot.duration_minutes} min`}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="w-4 h-4" />
                                            {format(start, "d MMMM", { locale: fr })}
                                        </div>
                                    </div>
                                    <div className="mt-6 flex items-center gap-2 text-zinc-300 font-mono text-sm bg-black/20 w-fit px-3 py-1.5 rounded-lg border border-white/5">
                                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                                        {format(start, "HH:mm")} → {format(new Date(slot.ends_at), "HH:mm")}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="h-14 flex items-center justify-center gap-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-2xl text-white font-bold transition-all"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                        Modifier
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        disabled={isPending}
                                        className={`h-14 flex items-center justify-center gap-3 rounded-2xl font-bold transition-all ${showConfirmDelete ? 'bg-red-500 text-white shadow-[0_10px_20px_rgba(239,68,68,0.2)]' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20'}`}
                                    >
                                        {showConfirmDelete ? <CheckCircle2 className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
                                        {showConfirmDelete ? "Confirmer ?" : "Supprimer"}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
