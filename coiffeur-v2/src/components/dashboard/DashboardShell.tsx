"use client";
import { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, Wallet, TrendingUp } from "lucide-react";
import { usePathname } from "next/navigation";

export default function DashboardShell({
    children,
    userEmail
}: {
    children: React.ReactNode;
    userEmail?: string;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const pathname = usePathname();

    const getTitle = () => {
        if (pathname === "/dashboard/finances") return "Finances";
        if (pathname === "/dashboard/clients") return "Clients";
        if (pathname === "/dashboard/services") return "Services";
        if (pathname === "/dashboard/products") return "Produits";
        if (pathname === "/dashboard/settings") return "Paramètres";
        return "Agenda";
    };

    return (
        <div className="flex h-screen w-full bg-black overflow-hidden relative">
            {/* Sidebar Drawer */}
            <Sidebar
                userEmail={userEmail}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            {/* Main Content */}
            <main className="flex-1 h-full overflow-hidden relative flex flex-col">
                {/* Top Navigation Bar */}
                <header className="h-20 border-b border-white/5 bg-zinc-900/50 backdrop-blur-xl flex items-center justify-between px-6 shrink-0 z-40">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-all active:scale-95"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        <div className="h-6 w-[1px] bg-white/10 mx-2" />
                        <h1 className="text-white font-black tracking-tighter text-xl uppercase italic">{getTitle()}</h1>
                    </div>

                    <div className="flex items-center gap-3">
                        {pathname === "/dashboard/finances" && (
                            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-black uppercase tracking-widest">
                                <TrendingUp className="h-4 w-4" />
                                Live Report
                            </div>
                        )}
                    </div>
                </header>

                <div className="flex-1 h-full min-h-0 relative overflow-hidden">
                    {/* Background ambient light */}
                    <div className="absolute top-[-20%] left-[-10%] w-[40%] h-[40%] bg-blue-500 opacity-[0.03] blur-[150px] rounded-full pointer-events-none" />
                    {children}
                </div>
            </main>
        </div>
    );
}
