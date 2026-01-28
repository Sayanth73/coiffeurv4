"use client";

import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { Service } from "@/lib/tenant";

interface ServiceCardProps {
    service: Service;
    index: number;
}

export default function ServiceCard({ service, index }: ServiceCardProps) {
    return (
        <div
            className="group relative p-10 rounded-[32px] bg-zinc-900/30 border border-white/[0.05] hover:border-white/20 transition-all duration-500 overflow-hidden backdrop-blur-sm h-full"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative z-10 flex flex-col h-full">
                <div className="mb-1 uppercase tracking-widest text-[10px] font-bold text-zinc-500 group-hover:text-[var(--tenant-primary)] transition-colors">
                    Soin Signature
                </div>

                <h3 className="text-2xl font-black text-white mb-2 leading-tight">
                    {service.name}
                </h3>

                <p className="text-zinc-500 text-sm mb-10 line-clamp-3 group-hover:text-zinc-400 transition-colors leading-relaxed">
                    {service.description || "Une expérience de soin personnalisée pour sublimer votre style avec précision."}
                </p>

                <div className="mt-auto flex items-end justify-between">
                    <div>
                        <div className="flex items-center text-xs font-bold text-zinc-600 mb-1">
                            <Clock className="w-3 h-3 mr-2" />
                            {service.duration_minutes} MIN
                        </div>
                        <div className="text-4xl font-black text-white tracking-tighter">
                            {service.price}<span className="text-lg ml-0.5 text-zinc-500 italic">€</span>
                        </div>
                    </div>

                    <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                        <ChevronRight className="w-6 h-6 text-black" />
                    </div>
                </div>
            </div>
        </div>
    );
}

import { ChevronRight } from "lucide-react";
