"use client";

import { Trophy, Users, Scissors } from "lucide-react";

interface StaffStats {
    staffId: string;
    name?: string; // Optional for now
    revenue: number;
    count: number;
    percent: number;
}

interface StaffPerformanceTableProps {
    data: StaffStats[];
}

export default function StaffPerformanceTable({ data }: StaffPerformanceTableProps) {
    // Sort by revenue desc
    const sorted = [...data].sort((a, b) => b.revenue - a.revenue);

    if (!data || data.length === 0) {
        return <div className="text-zinc-500 text-sm italic">Aucune donnée staff.</div>;
    }

    return (
        <div className="space-y-4">
            {sorted.map((staff, index) => (
                <div key={staff.staffId} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] transition-colors group">
                    <div className="flex items-center gap-4">
                        {/* Rank Badge */}
                        <div className={`
                            w-8 h-8 rounded-full flex items-center justify-center font-black text-xs
                            ${index === 0 ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' :
                                index === 1 ? 'bg-zinc-400 text-black' :
                                    index === 2 ? 'bg-amber-700 text-white' : 'bg-zinc-800 text-zinc-500'}
                        `}>
                            {index + 1}
                        </div>

                        <div>
                            <p className="font-bold text-white text-sm truncate max-w-[120px]">
                                {staff.name || `Staff ${staff.staffId.slice(0, 4)}...`}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-zinc-500 uppercase font-bold tracking-wider">
                                <Users className="w-3 h-3" />
                                {staff.count} Clients
                            </div>
                        </div>
                    </div>

                    <div className="text-right">
                        <p className="font-black text-white text-lg">{staff.revenue.toFixed(0)} €</p>
                        <div className="flex items-center justify-end gap-2">
                            <div className="h-1.5 w-16 bg-zinc-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 rounded-full"
                                    style={{ width: `${staff.percent}%` }}
                                ></div>
                            </div>
                            <span className="text-[10px] text-emerald-500 font-bold">{staff.percent.toFixed(0)}%</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
