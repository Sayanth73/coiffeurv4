"use client";

import { motion } from "framer-motion";
import { Scissors, Star, ShieldCheck, Sparkles } from "lucide-react";

const features = [
    {
        title: "Expertise Artisanale",
        description: "Nos barbiers sont formés aux techniques traditionnelles et modernes pour un résultat millimétré.",
        icon: Scissors,
    },
    {
        title: "Produits Premium",
        description: "Nous utilisons exclusivement des soins haut de gamme pour respecter votre peau et vos cheveux.",
        icon: Sparkles,
    },
    {
        title: "Cadre Privatif",
        description: "Un espace pensé pour votre confort, calme et élégant, pour une déconnexion totale.",
        icon: ShieldCheck,
    },
];

export default function Features() {
    return (
        <section className="py-40 bg-zinc-950 px-6">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-20">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: false, margin: "-50px" }}
                            transition={{ duration: 1, delay: index * 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="flex flex-col items-center text-center group"
                        >
                            <div className="h-20 w-20 rounded-[24px] bg-white/5 flex items-center justify-center mb-8 group-hover:bg-[var(--tenant-primary)] group-hover:scale-110 transition-all duration-500 shadow-2xl">
                                <feature.icon className="w-8 h-8 text-white group-hover:text-black transition-colors" />
                            </div>
                            <h3 className="text-xl font-black text-white mb-4 tracking-tight uppercase">{feature.title}</h3>
                            <p className="text-zinc-500 leading-relaxed font-medium">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
