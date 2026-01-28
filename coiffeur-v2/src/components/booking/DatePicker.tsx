import { useRef } from "react";
import { format, addDays, startOfToday, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { motion } from "framer-motion";

interface DatePickerProps {
    selectedDate: Date | undefined;
    onSelect: (date: Date | undefined) => void;
}

export default function DatePicker({ selectedDate, onSelect }: DatePickerProps) {
    const today = startOfToday();
    // Extension à 60 jours (2 mois)
    const days = Array.from({ length: 60 }, (_, i) => addDays(today, i));
    const containerRef = useRef<HTMLDivElement>(null);

    // Groupement par mois pour les étiquettes
    const months = days.reduce((acc, day) => {
        const monthName = format(day, "MMMM yyyy", { locale: fr });
        if (!acc[monthName]) acc[monthName] = [];
        acc[monthName].push(day);
        return acc;
    }, {} as Record<string, Date[]>);

    return (
        <div className="w-full">
            <div
                ref={containerRef}
                className="flex gap-4 overflow-x-auto pb-8 pt-8 px-4 custom-scrollbar snap-x no-scrollbar"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {Object.entries(months).map(([monthName, monthDays]) => (
                    <div key={monthName} className="flex gap-4 items-start">
                        <div className="relative flex gap-4">
                            {/* Libellé du mois */}
                            <div className="absolute -top-10 left-2">
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 whitespace-nowrap">
                                    {monthName}
                                </span>
                            </div>

                            {monthDays.map((day) => {
                                const isSelected = selectedDate && isSameDay(day, selectedDate);
                                const isToday = isSameDay(day, today);

                                return (
                                    <button
                                        key={day.toISOString()}
                                        onClick={() => onSelect(day)}
                                        className={`
                                            relative flex-shrink-0 w-24 h-32 rounded-[24px] flex flex-col items-center justify-center gap-2 transition-all duration-300 snap-center border
                                            ${isSelected
                                                ? "bg-white border-white shadow-[0_20px_40px_rgba(255,255,255,0.2)] scale-110 z-10"
                                                : "bg-white/[0.03] border-white/5 hover:bg-white/10 hover:border-white/10 hover:scale-105"
                                            }
                                        `}
                                    >
                                        {isToday && !isSelected && (
                                            <span className="absolute top-3 text-[8px] font-black text-[var(--tenant-primary)] uppercase tracking-widest">
                                                Auj.
                                            </span>
                                        )}

                                        <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isSelected ? "text-zinc-500" : "text-zinc-600"}`}>
                                            {format(day, "EEE", { locale: fr })}
                                        </span>

                                        <span className={`text-3xl font-black tracking-tighter ${isSelected ? "text-black" : "text-white"}`}>
                                            {format(day, "d")}
                                        </span>

                                        <span className={`text-[9px] font-medium italic ${isSelected ? "text-zinc-400" : "text-zinc-500"}`}>
                                            {format(day, "MMM", { locale: fr })}
                                        </span>

                                        {isSelected && (
                                            <motion.div
                                                layoutId="selected-indicator"
                                                className="absolute -bottom-2 w-1 h-1 rounded-full bg-white"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        {/* Séparateur de mois */}
                        <div className="w-[1px] h-32 bg-white/5 mx-2 self-end mb-8" />
                    </div>
                ))}
            </div>

            {/* Hint visuel de scroll */}
            <div className="flex justify-center mt-2">
                <p className="text-[8px] font-black text-zinc-800 uppercase tracking-[0.3em] animate-pulse">
                    Faites glisser pour voir plus de dates
                </p>
            </div>
        </div>
    );
}
