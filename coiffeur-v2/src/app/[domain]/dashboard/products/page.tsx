import { getCurrentTenantId } from "@/lib/dashboard-actions";
import { getProductsAction } from "@/app/actions";
import ProductsList from "@/components/products/ProductsList";

export default async function ProductsPage() {
    const tenantId = await getCurrentTenantId();

    if (!tenantId) {
        return (
            <div className="flex items-center justify-center h-full text-white">
                <p>Compte non configuré.</p>
            </div>
        );
    }

    const products = await getProductsAction(tenantId);

    return (
        <div className="h-full overflow-y-auto bg-[#09090B] text-white font-sans p-4 lg:p-8 pb-24">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-6">
                    <div className="space-y-1">
                        <h2 className="text-3xl font-bold tracking-tight text-white">Produits</h2>
                        <p className="text-zinc-500 font-medium text-sm">Gérez les produits en vente dans votre salon (shampoings, soins, etc.).</p>
                    </div>
                </div>

                {/* Products List (Client Component) */}
                <ProductsList initialProducts={products} tenantId={tenantId} />
            </div>
        </div>
    );
}
