"use client";

import { motion } from "framer-motion";

interface FooterProps {
    name: string;
}

export default function Footer({ name }: FooterProps) {
    return (
        <motion.footer
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="py-20 border-t border-white/5 text-center text-zinc-600 text-sm"
        >
            <p>© 2026 {name}. Propulsé par Coiffeur v2.</p>
        </motion.footer>
    );
}
