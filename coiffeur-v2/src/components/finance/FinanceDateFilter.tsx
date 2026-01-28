"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Calendar, ChevronDown } from "lucide-react";
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isSameDay, startOfDay, endOfDay } from "date-fns";
import { fr } from "date-fns/locale";

export type DateRange = {
    from: Date;
    to: Date;
    label: string;
};

export default function FinanceDateFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Get current range from URL or default to Today
    const initialFrom = searchParams.get("from") ? new Date(searchParams.get("from")!) : new Date();
    const initialTo = searchParams.get("to") ? new Date(searchParams.get("to")!) : new Date();

    const [isOpen, setIsOpen] = useState(false);

    // Helper to update URL
    const applyRange = (range: DateRange) => {
        const params = new URLSearchParams(searchParams);
        params.set("from", range.from.toISOString());
        params.set("to", range.to.toISOString());
        router.push(`?${params.toString()}`);
        setIsOpen(false);
    };

    const presets = [
        {
            label: "Aujourd'hui",
            from: startOfDay(new Date()),
            to: endOfDay(new Date())
        },
        {
            label: "Hier",
            from: startOfDay(subDays(new Date(), 1)),
            to: endOfDay(subDays(new Date(), 1))
        },
        {
            label: "Cette Semaine",
            from: startOfWeek(new Date(), { weekStartsOn: 1 }),
            to: endOfDay(new Date())
        },
        {
            label: "Ce Mois",
            from: startOfMonth(new Date()),
            to: endOfMonth(new Date())
        }
    ];

    const currentLabel = presets.find(p =>
        isSameDay(p.from, initialFrom) && isSameDay(p.to, initialTo)
    )?.label || format(initialFrom, "dd MMM", { locale: fr }) + " - " + format(initialTo, "dd MMM", { locale: fr });

    const [customStart, setCustomStart] = useState(initialFrom.toISOString().split('T')[0]);
    const [customEnd, setCustomEnd] = useState(initialTo.toISOString().split('T')[0]);

    // Apply Custom Range
    const applyCustom = () => {
        if (!customStart || !customEnd) return;
        applyRange({
            label: "Personnalisé",
            from: startOfDay(new Date(customStart)),
            to: endOfDay(new Date(customEnd))
        });
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 bg-zinc-900 border border-white/10 hover:border-white/20 text-white px-4 py-2.5 rounded-xl transition-all active:scale-95 shadow-sm"
            >
                <Calendar className="w-4 h-4 text-zinc-400" />
                <span className="text-sm font-bold capitalize text-zinc-200">{currentLabel}</span>
                <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 top-full mt-2 w-64 bg-[#09090B] border border-white/10 rounded-2xl shadow-2xl z-20 overflow-hidden flex flex-col p-2">
                        {presets.map((preset) => (
                            <button
                                key={preset.label}
                                onClick={() => applyRange(preset)}
                                className="text-left px-4 py-2.5 text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                            >
                                {preset.label}
                            </button>
                        ))}

                        <div className="h-px bg-white/10 my-2 mx-2"></div>

                        <div className="p-2 space-y-3">
                            <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest px-1">Période personnalisée</p>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <span className="text-[9px] text-zinc-500 font-medium">Du</span>
                                    <input
                                        type="date"
                                        className="w-full bg-zinc-800/50 border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-white/30"
                                        value={customStart}
                                        onChange={(e) => setCustomStart(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[9px] text-zinc-500 font-medium">Au</span>
                                    <input
                                        type="date"
                                        className="w-full bg-zinc-800/50 border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-white/30"
                                        value={customEnd}
                                        onChange={(e) => setCustomEnd(e.target.value)}
                                    />
                                </div>
                            </div>
                            <button
                                onClick={applyCustom}
                                className="w-full py-2 bg-white text-black font-bold text-xs rounded-lg hover:bg-zinc-200 transition-colors"
                            >
                                Appliquer
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
