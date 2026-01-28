import { getDashboardAppointments, getCurrentTenantId } from "@/lib/dashboard-actions";
import DashboardClient from "@/components/dashboard/DashboardClient";

export default async function DashboardPage({
    searchParams,
}: {
    searchParams: Promise<{ date?: string }>;
}) {
    const params = await searchParams;
    // Parse date from URL or default to today
    const dateStr = params.date;
    const selectedDate = dateStr ? new Date(dateStr) : new Date();

    // Fetch data server-side
    const [appointments, tenantId] = await Promise.all([
        getDashboardAppointments(selectedDate),
        getCurrentTenantId()
    ]);

    if (!tenantId) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#09090B] text-white">
                <div className="p-8 border border-white/10 rounded-xl bg-zinc-900/50">
                    <h1 className="text-xl font-bold mb-2">Compte non configuré</h1>
                    <p className="text-zinc-400">Votre compte utilisateur n'est lié à aucun salon.</p>
                </div>
            </div>
        );
    }

    return (
        <DashboardClient
            initialAppointments={appointments}
            initialDate={selectedDate}
            tenantId={tenantId}
        />
    );
}
