"use client";

import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { TimeSlot } from "@/lib/availability";

interface TimeSlotPickerProps {
    slots: TimeSlot[];
    selectedSlot: string | null;
    onSelect: (time: string) => void;
    isLoading?: boolean;
}

export default function TimeSlotPicker({ slots, selectedSlot, onSelect, isLoading }: TimeSlotPickerProps) {
    if (isLoading) {
        return (
            <div className="space-y-12">
                {[1, 2].map((group) => (
                    <div key={group}>
                        <div className="h-4 w-24 bg-white/5 rounded-full mb-6 animate-pulse" />
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-14 bg-white/5 rounded-[20px] animate-pulse" />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (slots.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 py-20 px-10 text-center">
                <div className="h-16 w-16 rounded-[24px] bg-white/[0.02] border border-white/5 flex items-center justify-center mb-6 shadow-inner">
                    <Clock className="w-6 h-6 text-zinc-700" />
                </div>
                <p className="text-sm font-medium italic leading-relaxed opacity-60 max-w-[200px]">
                    Aucun créneau disponible pour cette date d'exception.
                </p>
            </div>
        );
    }

    // Grouping logic
    const morning = slots.filter(s => parseInt(s.time.split(':')[0]) < 12);
    const afternoon = slots.filter(s => {
        const h = parseInt(s.time.split(':')[0]);
        return h >= 12 && h < 18;
    });
    const evening = slots.filter(s => parseInt(s.time.split(':')[0]) >= 18);

    const groups = [
        { label: "Matinée", slots: morning },
        { label: "Après-midi", slots: afternoon },
        { label: "Soirée", slots: evening }
    ].filter(g => g.slots.length > 0);

    return (
        <div className="space-y-12 pb-10">
            {groups.map((group, gIdx) => (
                <motion.div
                    key={group.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: gIdx * 0.1 }}
                    className="space-y-6"
                >
                    <div className="flex items-center gap-4">
                        <span className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600">
                            {group.label}
                        </span>
                        <div className="flex-1 h-[1px] bg-white/5" />
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                        {group.slots.map((slot) => (
                            <button
                                key={slot.time}
                                disabled={!slot.available}
                                onClick={() => onSelect(slot.time)}
                                className={`
                                    h-14 rounded-[20px] font-black text-sm transition-all duration-500 border
                                    ${slot.available
                                        ? selectedSlot === slot.time
                                            ? "bg-white text-black border-white shadow-[0_15px_30px_rgba(255,255,255,0.15)] scale-[0.98]"
                                            : "bg-white/5 text-zinc-300 border-white/[0.03] hover:bg-white/10 hover:border-white/10 hover:scale-[1.02] active:scale-95"
                                        : "opacity-10 bg-transparent border-white/5 cursor-not-allowed text-zinc-500"}
                                `}
                            >
                                {slot.time}
                            </button>
                        ))}
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
