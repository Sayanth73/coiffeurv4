import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function checkAnonAccess() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
        console.error("Missing keys");
        return;
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    console.log("--- Checking Service Access (ANON) ---");
    // Assuming the ID of Barbier de Sevran from previous debug
    const tenantId = '839920ab-3ae4-4c65-8b6d-a7c13981ec53';

    const { data: services, error: sError } = await supabase
        .from("services")
        .select("*")
        .eq("tenant_id", tenantId);

    if (sError) {
        console.error("❌ Error fetching services (ANON):", sError);
    } else {
        console.log(`✅ Found ${services?.length} services (ANON).`);
        if (services && services.length > 0) {
            console.log("Columns seen by ANON:", Object.keys(services[0]));
        }
    }
}

checkAnonAccess();
