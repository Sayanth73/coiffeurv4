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
    const { user } = await updateSession(req);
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
        tenant = localSubdomainMatch ? localSubdomainMatch[1] : null;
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

    // Prevent infinite loops: if the internal path already starts with the target, don't rewrite
    if (url.pathname.startsWith("/app") || url.pathname.startsWith("/site") || (tenant && url.pathname.startsWith(`/${tenant}`))) {
        return NextResponse.next();
    }

    // 1. App Dashboard 
    // On Vercel default domain, if no tenant is found, we route to /app to avoid 404
    const isAppSubdomain = tenant === "app" || hostname === `app.${rootDomain}` || (isVercel && !tenant);

    if (isAppSubdomain) {
        if (!user && !url.pathname.startsWith("/login") && !url.pathname.startsWith("/auth")) {
            return NextResponse.redirect(new URL("/login", req.url));
        }

        if (user && url.pathname.startsWith("/login")) {
            return NextResponse.redirect(new URL("/", req.url));
        }

        return NextResponse.rewrite(
            new URL(`/app${path === "/" ? "" : path}`, req.url)
        );
    }

    // 2. Tenant (Salon) Sites (tenant.domain.com)
    if (tenant) {
        return NextResponse.rewrite(
            new URL(`/${tenant}${path === "/" ? "" : path}`, req.url)
        );
    }

    // 3. Fallback to Main Site
    return NextResponse.rewrite(
        new URL(`/site${path === "/" ? "" : path}`, req.url)
    );
}

