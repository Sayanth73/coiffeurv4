"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Service, Tenant } from "@/lib/tenant";
import ServiceCard from "./ServiceCard";
import BookingModal from "../booking/BookingModal";

interface ServiceListProps {
    services: Service[];
    tenant: Tenant;
}

export default function ServiceList({ services, tenant }: ServiceListProps) {
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleOpenBooking = (service: Service) => {
        setSelectedService(service);
        setIsModalOpen(true);
    };

    return (
        <section id="services" className="py-40 px-6 bg-black overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, margin: "-100px" }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-8"
                >
                    <div className="max-w-2xl">
                        <div className="h-1 w-12 bg-[var(--tenant-primary)] mb-6 rounded-full" />
                        <h2 className="text-4xl md:text-7xl font-black text-white mb-6 tracking-tighter leading-tight">
                            Des soins sur mesure <br /> pour votre style.
                        </h2>
                    </div>
                    <p className="text-zinc-500 text-lg md:text-xl font-medium max-w-sm border-l border-white/10 pl-8">
                        Chaque prestation est une promesse d'excellence et de précision.
                    </p>
                </motion.div>

                <motion.div
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: false, amount: 0.1, margin: "-50px" }}
                    variants={{
                        hidden: { opacity: 0 },
                        show: {
                            opacity: 1,
                            transition: {
                                staggerChildren: 0.12,
                                delayChildren: 0.1
                            }
                        }
                    }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                >
                    {services.map((service, index) => (
                        <motion.div
                            key={service.id}
                            variants={{
                                hidden: { opacity: 0, y: 40, scale: 0.98 },
                                show: {
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                    transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] }
                                }
                            }}
                            onClick={() => handleOpenBooking(service)}
                            className="cursor-pointer group"
                        >
                            <ServiceCard service={service} index={index} />
                        </motion.div>
                    ))}
                </motion.div>

                {services.length === 0 && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        className="text-center text-zinc-500 py-20"
                    >
                        Aucun service disponible pour le moment.
                    </motion.p>
                )}

                {/* Global Booking Modal */}
                <BookingModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    service={selectedService}
                    tenant={tenant}
                />
            </div>
        </section>
    );
}
