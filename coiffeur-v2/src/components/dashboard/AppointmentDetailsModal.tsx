"use client";

import { useRouter } from "next/navigation";
import { X, Trash2, Calendar, Clock, User, Phone, Edit3, CheckCircle2, ChevronLeft, Euro } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useState, useTransition, useEffect } from "react";
import { cancelAppointmentAction, updateAppointmentAction, getServicesForBooking } from "@/app/actions";
import { motion, AnimatePresence } from "framer-motion";
import CheckoutModal from "./CheckoutModal";

interface AppointmentDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    appointment: {
        id: string;
        client_name: string;
        client_phone?: string;
        service_name: string;
        service_id?: string;
        service_price?: number;
        starts_at: string;
        duration_minutes: number;
        status: string;
        price_paid?: number;
        payment_method?: string;
    } | null;
    tenantId: string;
}

export default function AppointmentDetailsModal({
    isOpen,
    onClose,
    appointment,
    tenantId
}: AppointmentDetailsModalProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [showConfirmCancel, setShowConfirmCancel] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    // Edit Form State
    const [editName, setEditName] = useState("");
    const [editPhone, setEditPhone] = useState("");
    const [editServiceId, setEditServiceId] = useState("");
    const [editTime, setEditTime] = useState("");
    const [editDate, setEditDate] = useState("");
    const [services, setServices] = useState<{ id: string, name: string, duration_minutes: number }[]>([]);

    useEffect(() => {
        if (isOpen && appointment) {
            setEditName(appointment.client_name);
            setEditPhone(appointment.client_phone || "");
            setEditServiceId(appointment.service_id || "");
            const start = new Date(appointment.starts_at);
            setEditTime(format(start, "HH:mm"));
            setEditDate(format(start, "yyyy-MM-dd"));
            setIsEditing(false);
            setShowConfirmCancel(false);
            setError(null);

            // Fetch services for dropdown
            getServicesForBooking().then(setServices);
        }
    }, [isOpen, appointment]);

    if (!isOpen || !appointment) return null;

    const handleCancel = () => {
        if (!showConfirmCancel) {
            setShowConfirmCancel(true);
            return;
        }

        startTransition(async () => {
            const result = await cancelAppointmentAction(appointment.id);
            if (result.success) {
                onClose();
                router.refresh();
            } else {
                setError(result.error || "Erreur lors de l'annulation");
                setShowConfirmCancel(false);
            }
        });
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        startTransition(async () => {
            const result = await updateAppointmentAction(appointment.id, {
                tenantId,
                serviceId: editServiceId,
                date: new Date(editDate),
                time: editTime,
                clientPhone: editPhone,
                clientName: editName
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

    const start = new Date(appointment.starts_at);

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
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${isEditing ? 'from-blue-500/0 via-blue-500 to-blue-500/0' : 'from-emerald-500/0 via-emerald-500 to-emerald-500/0'}`} />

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
                                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                                    <Calendar className="w-6 h-6" />
                                </div>
                            )}
                            <div>
                                <h2 className="text-2xl font-black text-white tracking-tight">
                                    {isEditing ? "Modifier le RDV" : "Détails du RDV"}
                                </h2>
                                <p className="text-zinc-500 text-sm font-medium">
                                    {isEditing ? "Ajustez les informations ci-dessous" : `Statut: ${appointment.status}`}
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
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-4 rounded-2xl mb-6 font-bold">
                            {error}
                        </div>
                    )}

                    <AnimatePresence mode="wait">
                        {isEditing ? (
                            <motion.form
                                key="edit-form"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onSubmit={handleUpdate}
                                className="space-y-4"
                            >
                                {/* Form fields matched to NewBookingModal style */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Service</label>
                                    <select
                                        value={editServiceId}
                                        onChange={(e) => setEditServiceId(e.target.value)}
                                        className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-blue-500/50 transition-all font-medium appearance-none"
                                    >
                                        {services.map(s => (
                                            <option key={s.id} value={s.id}>{s.name} ({s.duration_minutes} min)</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Date</label>
                                        <input
                                            type="date"
                                            value={editDate}
                                            onChange={(e) => setEditDate(e.target.value)}
                                            className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-blue-500/50 transition-all font-mono"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Heure</label>
                                        <input
                                            type="time"
                                            value={editTime}
                                            onChange={(e) => setEditTime(e.target.value)}
                                            className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-blue-500/50 transition-all font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Client</label>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-blue-500/50 transition-all font-medium"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Téléphone</label>
                                    <input
                                        type="tel"
                                        value={editPhone}
                                        onChange={(e) => setEditPhone(e.target.value)}
                                        className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white outline-none focus:border-blue-500/50 transition-all font-mono"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="w-full h-16 bg-white text-black rounded-[24px] font-black text-lg hover:bg-zinc-200 transition-all flex items-center justify-center gap-3 mt-4"
                                >
                                    {isPending ? <div className="w-6 h-6 border-4 border-black/20 border-t-black rounded-full animate-spin" /> : "Enregistrer les modifications"}
                                </button>
                            </motion.form>
                        ) : (
                            <motion.div
                                key="details-view"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-8"
                            >
                                {/* Visual Summary */}
                                <div className="bg-white/[0.03] border border-white/5 rounded-3xl p-6 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-5">
                                        <Calendar className="w-24 h-24" />
                                    </div>
                                    <h3 className="text-xl font-black text-white mb-1">{appointment.service_name}</h3>
                                    <div className="flex items-center gap-4 text-zinc-400 text-sm font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-4 h-4" />
                                            {appointment.duration_minutes} min
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="w-4 h-4" />
                                            {format(start, "d MMMM", { locale: fr })}
                                        </div>
                                    </div>
                                    <div className="mt-6 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-black">
                                            {appointment.client_name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-white font-bold">{appointment.client_name}</p>
                                            <p className="text-zinc-500 text-xs font-mono">{appointment.client_phone || "Pas de numéro"}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="grid grid-cols-2 gap-4">
                                    {appointment.status !== 'completed' ? (
                                        <button
                                            onClick={() => setIsCheckoutOpen(true)}
                                            className="col-span-2 h-16 flex items-center justify-center gap-3 bg-emerald-500 text-black rounded-2xl font-black text-lg hover:bg-emerald-400 transition-all shadow-[0_10px_20px_rgba(16,185,129,0.2)]"
                                        >
                                            <Euro className="w-5 h-5" />
                                            Encaisser
                                        </button>
                                    ) : (
                                        <div className="col-span-2 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
                                            <div className="flex items-center gap-3 text-emerald-500">
                                                <CheckCircle2 className="w-5 h-5" />
                                                <span className="font-bold">Déjà encaissé</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-white font-black text-lg">{appointment.price_paid}€</p>
                                                <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">{appointment.payment_method}</p>
                                            </div>
                                        </div>
                                    )}
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="h-14 flex items-center justify-center gap-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-2xl text-white font-bold transition-all"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                        Modifier
                                    </button>
                                    <button
                                        onClick={handleCancel}
                                        disabled={isPending}
                                        className={`h-14 flex items-center justify-center gap-3 rounded-2xl font-bold transition-all ${showConfirmCancel ? 'bg-red-500 text-white' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20'}`}
                                    >
                                        {showConfirmCancel ? <CheckCircle2 className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
                                        {showConfirmCancel ? "Confirmer ?" : "Annuler"}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>

            <AnimatePresence>
                {isCheckoutOpen && (
                    <CheckoutModal
                        isOpen={isCheckoutOpen}
                        onClose={() => setIsCheckoutOpen(false)}
                        onSuccess={() => {
                            setIsCheckoutOpen(false);
                            onClose(); // Close the parent details modal too
                        }}
                        appointment={appointment}
                        tenantId={tenantId}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
