"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { createAppointmentAction, getServicesForBooking } from "@/app/actions";
import { useState, useEffect, useTransition } from "react";

interface NewBookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentDate: Date;
    selectedTimeStr?: string; // "14:00"
    tenantId: string; // We need this now
}

export default function NewBookingModal({
    isOpen,
    onClose,
    currentDate,
    selectedTimeStr,
    tenantId
}: NewBookingModalProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [clientName, setClientName] = useState("");
    const [clientPhone, setClientPhone] = useState("");
    const [serviceId, setServiceId] = useState("");
    const [time, setTime] = useState(selectedTimeStr || "09:00");
    const [services, setServices] = useState<{ id: string, name: string, duration_minutes: number }[]>([]);

    // Load services when modal opens
    useEffect(() => {
        if (isOpen) {
            getServicesForBooking().then(setServices);
            setTime(selectedTimeStr || "09:00");
        }
    }, [isOpen, selectedTimeStr]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Basic Validation
        if (!clientName || !clientPhone || !serviceId) {
            setError("Veuillez remplir tous les champs.");
            return;
        }

        const selectedService = services.find(s => s.id === serviceId);
        if (!selectedService) return;

        startTransition(async () => {
            const result = await createAppointmentAction({
                tenantId,
                serviceId,
                serviceName: selectedService.name,
                date: currentDate,
                time,
                clientPhone,
                clientName
            });

            if (result.success) {
                onClose();
                router.refresh();
            } else {
                setError(result.error || "Erreur lors de la réservation");
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-[#09090B] border border-white/10 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden p-6 relative">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-xl font-bold text-white mb-1">Nouveau Rendez-vous</h2>
                <p className="text-sm text-zinc-400 mb-6">
                    Pour le {format(currentDate, "d MMMM yyyy", { locale: fr })} à {time}
                </p>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Time (Editable) */}
                    <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1.5">Heure</label>
                        <input
                            type="time"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            className="w-full bg-zinc-900/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-mono"
                        />
                    </div>

                    {/* Service Selection */}
                    <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1.5">Service</label>
                        <select
                            value={serviceId}
                            onChange={(e) => setServiceId(e.target.value)}
                            className="w-full bg-zinc-900/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none"
                        >
                            <option value="" disabled>Sélectionner un service</option>
                            {services.map(s => (
                                <option key={s.id} value={s.id}>{s.name} ({s.duration_minutes} min)</option>
                            ))}
                        </select>
                    </div>

                    {/* Client Name */}
                    <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1.5">Client</label>
                        <input
                            type="text"
                            placeholder="Nom du client"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            className="w-full bg-zinc-900/50 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                        />
                    </div>

                    {/* Client Phone */}
                    <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1.5">Téléphone</label>
                        <input
                            type="tel"
                            placeholder="06 12 34 56 78"
                            value={clientPhone}
                            onChange={(e) => setClientPhone(e.target.value)}
                            className="w-full bg-zinc-900/50 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full mt-4 bg-white text-black font-bold py-3 rounded-lg hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isPending ? "Création..." : "Confirmer le Rendez-vous"}
                    </button>

                </form>

            </div>
        </div>
    );
}
