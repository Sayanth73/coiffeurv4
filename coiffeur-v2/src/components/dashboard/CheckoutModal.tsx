"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, CreditCard, Banknote, Receipt, CheckCircle2, ChevronRight, RotateCcw, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { checkoutAppointmentAction, getTenantServicesAction, getProductsAction } from "@/app/actions";

interface CheckoutModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    appointment: {
        id: string;
        client_name: string;
        service_name: string;
        service_price?: number;
    } | null;
    tenantId: string;
}

export default function CheckoutModal({
    isOpen,
    onClose,
    onSuccess,
    appointment,
    tenantId
}: CheckoutModalProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [method, setMethod] = useState<'card' | 'cash' | 'transfer'>('card');
    const [amount, setAmount] = useState<string>("");
    const [step, setStep] = useState<'input' | 'success'>('input');
    const [error, setError] = useState<string | null>(null);
    const [availableServices, setAvailableServices] = useState<any[]>([]);
    const [availableProducts, setAvailableProducts] = useState<any[]>([]);
    const [addedItems, setAddedItems] = useState<{ name: string, price: number, isMainService?: boolean, type?: 'service' | 'product' }[]>([]);
    const [paymentDate, setPaymentDate] = useState<Date>(new Date());

    useEffect(() => {
        if (isOpen && tenantId) {
            getTenantServicesAction(tenantId).then(setAvailableServices);
            getProductsAction(tenantId).then(setAvailableProducts);
        }
    }, [isOpen, tenantId]);

    useEffect(() => {
        if (isOpen && appointment) {
            const initialItem = {
                name: appointment.service_name,
                price: appointment.service_price || 0,
                isMainService: true
            };
            setAddedItems([initialItem]);
            setAmount((appointment.service_price || 0).toString());
            setPaymentDate(new Date()); // Reset date on open
        } else {
            setStep('input');
            setAddedItems([]);
            setAmount("");
            setError(null);
            setPaymentDate(new Date());
        }
    }, [isOpen, appointment]);

    if (!isOpen || !appointment) return null;

    const handleCheckout = () => {
        const finalAmount = parseFloat(amount);
        if (isNaN(finalAmount) || finalAmount <= 0) {
            setError("Veuillez entrer un montant valide.");
            return;
        }

        startTransition(async () => {
            const result = await checkoutAppointmentAction(appointment.id, {
                amount: finalAmount,
                method,
                tenantId,
                paymentDate // Pass the custom date
            });

            if (result.success) {
                setStep('success');
                setTimeout(() => {
                    onSuccess?.();
                    onClose();
                    router.refresh();
                }, 2000);
            } else {
                setError(result.error || "Erreur lors de l'encaissement.");
            }
        });
    };

    const addServiceItem = (service: any) => {
        const newItems = [...addedItems, { name: service.name, price: Number(service.price), type: 'service' as const }];
        setAddedItems(newItems);
        const total = newItems.reduce((acc, item) => acc + item.price, 0);
        setAmount(total.toString());
    };

    const addProductItem = (product: any) => {
        const newItems = [...addedItems, { name: product.name, price: Number(product.price), type: 'product' as const }];
        setAddedItems(newItems);
        const total = newItems.reduce((acc, item) => acc + item.price, 0);
        setAmount(total.toString());
    };

    const removeItem = (index: number) => {
        const newItems = addedItems.filter((_, i) => i !== index);
        setAddedItems(newItems);
        const total = newItems.reduce((acc, item) => acc + item.price, 0);
        setAmount(total.toString());
    };

    const resetAmount = () => {
        if (appointment) {
            const initialItem = {
                name: appointment.service_name,
                price: appointment.service_price || 0,
                isMainService: true
            };
            setAddedItems([initialItem]);
            setAmount((appointment.service_price || 0).toString());
        }
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
                className="bg-[#09090B] border border-white/10 w-full max-w-md max-h-[85vh] rounded-[32px] shadow-[0_32px_84px_-12px_rgba(0,0,0,0.8)] relative z-10 flex flex-col overflow-hidden"
            >
                {step === 'input' ? (
                    <>
                        {/* 1. COMPACT HEADER (Fixed) */}
                        <div className="p-6 pb-2 shrink-0 text-center relative">
                            <button
                                onClick={onClose}
                                className="absolute right-4 top-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 text-zinc-500 hover:text-white transition-all active:scale-90"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="mb-1">
                                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600">Encaissement</h3>
                                <p className="text-white font-bold text-base tracking-tight">{appointment.client_name}</p>
                            </div>

                            <div className="flex flex-col items-center mt-2">
                                <div className="flex items-baseline gap-1.5">
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="bg-transparent text-white text-6xl font-black text-center outline-none w-40 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none tracking-tighter"
                                        placeholder="0"
                                        autoFocus
                                    />
                                    <span className="text-3xl font-black text-emerald-500">€</span>
                                </div>

                                {/* Native Date Input - Reliable */}
                                <div className="mt-4 w-full flex flex-col items-center gap-1">
                                    <label className="text-[9px] uppercase font-bold text-zinc-500 tracking-widest">Date d'encaissement</label>
                                    <input
                                        type="date"
                                        className="bg-zinc-800 text-white border border-zinc-700 rounded-xl px-4 py-2 font-bold outline-none focus:border-white focus:bg-zinc-700 transition-colors cursor-pointer text-center w-full max-w-[200px] appearance-none"
                                        value={paymentDate.toISOString().split('T')[0]}
                                        onChange={(e) => e.target.value && setPaymentDate(new Date(e.target.value))}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 2. SCROLLABLE CORE */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4 space-y-8">
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl font-bold flex items-center gap-2 text-[10px]"
                                >
                                    <div className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />
                                    {error}
                                </motion.div>
                            )}

                            {/* Catalog */}
                            <div>
                                <div className="flex items-center justify-between mb-3 px-1">
                                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-600">Services & Produits</span>
                                    <button
                                        onClick={resetAmount}
                                        className="text-[9px] font-bold text-zinc-700 hover:text-white uppercase tracking-widest flex items-center gap-1 transition-colors"
                                    >
                                        <RotateCcw className="w-2.5 h-2.5" />
                                        Reset
                                    </button>
                                </div>

                                {/* Services */}
                                <p className="text-[8px] font-bold text-zinc-700 uppercase tracking-widest mb-2">Prestations</p>
                                <div className="grid grid-cols-2 gap-2">
                                    {availableServices.map((svc) => (
                                        <button
                                            key={svc.id}
                                            onClick={() => addServiceItem(svc)}
                                            className="p-3 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-left hover:bg-white/[0.05] hover:border-white/10 transition-all active:scale-[0.97]"
                                        >
                                            <p className="text-[10px] font-black text-zinc-400 uppercase truncate leading-none">{svc.name}</p>
                                            <p className="text-xs font-black text-emerald-500 mt-2">{svc.price}€</p>
                                        </button>
                                    ))}
                                </div>

                                {/* Products */}
                                {availableProducts.length > 0 && (
                                    <>
                                        <p className="text-[8px] font-bold text-zinc-700 uppercase tracking-widest mb-2 mt-4">Produits</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            {availableProducts.map((prod) => (
                                                <button
                                                    key={prod.id}
                                                    onClick={() => addProductItem(prod)}
                                                    className="p-3 rounded-2xl bg-purple-500/[0.03] border border-purple-500/10 text-left hover:bg-purple-500/[0.08] hover:border-purple-500/20 transition-all active:scale-[0.97]"
                                                >
                                                    <p className="text-[10px] font-black text-zinc-400 uppercase truncate leading-none">{prod.name}</p>
                                                    <p className="text-xs font-black text-purple-400 mt-2">{prod.price}€</p>
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Receipt */}
                            <div className="border-t border-white/5 pt-6">
                                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-600 px-1 block mb-3">Détail du panier</span>
                                <div className="space-y-1.5">
                                    {addedItems.map((item, idx) => (
                                        <div
                                            key={idx}
                                            className={`flex items-center justify-between p-3 rounded-xl ${item.isMainService ? 'bg-emerald-500/[0.03]' : 'bg-white/[0.01]'} border border-white/[0.03]`}
                                        >
                                            <div className="flex flex-col">
                                                <span className="text-[9px] font-bold text-white uppercase tracking-tight">{item.name}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-black text-white">{item.price}€</span>
                                                {!item.isMainService && (
                                                    <button onClick={() => removeItem(idx)} className="text-zinc-700 hover:text-red-500 transition-colors">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* 3. STICKY FOOTER (Black) */}
                        <div className="p-6 pt-4 shrink-0 bg-[#09090B]/80 backdrop-blur-xl border-t border-white/5">
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                <PaymentMethodButton active={method === 'card'} onClick={() => setMethod('card')} icon={<CreditCard className="w-4 h-4" />} label="Carte" />
                                <PaymentMethodButton active={method === 'cash'} onClick={() => setMethod('cash')} icon={<Banknote className="w-4 h-4" />} label="Espèces" />
                                <PaymentMethodButton active={method === 'transfer'} onClick={() => setMethod('transfer')} icon={<Receipt className="w-4 h-4" />} label="Virement" />
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={isPending}
                                className={`
                                    w-full h-14 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 relative overflow-hidden group
                                    ${isPending
                                        ? "bg-zinc-900 text-zinc-600"
                                        : "bg-white text-black hover:bg-zinc-200 active:scale-[0.98]"
                                    }
                                `}
                            >
                                {isPending ? (
                                    <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>Confirmer le paiement</span>
                                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center p-10 text-center py-20">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-emerald-500/20"
                        >
                            <CheckCircle2 className="w-8 h-8" />
                        </motion.div>
                        <h2 className="text-2xl font-black text-white mb-1 italic">ENCAISSÉ</h2>
                        <p className="text-zinc-600 font-bold uppercase tracking-widest text-[9px]">{amount}€ • {method}</p>
                    </div>
                )}
            </motion.div>
        </div>
    );
}

function PaymentMethodButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`
                flex flex-col items-center justify-center gap-1.5 h-16 rounded-xl transition-all relative
                ${active
                    ? "bg-white text-black shadow-lg shadow-white/5"
                    : "bg-white/[0.03] text-zinc-600 border border-white/[0.05] hover:border-white/10"
                }
            `}
        >
            <div className={`transition-transform duration-300 ${active ? 'scale-110' : ''}`}>
                {icon}
            </div>
            <span className={`text-[8px] font-black uppercase tracking-widest ${active ? 'text-black' : 'text-zinc-700'}`}>{label}</span>
        </button>
    );
}
