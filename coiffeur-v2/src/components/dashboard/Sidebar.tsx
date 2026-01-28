"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Calendar, Users, Settings, LogOut, Scissors, X, TrendingUp, Package } from "lucide-react";
import { signOutAction } from "@/lib/auth-actions";
import { motion, AnimatePresence } from "framer-motion";

const navigation = [
    { name: "Mon Agenda", href: "/dashboard", icon: Calendar },
    { name: "Finances", href: "/dashboard/finances", icon: TrendingUp },
    { name: "Clients", href: "/dashboard/clients", icon: Users },
    { name: "Services", href: "/dashboard/services", icon: Scissors },
    { name: "Produits", href: "/dashboard/products", icon: Package },
    { name: "Paramètres", href: "/dashboard/settings", icon: Settings },
];

export default function Sidebar({
    userEmail,
    isOpen,
    onClose
}: {
    userEmail?: string;
    isOpen: boolean;
    onClose: () => void;
}) {
    const pathname = usePathname();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[150]"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed left-0 top-0 bottom-0 flex flex-col h-full bg-[#09090B] border-r border-white/5 w-72 z-[160] shadow-2xl"
                    >
                        {/* Logo Area */}
                        <div className="p-8 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 bg-white rounded-lg flex items-center justify-center">
                                    <Scissors className="h-5 w-5 text-black" />
                                </div>
                                <span className="text-white font-black tracking-tight text-lg uppercase">COIFFEUR<span className="text-zinc-600">PRO</span></span>
                            </div>
                            <button
                                onClick={onClose}
                                className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 text-zinc-500 hover:text-white transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 px-4 space-y-2 mt-4">
                            {navigation.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={onClose}
                                        className={`flex items-center gap-3 px-6 py-4 rounded-3xl transition-all group ${isActive
                                            ? "bg-white text-black font-black shadow-xl shadow-white/10"
                                            : "text-zinc-500 hover:text-white hover:bg-white/5"
                                            }`}
                                    >
                                        <item.icon className={`h-5 w-5 ${isActive ? "text-black" : "text-zinc-600 group-hover:text-white"}`} />
                                        <span className="text-sm uppercase tracking-wide">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* User Footer */}
                        <div className="p-6 border-t border-white/5">
                            <div className="bg-white/5 rounded-[32px] p-5 flex items-center gap-4 mb-4">
                                <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-emerald-500 to-blue-500 flex items-center justify-center text-sm font-black text-white uppercase shadow-lg shadow-emerald-500/20">
                                    {userEmail?.[0] || "U"}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white text-sm font-black tracking-tight">Mon Salon</p>
                                    <p className="text-zinc-500 text-[10px] font-bold truncate uppercase">{userEmail}</p>
                                </div>
                            </div>

                            <form action={signOutAction}>
                                <button className="w-full h-14 flex items-center justify-center gap-2 text-red-500 hover:text-white hover:bg-red-500 rounded-2xl transition-all text-[10px] font-black uppercase tracking-widest border border-red-500/20">
                                    <LogOut className="h-4 w-4" />
                                    Déconnexion
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

