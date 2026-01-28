import { getCurrentTenantId } from "@/lib/dashboard-actions";
import { getTenantServicesAction, createServiceAction, updateServiceAction, deleteServiceAction } from "@/app/actions";
import ServicesList from "@/components/services/ServicesList";
import { Plus } from "lucide-react";

export default async function ServicesPage() {
    const tenantId = await getCurrentTenantId();

    if (!tenantId) {
        return (
            <div className="flex items-center justify-center h-full text-white">
                <p>Compte non configuré.</p>
            </div>
        );
    }

    // Fetch services (include inactive for management)
    const services = await getTenantServicesAction(tenantId);

    return (
        <div className="h-full overflow-y-auto bg-[#09090B] text-white font-sans p-4 lg:p-8 pb-24">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-6">
                    <div className="space-y-1">
                        <h2 className="text-3xl font-bold tracking-tight text-white">Services</h2>
                        <p className="text-zinc-500 font-medium text-sm">Gérez les prestations proposées par votre salon.</p>
                    </div>
                </div>

                {/* Services List (Client Component) */}
                <ServicesList initialServices={services} tenantId={tenantId} />
            </div>
        </div>
    );
}
