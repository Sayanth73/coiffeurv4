import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";
import { z } from "zod";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: ".env.local" });

const TenantSchema = z.object({
    tenant: z.object({
        name: z.string(),
        slug: z.string(),
        domain: z.string().optional(),
        primary_color: z.string().default("#000000"),
        opening_hours: z.record(z.string(), z.any()).optional(),
    }),
    services: z.array(z.object({
        name: z.string(),
        description: z.string().optional(),
        duration_minutes: z.number(),
        price: z.number(),
    })).optional(),
    staff: z.array(z.object({
        full_name: z.string(),
        role: z.enum(["owner", "staff", "admin", "client"]),
        email: z.string().email(),
    })).optional(),
});

async function provision() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
        console.error("❌ Erreur: NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être définis dans .env.local");
        process.exit(1);
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const filePath = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve("data/sample-tenant.json");

    if (!fs.existsSync(filePath)) {
        console.error(`❌ Fichier introuvable: ${filePath}`);
        process.exit(1);
    }

    console.log(`📂 Lecture du fichier: ${filePath}...`);
    const rawData = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const validatedData = TenantSchema.parse(rawData);

    const { tenant, services, staff } = validatedData;

    console.log(`🚀 Provisioning du salon: ${tenant.name} (${tenant.slug})...`);

    // 1. Upsert Tenant
    const { data: tenantRecord, error: tenantError } = await supabase
        .from("tenants")
        .upsert({
            name: tenant.name,
            slug: tenant.slug,
            domain: tenant.domain,
            primary_color: tenant.primary_color,
            opening_hours: tenant.opening_hours,
        }, { onConflict: "slug" })
        .select()
        .single();

    if (tenantError) {
        console.error("❌ Erreur lors de la création du salon:", tenantError);
        return;
    }

    const tenantId = tenantRecord.id;
    console.log(`✅ Salon créé/mis à jour avec ID: ${tenantId}`);

    // 2. Provision Services
    if (services && services.length > 0) {
        console.log(`🛠️ Création de ${services.length} services...`);
        const servicesToInsert = services.map(s => ({
            ...s,
            tenant_id: tenantId,
        }));

        const { error: servicesError } = await supabase
            .from("services")
            .upsert(servicesToInsert, { onConflict: "tenant_id,name" }); // Needs a composite unique constraint ideally

        if (servicesError) {
            console.error("⚠️ Erreur lors de la création des services (vérifiez les contraintes):", servicesError);
        } else {
            console.log("✅ Services provisionnés.");
        }
    }

    // Note: For staff/profiles, we would need to create users in auth.users first if they don't exist.
    // This script focuses on the public database schema for now.
    if (staff && staff.length > 0) {
        console.log("ℹ️ Le provisioning du staff nécessite la création préalable des comptes Auth. (Passé pour le moment)");
    }

    console.log("\n✨ Provisioning terminé avec succès !");
    console.log(`🔗 URL locale: http://${tenant.slug}.localhost:3000`);
}

provision().catch(err => {
    console.error("💥 Erreur fatale:", err);
    process.exit(1);
});
