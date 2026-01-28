import { cache } from "react";
import { createClient } from "./supabase/server";

export interface Tenant {
    id: string;
    name: string;
    slug: string;
    domain?: string;
    logo_url?: string;
    primary_color: string;
    opening_hours: Record<string, any>;
}

export interface Service {
    id: string;
    tenant_id: string;
    name: string;
    description: string;
    duration_minutes: number;
    price: number;
    is_active: boolean;
}

/**
 * Resolves a tenant by slug (subdomain).
 * Uses React `cache` for request-level memoization.
 */
export const getTenant = cache(async (slug: string): Promise<Tenant | null> => {
    if (!slug) return null;

    try {
        const supabase = await createClient();

        // Lowercase slug for safety (already handled in middleware but good practice)
        const normalizedSlug = slug.toLowerCase();

        const { data, error } = await supabase
            .from("tenants")
            .select("id, name, slug, domain, logo_url, primary_color, opening_hours")
            .or(`slug.eq.${normalizedSlug},domain.eq.${normalizedSlug}`)
            .single();

        if (error) {
            if (error.code === "PGRST116") {
                // No record found
                return null;
            }
            console.error("[getTenant] Error fetching tenant:", error);
            return null;
        }

        return data as Tenant;
    } catch (err) {
        console.error("[getTenant] Unexpected error:", err);
        return null;
    }
});

/**
 * Fetches all active services for a specific tenant.
 */
export const getServices = cache(async (tenantId: string): Promise<Service[]> => {
    if (!tenantId) return [];

    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("services")
            .select("*")
            .eq("tenant_id", tenantId)
            .eq("is_active", true)
            .order("price", { ascending: true });

        if (error) {
            console.error("[getServices] Error detailed:", JSON.stringify(error, null, 2));
            return [];
        }

        return data as Service[];
    } catch (err) {
        console.error("[getServices] Unexpected error:", err);
        return [];
    }
});

/**
 * Resolves a tenant by ID.
 */
export const getTenantById = cache(async (id: string): Promise<Tenant | null> => {
    if (!id) return null;

    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("tenants")
            .select("id, name, slug, domain, logo_url, primary_color, opening_hours")
            .eq("id", id)
            .single();

        if (error) {
            console.error("[getTenantById] Error fetching tenant:", error);
            return null;
        }

        return data as Tenant;
    } catch (err) {
        console.error("[getTenantById] Unexpected error:", err);
        return null;
    }
});
