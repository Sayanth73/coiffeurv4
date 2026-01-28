"use client";

import { useEffect, useState } from "react";
import { X, Receipt, Printer, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getDailyFinanceAction } from "@/app/actions";

interface ZTicketModalProps {
    isOpen: boolean;
    onClose: () => void;
    tenantId: string;
}

interface DailySummary {
    total: number;
    card: number;
    cash: number;
    transfer: number;
    count: number;
}

export default function ZTicketModal({ isOpen, onClose, tenantId }: ZTicketModalProps) {
    const [summary, setSummary] = useState<DailySummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date());

    useEffect(() => {
        if (isOpen && tenantId) {
            setLoading(true);
            getDailyFinanceAction(tenantId, selectedDate)
                .then((data) => {
                    setSummary(data);
                    setLoading(false);
                })
                .catch((err) => {
                    console.error("Failed to fetch finance:", err);
                    setLoading(false);
                });
        }
    }, [isOpen, tenantId, selectedDate]);

    const handlePrint = () => {
        window.print();
    };

    if (!isOpen) return null;

    const formattedDate = selectedDate.toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 print:p-0">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm print:hidden"
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white text-black w-full max-w-sm rounded-3xl overflow-hidden relative z-10 shadow-2xl print:shadow-none print:w-full print:max-w-none print:rounded-none"
            >
                {/* Header with Date Picker */}
                <div className="bg-zinc-100 p-6 flex items-start justify-between border-b border-zinc-200 print:hidden relative group">
                    <div className="relative z-10">
                        <h2 className="text-xl font-black uppercase tracking-tight">Caisse du Jour</h2>

                        {/* Interactive Date Picker Wrapper */}
                        <div className="mt-2 flex items-center gap-2">
                            <div className="relative">
                                <input
                                    type="date"
                                    className="bg-zinc-200 text-zinc-800 text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-lg border border-transparent hover:bg-zinc-300 focus:bg-white focus:border-zinc-300 outline-none transition-all cursor-pointer"
                                    value={selectedDate.toISOString().split('T')[0]}
                                    onChange={(e) => e.target.value && setSelectedDate(new Date(e.target.value))}
                                />
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-zinc-200 text-zinc-400 hover:text-black hover:border-black transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Ticket Content */}
                <div className="p-8 bg-white font-mono text-sm leading-relaxed" id="printable-ticket">
                    <div className="text-center mb-8">
                        <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4 print:hidden">
                            <Receipt className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold text-lg uppercase tracking-widest border-b-2 border-black pb-2 inline-block">Ticket Z</h3>
                        <p className="text-xs text-zinc-500 mt-2">{new Date().toLocaleTimeString('fr-FR')}</p>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-10">
                            <div className="w-6 h-6 border-2 border-black/10 border-t-black rounded-full animate-spin" />
                        </div>
                    ) : summary ? (
                        <div className="space-y-6">
                            <div className="flex justify-between items-end border-b border-dashed border-zinc-300 pb-4">
                                <span className="font-bold">TOTAL ENCAISSÉ</span>
                                <span className="text-2xl font-black">{summary.total.toFixed(2)} €</span>
                            </div>

                            <div className="space-y-2 text-zinc-600">
                                <div className="flex justify-between">
                                    <span>Carte Bancaire</span>
                                    <span className="font-bold text-black">{summary.card.toFixed(2)} €</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Espèces</span>
                                    <span className="font-bold text-black">{summary.cash.toFixed(2)} €</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Virement</span>
                                    <span className="font-bold text-black">{summary.transfer.toFixed(2)} €</span>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-dashed border-zinc-300 flex justify-between text-xs text-zinc-500">
                                <span>Nombre de tickets</span>
                                <span className="font-bold text-black">{summary.count}</span>
                            </div>

                            <div className="mt-8 pt-8 border-t-4 border-black text-center print:hidden">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl border border-emerald-100">
                                        <span className="block text-[9px] font-bold uppercase tracking-widest">Fond de caisse</span>
                                        <span className="text-lg font-black">+0.00 €</span>
                                    </div>
                                    <div className="bg-red-50 text-red-700 p-3 rounded-xl border border-red-100">
                                        <span className="block text-[9px] font-bold uppercase tracking-widest">Écart</span>
                                        <span className="text-lg font-black">0.00 €</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-10 text-red-500 flex flex-col items-center">
                            <AlertCircle className="w-8 h-8 mb-2" />
                            <p>Erreur de chargement des données.</p>
                        </div>
                    )}
                </div>

                {/* Footer Action */}
                <div className="p-6 bg-zinc-50 border-t border-zinc-200 print:hidden">
                    <button
                        onClick={handlePrint}
                        disabled={loading}
                        className="w-full h-12 bg-black text-white hover:bg-zinc-800 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Printer className="w-4 h-4" />
                        <span>Imprimer le Relevé</span>
                    </button>
                    <p className="text-[10px] text-center text-zinc-400 mt-3 max-w-[200px] mx-auto">
                        Ce document est un récapitulatif interne et ne remplace pas les obligations comptables.
                    </p>
                </div>
            </motion.div>

            {/* Print Styles */}
            <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #printable-ticket, #printable-ticket * {
                        visibility: visible;
                    }
                    #printable-ticket {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        padding: 20px;
                    }
                }
            `}</style>
        </div>
    );
}
