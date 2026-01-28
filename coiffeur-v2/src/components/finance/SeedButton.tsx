"use client";

import { useState } from "react";
import { Database, Loader2 } from "lucide-react";
import { seedFinancialDataAction } from "@/app/seed-actions";
import { useRouter } from "next/navigation";

export default function SeedButton() {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSeed = async () => {
        if (!confirm("⚠️ Générer 50 faux rendez-vous passés pour tester les finances ?")) return;

        setLoading(true);
        await seedFinancialDataAction();
        setLoading(false);
        router.refresh(); // Refresh data on page
    };

    return (
        <button
            onClick={handleSeed}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold uppercase tracking-widest rounded-xl transition-colors border border-red-500/20"
        >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            {loading ? "Génération..." : "Générer Données Test"}
        </button>
    );
}
