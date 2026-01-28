"use client";
import { useEffect, useState } from "react";
import { Euro, Users, CreditCard, Banknote, Receipt, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getDailyFinanceAction } from "@/app/actions";

interface DailyFinancialSummaryProps {
    tenantId: string;
}

interface FinanceData {
    total: number;
    card: number;
    cash: number;
    transfer: number;
    count: number;
}

export default function DailyFinancialSummary({ tenantId }: DailyFinancialSummaryProps) {
    const [data, setData] = useState<FinanceData | null>(null);
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        const fetchFinance = async () => {
            const summary = await getDailyFinanceAction(tenantId);
            setData(summary);
        };
        fetchFinance();
    }, [tenantId]);

    if (!data) return <DailyFinancialSummarySkeleton />;

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.02] backdrop-blur-md"
        >
            <div className="flex flex-wrap items-center justify-between gap-6 p-6 lg:p-8">
                {/* Main Metric */}
                <div className="flex items-center gap-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                        <Euro className="h-8 w-8" />
                    </div>
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Recette d'aujourd'hui</p>
                        <h3 className="text-4xl font-black text-white tracking-tight">
                            {data.total.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}€
                        </h3>
                    </div>
                </div>

                {/* Secondary Metrics */}
                <div className="flex flex-wrap gap-8 items-center">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                            <Users className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-zinc-600">Clients</p>
                            <p className="text-lg font-bold text-white">{data.count}</p>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="group flex items-center gap-2 rounded-full bg-white/5 py-2 pl-4 pr-3 text-sm font-bold text-zinc-400 hover:bg-white/10 hover:text-white transition-all"
                    >
                        Détails par mode
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-white/5 bg-black/20"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-1 p-1">
                            <FinanceDetailCard
                                label="Cartes (Stripe)"
                                amount={data.card}
                                icon={<CreditCard className="h-5 w-5" />}
                                color="text-blue-400"
                            />
                            <FinanceDetailCard
                                label="Espèces"
                                amount={data.cash}
                                icon={<Banknote className="h-5 w-5" />}
                                color="text-amber-400"
                            />
                            <FinanceDetailCard
                                label="Virements"
                                amount={data.transfer}
                                icon={<Receipt className="h-5 w-5" />}
                                color="text-purple-400"
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

function FinanceDetailCard({ label, amount, icon, color }: { label: string, amount: number, icon: React.ReactNode, color: string }) {
    return (
        <div className="flex items-center justify-between p-6 rounded-2xl hover:bg-white/[0.02] transition-colors">
            <div className="flex items-center gap-4">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 ${color}`}>
                    {icon}
                </div>
                <span className="text-sm font-bold text-zinc-400">{label}</span>
            </div>
            <span className="text-xl font-black text-white">{amount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}€</span>
        </div>
    );
}

function DailyFinancialSummarySkeleton() {
    return (
        <div className="mb-8 rounded-[32px] border border-white/10 bg-white/[0.02] p-8 animate-pulse">
            <div className="flex items-center gap-6">
                <div className="h-16 w-16 rounded-2xl bg-white/5" />
                <div className="space-y-3">
                    <div className="h-2 w-32 bg-white/5 rounded" />
                    <div className="h-8 w-48 bg-white/5 rounded" />
                </div>
            </div>
        </div>
    );
}
