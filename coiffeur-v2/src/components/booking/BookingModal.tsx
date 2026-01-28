"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Clock, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Service, Tenant } from "@/lib/tenant";
import DatePicker from "./DatePicker";
import TimeSlotPicker from "./TimeSlotPicker";
import { TimeSlot } from "@/lib/availability";
import { fetchAvailableSlotsAction, createAppointmentAction } from "@/app/actions";

interface BookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    service: Service | null;
    tenant: Tenant;
}

export default function BookingModal({ isOpen, onClose, service, tenant }: BookingModalProps) {
    const [step, setStep] = useState<"datetime" | "phone" | "confirmation">("datetime");
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [phone, setPhone] = useState("");
    const [name, setName] = useState("");
    const [slots, setSlots] = useState<TimeSlot[]>([]);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);

    // Lock body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            setStep("datetime"); // Reset on open
        } else {
            document.body.style.overflow = 'unset';
            setSelectedDate(undefined);
            setSelectedSlot(null);
            setPhone("");
            setName("");
            setBookingError(null);
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Fetch slots when date changes
    useEffect(() => {
        async function updateSlots() {
            if (selectedDate && service) {
                setIsLoadingSlots(true);
                try {
                    const fetchedSlots = await fetchAvailableSlotsAction(tenant.id, selectedDate, service.duration_minutes);
                    setSlots(fetchedSlots);
                } catch (err) {
                    console.error(err);
                } finally {
                    setIsLoadingSlots(false);
                }
            }
        }
        updateSlots();
    }, [selectedDate, service, tenant.id]);

    const handleSubmit = async () => {
        if (step === "datetime") {
            setStep("phone");
        } else if (step === "phone") {
            if (!selectedDate || !selectedSlot || !service || !name) return;

            setIsSubmitting(true);
            setBookingError(null);
            try {
                const result = await createAppointmentAction({
                    tenantId: tenant.id,
                    serviceId: service.id,
                    serviceName: service.name,
                    date: selectedDate,
                    time: selectedSlot,
                    clientPhone: phone,
                    clientName: name
                });

                if (result.success) {
                    setStep("confirmation");
                } else {
                    setBookingError(result.error || "Une erreur est survenue.");
                }
            } catch (err) {
                console.error(err);
                setBookingError("Une erreur inattendue est survenue.");
            } finally {
                setIsSubmitting(false);
            }
        }
    };

    if (!service) return null;

    const canProceed = step === "datetime" ? !!selectedSlot : (phone.length >= 10 && name.length >= 2);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop with extreme blur for focus */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-[20px] z-[100]"
                    />

                    {/* Modal Content with Unified Stage */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98, y: 30, x: "-50%" }}
                        animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
                        exit={{ opacity: 0, scale: 0.98, y: 30, x: "-50%" }}
                        transition={{ type: "spring", damping: 30, stiffness: 300 }}
                        className="fixed left-1/2 top-1/2 w-full max-w-4xl h-[85vh] max-h-[850px] bg-zinc-950 border border-white/10 rounded-[48px] z-[101] shadow-[0_0_120px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
                    >
                        {/* Mesh Gradient Background Decor */}
                        <div className="absolute inset-0 pointer-events-none opacity-20">
                            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[var(--tenant-primary)] blur-[120px] rounded-full animate-pulse" />
                            <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-zinc-700 blur-[100px] rounded-full" />
                        </div>

                        {/* Floating Top Nav: Minimal Recal & Close */}
                        {step !== "confirmation" && (
                            <div className="relative z-20 flex items-center justify-between p-4 md:p-10 border-b border-white/5 bg-black/20 backdrop-blur-sm">
                                <div className="flex items-center gap-6">
                                    <button
                                        onClick={onClose}
                                        className="h-10 w-10 md:h-12 md:w-12 flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-zinc-400 hover:text-white"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                    <div>
                                        <div className="text-[9px] uppercase font-black tracking-[0.2em] text-zinc-600 mb-0.5">VOTRE RÉSERVATION</div>
                                        <div className="text-sm font-black text-white flex items-center gap-2">
                                            {service.name}
                                            <span className="h-1 w-1 rounded-full bg-zinc-700" />
                                            <span className="text-zinc-500 font-medium">{service.price}€</span>
                                        </div>
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {selectedDate && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="hidden md:flex items-center gap-4 py-2 px-5 rounded-2xl bg-white/5 border border-white/5"
                                        >
                                            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-tight">
                                                <Calendar className="w-3 h-3 text-[var(--tenant-primary)]" />
                                                {format(selectedDate, "dd MMM", { locale: fr })}
                                            </div>
                                            {selectedSlot && (
                                                <>
                                                    <div className="h-3 w-[1px] bg-white/10" />
                                                    <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-tight">
                                                        <Clock className="w-3 h-3 text-[var(--tenant-primary)]" />
                                                        {selectedSlot}
                                                    </div>
                                                </>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        {/* Full Stage Content */}
                        <div className="relative z-10 flex-1 overflow-y-auto custom-scrollbar flex flex-col">
                            <AnimatePresence mode="wait">
                                {step === "datetime" ? (
                                    <motion.div
                                        key="step-datetime"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.4 }}
                                        className="flex flex-col flex-1"
                                    >
                                        {/* Section 1: The Day Strip */}
                                        <div className="p-4 md:p-10 pb-4">
                                            <div className="mb-6 md:mb-10 text-center md:text-left">
                                                <h3 className="text-3xl md:text-4xl font-black text-white tracking-tighter mb-2">Choisir un moment</h3>
                                                <p className="text-zinc-600 font-medium italic text-sm">Faites glisser pour plus de dates.</p>
                                            </div>
                                            <DatePicker selectedDate={selectedDate} onSelect={(date) => {
                                                setSelectedDate(date);
                                                setSelectedSlot(null);
                                            }} />
                                        </div>

                                        {/* Section 2: Time Slots */}
                                        <div className="flex-1 px-4 md:px-10 pb-32">
                                            {selectedDate ? (
                                                <motion.div
                                                    key={selectedDate.toISOString()}
                                                    initial={{ opacity: 0, y: 30 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                                                    className="mt-6"
                                                >
                                                    <div className="flex items-center gap-4 mb-6 md:mb-10">
                                                        <div className="h-[1px] flex-1 bg-white/5" />
                                                        <span className="text-[9px] uppercase font-black tracking-[0.4em] text-zinc-600">
                                                            Disponibilités
                                                        </span>
                                                        <div className="h-[1px] flex-1 bg-white/5" />
                                                    </div>

                                                    <TimeSlotPicker
                                                        slots={slots}
                                                        selectedSlot={selectedSlot}
                                                        onSelect={setSelectedSlot}
                                                        isLoading={isLoadingSlots}
                                                    />
                                                </motion.div>
                                            ) : (
                                                <div className="h-40 flex items-center justify-center border border-dashed border-white/5 rounded-[40px] mt-10">
                                                    <p className="text-zinc-800 font-black uppercase tracking-widest text-[9px]">
                                                        Sélectionnez un jour
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ) : step === "phone" ? (
                                    <motion.div
                                        key="step-phone"
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.4 }}
                                        className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center"
                                    >
                                        <div className="max-w-md w-full space-y-8">
                                            <div className="mb-8 md:mb-12">
                                                <h3 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-4">Dernière étape</h3>
                                                <p className="text-zinc-600 font-medium text-lg italic">Vos informations pour confirmer.</p>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="relative group">
                                                    <input
                                                        type="text"
                                                        value={name}
                                                        onChange={(e) => setName(e.target.value)}
                                                        placeholder="Votre nom complet"
                                                        className="w-full h-20 bg-white/[0.02] border-2 border-white/5 rounded-[28px] px-8 text-xl font-black text-white placeholder-zinc-800 focus:border-[var(--tenant-primary)] focus:bg-white/[0.04] transition-all outline-none"
                                                    />
                                                </div>

                                                <div className="relative group">
                                                    <input
                                                        type="tel"
                                                        value={phone}
                                                        onChange={(e) => setPhone(e.target.value)}
                                                        placeholder="06 12 34 56 78"
                                                        className="w-full h-20 bg-white/[0.02] border-2 border-white/5 rounded-[28px] px-8 text-xl font-black text-white placeholder-zinc-800 focus:border-[var(--tenant-primary)] focus:bg-white/[0.04] transition-all outline-none"
                                                    />
                                                </div>
                                            </div>

                                            <p className="mt-8 text-zinc-700 text-[9px] font-black uppercase tracking-[0.2em] px-4 md:px-10 leading-relaxed">
                                                Un SMS de confirmation vous sera envoyé <br /> après validation.
                                            </p>

                                            <AnimatePresence>
                                                {bookingError && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: 10 }}
                                                        className="mt-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold"
                                                    >
                                                        {bookingError}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="step-confirmation"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 text-center"
                                    >
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
                                            className="w-24 h-24 bg-[var(--tenant-primary)] rounded-full flex items-center justify-center mb-10 shadow-[0_20px_40px_rgba(0,0,0,0.3)]"
                                        >
                                            <svg className="w-12 h-12 text-white stroke-[4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <motion.path
                                                    initial={{ pathLength: 0 }}
                                                    animate={{ pathLength: 1 }}
                                                    transition={{ duration: 0.5, delay: 0.5 }}
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M5 13l4 4L19 7"
                                                />
                                            </svg>
                                        </motion.div>

                                        <h3 className="text-5xl md:text-6xl font-black text-white tracking-tighter mb-6">C'est bloqué !</h3>
                                        <p className="text-zinc-500 font-medium text-xl italic mb-12">Votre rendez-vous est confirmé.</p>

                                        <div className="w-full max-w-sm bg-white/[0.03] border border-white/5 rounded-[40px] p-8 space-y-6 relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                                <Calendar className="w-24 h-24 -rotate-12" />
                                            </div>

                                            <div className="text-left relative z-10">
                                                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-4 flex items-center gap-2">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--tenant-primary)]" />
                                                    Récapitulatif
                                                </div>

                                                <div className="space-y-4">
                                                    <div>
                                                        <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Prestation</div>
                                                        <div className="text-xl font-black text-white">{service.name}</div>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Date</div>
                                                            <div className="text-lg font-black text-white">
                                                                {selectedDate && format(selectedDate, "d MMMM", { locale: fr })}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Heure</div>
                                                            <div className="text-lg font-black text-white">{selectedSlot}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={onClose}
                                            className="mt-14 h-20 px-12 rounded-[32px] bg-white text-black text-xl font-black hover:bg-zinc-200 transition-all shadow-[0_20px_40px_rgba(0,0,0,0.3)] active:scale-95"
                                        >
                                            Terminer
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Floating Action Button */}
                        <AnimatePresence>
                            {(selectedSlot || step === "phone") && step !== "confirmation" && (
                                <motion.div
                                    initial={{ opacity: 0, y: 50 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 50 }}
                                    className="absolute bottom-6 left-4 right-4 md:bottom-10 md:left-10 md:right-10 z-30"
                                >
                                    <button
                                        onClick={handleSubmit}
                                        disabled={!canProceed || isSubmitting}
                                        className="group w-full h-20 rounded-[32px] bg-white text-black text-xl font-black flex items-center justify-center gap-4 hover:bg-zinc-200 transition-all shadow-[0_40px_80px_rgba(0,0,0,0.5)] active:scale-95 disabled:opacity-20 disabled:grayscale"
                                    >
                                        {isSubmitting ? (
                                            <div className="h-6 w-6 border-4 border-black/20 border-t-black rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                {step === "datetime" ? `Confirmer pour ${selectedSlot}` : "Recevoir le code SMS"}
                                                <ChevronRight className="w-6 h-6 stroke-[3] transition-transform group-hover:translate-x-2" />
                                            </>
                                        )}
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

// End of file

