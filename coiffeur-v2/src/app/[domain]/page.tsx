import { notFound } from "next/navigation";
import { getTenant, getServices } from "@/lib/tenant";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import ServiceList from "@/components/landing/ServiceList";
import Footer from "@/components/landing/Footer";

export default async function TenantPage({
    params,
}: {
    params: Promise<{ domain: string }>;
}) {
    const { domain } = await params;
    const tenant = await getTenant(domain);

    if (!tenant) {
        notFound();
    }

    const services = await getServices(tenant.id);

    return (
        <main className="bg-black min-h-screen">
            {/* Hero Section */}
            <Hero name={tenant.name} />

            {/* Experience Section */}
            <Features />

            {/* Services Section */}
            <ServiceList services={services} tenant={tenant} />

            {/* Footer with reveal (Client Component) */}
            <Footer name={tenant.name} />
        </main>
    );
}

// End of file

