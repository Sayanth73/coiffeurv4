"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Clock, Euro, Loader2, X, CheckCircle2 } from "lucide-react";
import { createServiceAction, updateServiceAction, deleteServiceAction } from "@/app/actions";
import { useRouter } from "next/navigation";

interface Service {
    id: string;
    name: string;
    price: number;
    duration_minutes: number;
    description?: string;
    is_active?: boolean;
}

interface Props {
    initialServices: Service[];
    tenantId: string;
}

export default function ServicesList({ initialServices, tenantId }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [loading, setLoading] = useState(false);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const router = useRouter();

    // Form State
    const [formName, setFormName] = useState("");
    const [formPrice, setFormPrice] = useState("");
    const [formDuration, setFormDuration] = useState("30");

    const openAddModal = () => {
        setEditingService(null);
        setFormName("");
        setFormPrice("");
        setFormDuration("30");
        setShowModal(true);
    };

    const openEditModal = (service: Service) => {
        setEditingService(service);
        setFormName(service.name);
        setFormPrice(service.price.toString());
        setFormDuration(service.duration_minutes.toString());
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (editingService) {
                // Update
                await updateServiceAction(tenantId, editingService.id, {
                    name: formName,
                    price: parseFloat(formPrice),
                    duration_minutes: parseInt(formDuration)
                });
            } else {
                // Create
                await createServiceAction(tenantId, {
                    name: formName,
                    price: parseFloat(formPrice),
                    duration_minutes: parseInt(formDuration)
                });
            }
            setShowModal(false);
            router.refresh();
        } catch (err) {
            alert("Erreur: " + err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (serviceId: string) => {
        if (confirmDeleteId !== serviceId) {
            setConfirmDeleteId(serviceId);
            // Auto-reset after 3 seconds
            setTimeout(() => setConfirmDeleteId(null), 3000);
            return;
        }

        setLoading(true);
        try {
            await deleteServiceAction(tenantId, serviceId);
            setConfirmDeleteId(null);
            router.refresh();
        } catch (err) {
            alert("Erreur: " + err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Add Button */}
            <div className="flex justify-end">
                <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white text-black font-bold text-sm rounded-xl hover:bg-zinc-200 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Ajouter un Service
                </button>
            </div>

            {/* Services Grid */}
            {initialServices.length === 0 ? (
                <div className="text-center py-16 text-zinc-500">
                    <p className="text-lg font-medium">Aucun service créé.</p>
                    <p className="text-sm">Commencez par ajouter vos prestations.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {initialServices.map((service) => {
                        const isConfirming = confirmDeleteId === service.id;

                        return (
                            <div
                                key={service.id}
                                className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5 flex justify-between items-start hover:bg-zinc-800/50 transition-colors group"
                            >
                                <div className="space-y-2">
                                    <h3 className="text-lg font-bold text-white">{service.name}</h3>
                                    <div className="flex items-center gap-4 text-sm text-zinc-400">
                                        <span className="flex items-center gap-1">
                                            <Euro className="w-3.5 h-3.5" />
                                            {service.price.toFixed(2)} €
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {service.duration_minutes} min
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {!isConfirming && (
                                        <button
                                            onClick={() => openEditModal(service)}
                                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(service.id)}
                                        disabled={loading}
                                        className={`p-2 rounded-lg transition-all flex items-center gap-2 ${isConfirming
                                                ? "bg-red-500 text-white px-3"
                                                : "bg-red-500/10 hover:bg-red-500/20 text-red-500"
                                            }`}
                                    >
                                        {isConfirming ? (
                                            <>
                                                <CheckCircle2 className="w-4 h-4" />
                                                <span className="text-[10px] font-black uppercase tracking-widest">Confirmer ?</span>
                                            </>
                                        ) : (
                                            <Trash2 className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#09090B] border border-white/10 rounded-3xl w-full max-w-md p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-white">
                                {editingService ? "Modifier le Service" : "Nouveau Service"}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-zinc-500 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Nom du Service</label>
                                <input
                                    type="text"
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    placeholder="Ex: Coupe Homme"
                                    required
                                    className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-white/30"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Prix (€)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formPrice}
                                        onChange={(e) => setFormPrice(e.target.value)}
                                        placeholder="25.00"
                                        required
                                        className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-white/30"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Durée (min)</label>
                                    <input
                                        type="number"
                                        value={formDuration}
                                        onChange={(e) => setFormDuration(e.target.value)}
                                        placeholder="30"
                                        required
                                        className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-white/30"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
                            >
                                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {editingService ? "Enregistrer" : "Créer le Service"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
