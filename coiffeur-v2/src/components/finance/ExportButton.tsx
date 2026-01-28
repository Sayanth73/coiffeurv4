"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { exportAccountingDataAction } from "@/app/actions";
import { useSearchParams } from "next/navigation";
import { startOfDay, endOfDay } from "date-fns";

export default function ExportButton({ tenantId }: { tenantId: string }) {
    const [loading, setLoading] = useState(false);
    const searchParams = useSearchParams();

    // Reconstruct current date range logic (duplicated but safer)
    const getRange = () => {
        const pFrom = searchParams.get("from");
        const pTo = searchParams.get("to");

        let from = pFrom ? new Date(pFrom) : startOfDay(new Date());
        let to = pTo ? new Date(pTo) : endOfDay(new Date());

        return { from, to };
    };

    const handleExport = async () => {
        const { from, to } = getRange();
        setLoading(true);
        try {
            const csvData = await exportAccountingDataAction(tenantId, from, to);

            // Trigger Download
            const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `export_compta_${from.toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        } catch (e) {
            alert("Erreur export: " + e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleExport}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-800 text-white font-medium text-sm rounded-xl hover:bg-zinc-700 transition-colors border border-white/10"
        >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4 text-emerald-500" />}
            {loading ? "Export..." : "Export Comptable"}
        </button>
    );
}
