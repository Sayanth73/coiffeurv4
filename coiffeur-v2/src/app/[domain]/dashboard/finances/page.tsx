import { getCurrentTenantId } from "@/lib/dashboard-actions";
import { startOfDay, endOfDay } from "date-fns";
import FinanceDateFilter from "@/components/finance/FinanceDateFilter";
import RevenueChart from "@/components/finance/RevenueChart";
import StaffPerformanceTable from "@/components/finance/StaffPerformanceTable";
import ExportButton from "@/components/finance/ExportButton";
import { TrendingUp, Euro, BarChart3, CreditCard, Wallet, Landmark } from "lucide-react";
import { getAdvancedFinancialStatsAction } from "@/app/actions";

export default async function FinancesPage(props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const searchParams = await props.searchParams;
    const tenantId = await getCurrentTenantId();

    if (!tenantId) {
        return (
            <div className="flex items-center justify-center h-full text-white">
                <p>Compte non configuré.</p>
            </div>
        );
    }

    // Parse Dates (Default: Today - Full Day)
    const fromDate = typeof searchParams.from === 'string' ? new Date(searchParams.from) : startOfDay(new Date());
    const toDate = typeof searchParams.to === 'string' ? new Date(searchParams.to) : endOfDay(new Date());

    const from = fromDate.toISOString();
    const to = toDate.toISOString();

    // Fetch Real Data
    const stats = await getAdvancedFinancialStatsAction(tenantId, new Date(from), new Date(to));

    // Transform Data for Visuals
    const chartData = stats?.byDate ? Object.entries(stats.byDate).map(([date, amount]) => ({
        date,
        amount
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()) : [];

    const staffData = stats?.byStaff ? Object.entries(stats.byStaff).map(([staffId, data]) => ({
        staffId,
        revenue: data.total,
        count: data.count,
        percent: stats.totalRevenue > 0 ? (data.total / stats.totalRevenue) * 100 : 0
    })) : [];

    const methods = stats?.byPaymentMethod || { card: 0, cash: 0, transfer: 0 };
    const totalMethods = (methods.card || 0) + (methods.cash || 0) + (methods.transfer || 0);

    return (
        <div className="h-full overflow-y-auto bg-[#09090B] text-white font-sans selection:bg-emerald-500/30">
            <div className="max-w-7xl mx-auto p-4 lg:p-8 space-y-8 pb-24">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-6">
                    <div className="space-y-1">
                        <h2 className="text-3xl font-bold tracking-tight text-white">Vue d'ensemble</h2>
                        <p className="text-zinc-500 font-medium text-sm">Finances et performance du salon</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <ExportButton tenantId={tenantId} />
                        <FinanceDateFilter />
                    </div>
                </div>

                {/* KPI Grid - Clean Style */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <KpiCard
                        title="Chiffre d'Affaires"
                        value={`${stats?.totalRevenue.toFixed(2) || '0.00'} €`}
                        icon={<Euro className="w-5 h-5" />}
                        trend="Période"
                        color="emerald"
                    />
                    <KpiCard
                        title="Panier Moyen"
                        value={`${stats?.averageTicket.toFixed(2) || '0.00'} €`}
                        icon={<TrendingUp className="w-5 h-5" />}
                        trend={`${stats?.totalCount || 0} Tickets`}
                        color="blue"
                    />
                    <KpiCard
                        title="Volume Ventes"
                        value={stats?.totalCount.toString() || '0'}
                        icon={<BarChart3 className="w-5 h-5" />}
                        trend="Clients encaisés"
                        color="purple"
                    />
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    {/* Main Chart (Left, span 8) */}
                    <div className="lg:col-span-8 bg-zinc-900/50 border border-white/5 rounded-2xl p-6 flex flex-col h-[400px]">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-base font-bold text-white tracking-tight">Recettes</h3>
                                <p className="text-zinc-500 text-xs mt-0.5">Évolution journalière</p>
                            </div>
                        </div>
                        <div className="flex-1 w-full -ml-4">
                            <RevenueChart data={chartData} />
                        </div>
                    </div>

                    {/* Staff Rankings (Right, span 4) */}
                    <div className="lg:col-span-4 bg-zinc-900/50 border border-white/5 rounded-2xl p-6 overflow-hidden flex flex-col">
                        <h3 className="text-base font-bold text-white tracking-tight mb-4">Top Performance</h3>
                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                            <StaffPerformanceTable data={staffData} />
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/5 text-center">
                            <button className="text-xs font-bold text-zinc-500 hover:text-white transition-colors uppercase tracking-widest">
                                Voir détails complets
                            </button>
                        </div>
                    </div>

                    {/* Payment Methods (Bottom Strip) */}
                    <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <PaymentMethodCard label="Carte Bancaire" amount={methods.card || 0} total={totalMethods} color="bg-blue-500" />
                        <PaymentMethodCard label="Espèces" amount={methods.cash || 0} total={totalMethods} color="bg-emerald-500" />
                        <PaymentMethodCard label="Virement" amount={methods.transfer || 0} total={totalMethods} color="bg-purple-500" />
                    </div>
                </div>

            </div>
        </div>
    );
}

// --- Standard Components (Harmonized) ---

function KpiCard({ title, value, icon, trend, color }: any) {
    const colors: any = {
        emerald: "bg-emerald-500/10 text-emerald-500 border-emerald-500/10",
        blue: "bg-blue-500/10 text-blue-500 border-blue-500/10",
        purple: "bg-purple-500/10 text-purple-500 border-purple-500/10",
    };

    return (
        <div className="relative overflow-hidden rounded-2xl p-6 border border-white/5 bg-zinc-900/50 hover:bg-zinc-900/80 transition-all">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg ${colors[color]}`}>
                    {icon}
                </div>
                <span className="text-[10px] font-bold text-zinc-500 bg-white/5 px-2 py-1 rounded-md uppercase tracking-wider">
                    {trend}
                </span>
            </div>
            <div>
                <p className="text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">{title}</p>
                <h2 className="text-3xl font-bold text-white tracking-tight tabular-nums">{value}</h2>
            </div>
        </div>
    );
}

function PaymentMethodCard({ label, amount, total, color }: any) {
    const percent = total > 0 ? (amount / total) * 100 : 0;
    return (
        <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5 flex flex-col justify-between hover:bg-zinc-800/50 transition-colors">
            <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold text-zinc-400">{label}</span>
                <span className="text-lg font-bold text-white tracking-tight">{amount.toFixed(0)} €</span>
            </div>

            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-1000 ${color}`}
                    style={{ width: `${percent}%` }}
                />
            </div>
            <p className="text-right text-[10px] text-zinc-600 mt-2 font-mono font-bold">{percent.toFixed(1)}%</p>
        </div>
    );
}
