import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function debugServices() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
        console.error("Missing keys");
        return;
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("--- Checking Services Table ---");
    const { data: services, error: sError } = await supabase
        .from("services")
        .select("*");

    if (sError) {
        console.error("Error fetching services (Service Role):", sError);
    } else {
        console.log(`Found ${services?.length} services.`);
        console.log("Sample service:", services?.[0]);
    }

    console.log("\n--- Checking Tenants Table ---");
    const { data: tenants, error: tError } = await supabase
        .from("tenants")
        .select("id, name, slug, opening_hours");

    if (tError) {
        console.error("Error fetching tenants:", tError);
    } else {
        console.log(`Found ${tenants?.length} tenants.`);
        tenants?.forEach(t => {
            console.log(`- ${t.name} (${t.slug}) ID: ${t.id} Hours: ${t.opening_hours ? 'YES' : 'NO'}`);
        });
    }
}

debugServices();
