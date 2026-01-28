import React, { ReactNode } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTenant } from "@/lib/tenant";

interface TenantLayoutProps {
    children: ReactNode;
    params: Promise<{ domain: string }>;
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ domain: string }>;
}): Promise<Metadata> {
    const { domain } = await params;
    const tenant = await getTenant(domain);

    if (!tenant) {
        return {
            title: "Salon introuvable",
        };
    }

    return {
        title: `${tenant.name} | Coiffeur`,
        description: `Réservez votre séance chez ${tenant.name}`,
    };
}

export default async function TenantLayout({
    children,
    params,
}: TenantLayoutProps) {
    const { domain } = await params;
    const tenant = await getTenant(domain);

    if (!tenant) {
        notFound();
    }

    return (
        <div
            data-tenant={tenant.slug}
            className="min-h-screen"
            style={{
                // @ts-ignore
                "--tenant-primary": tenant.primary_color
            } as React.CSSProperties}
        >
            {children}
        </div>
    );
}
