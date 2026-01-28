"use client";

import { motion } from "framer-motion";

interface HeroProps {
    name: string;
}

export default function Hero({ name }: HeroProps) {
    return (
        <section className="relative h-[85vh] flex flex-col items-center justify-center text-center px-6 overflow-hidden bg-black">
            {/* Animated Background Glows */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.08, 0.12, 0.08]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[1000px] bg-[var(--tenant-primary)] blur-[160px] rounded-full pointer-events-none"
            />

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-100px" }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 max-w-5xl"
            >
                <motion.span
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: false }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="inline-block py-1 px-4 mb-8 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400"
                >
                    Expérience Exclusive
                </motion.span>

                <motion.h1
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: false }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                    className="text-6xl md:text-9xl font-black tracking-tighter text-white mb-8 leading-[0.9]"
                >
                    <span className="inline-block bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
                        {name}
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false }}
                    transition={{ duration: 1, delay: 0.4 }}
                    className="text-zinc-400 text-lg md:text-2xl max-w-2xl mx-auto leading-relaxed mb-12 font-medium opacity-80"
                >
                    L'art de la coiffure et du soin d'exception. <br className="hidden md:block" />
                    Entrez dans un monde conçu pour l'homme moderne.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: false }}
                    transition={{ delay: 0.8, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                >
                    <button
                        onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
                        className="group relative inline-flex items-center justify-center px-10 py-5 font-bold text-black transition-all duration-500 bg-white rounded-full hover:bg-zinc-200 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.1)]"
                    >
                        Réserver un créneau
                        <ChevronRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </button>
                </motion.div>
            </motion.div>
        </section>
    );
}

import { ChevronRight } from "lucide-react";
