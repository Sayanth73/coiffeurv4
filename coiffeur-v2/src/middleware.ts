import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export const config = {
    matcher: [
        /*
         * Match all paths except for:
         * 1. /api routes
         * 2. /_next (Next.js internals)
         * 3. /_static (inside /public)
         * 4. all root files inside /public (e.g. /favicon.ico)
         */
        "/((?!api/|_next/|_static/|_vercel|[\\w-]+\\.\\w+).*)",
    ],
};

export default async function middleware(req: NextRequest) {
    const url = req.nextUrl;

    // Normalize hostname: lowercase and remove port
    const hostname = (req.headers.get("host") || "").toLowerCase().split(':')[0];
    const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "coiffeur.com").toLowerCase().split(':')[0];

    // Build path with search params for internal rewrites
    const searchParams = url.searchParams.toString();
    const path = `${url.pathname}${searchParams.length > 0 ? `?${searchParams}` : ""}`;

    const isLocalhost = hostname.includes("localhost") || hostname.includes("127.0.0.1");
    const isVercel = hostname.includes(".vercel.app");

    // === EXTRACT TENANT/SUBDOMAIN ===
    let tenant: string | null = null;

    if (isLocalhost) {
        // Support local subdomain pattern (e.g., demo.localhost:3000)
        const localSubdomainMatch = hostname.match(/^([^.]+)\.localhost/);

        // Check for manual override via header (useful for local testing without subdomains)
        const headerTenant = req.headers.get("x-tenant");

        if (localSubdomainMatch) {
            tenant = localSubdomainMatch[1];
        } else if (headerTenant) {
            tenant = headerTenant;
        } else {
            // Fallback to query param
            tenant = url.searchParams.get("tenant");
        }
    } else if (isVercel && hostname !== rootDomain && !hostname.startsWith("app.")) {
        // On Vercel, if we don't have a custom domain yet, 
        // we only treat it as a tenant if it's explicitly a subdomain of the rootDomain
        if (hostname.endsWith(`.${rootDomain}`)) {
            const subdomain = hostname.replace(`.${rootDomain}`, "");
            if (subdomain !== "www") {
                tenant = subdomain;
            }
        }
    } else if (!isVercel) {
        // Production with custom domain
        if (hostname.endsWith(`.${rootDomain}`)) {
            const subdomain = hostname.replace(`.${rootDomain}`, "");
            if (subdomain !== "www") {
                tenant = subdomain;
            }
        }
    }

    // === SANITIZE TENANT ===
    if (tenant && !/^[a-z0-9-]+$/.test(tenant)) {
        tenant = null;
    }

    // === ROUTING LOGIC ===

    // Create a clean URL for rewrite without the internal 'tenant' query param
    const rewriteUrl = new URL(url.toString());
    rewriteUrl.searchParams.delete("tenant");
    const cleanSearch = rewriteUrl.searchParams.toString();
    const cleanPath = `${url.pathname}${cleanSearch.length > 0 ? `?${cleanSearch}` : ""}`;

    // Prevent infinite loops: if the internal path already starts with the target, don't rewrite
    let response: NextResponse;
    if (url.pathname.startsWith("/site") || (tenant && url.pathname.startsWith(`/${tenant}`))) {
        response = NextResponse.next();
    } else if (tenant) {
        // 1. Tenant (Salon) Sites (tenant.domain.com)
        response = NextResponse.rewrite(
            new URL(`/${tenant}${cleanPath === "/" ? "" : cleanPath}`, req.url)
        );
    } else {
        // 2. Fallback to Main Site (Landing Page for the SaaS itself)
        response = NextResponse.rewrite(
            new URL(`/site${cleanPath === "/" ? "" : cleanPath}`, req.url)
        );
    }

    // IMPORTANT: Update session and propagate cookies to the existing response
    const { response: finalResponse } = await updateSession(req, response);
    return finalResponse;
}

