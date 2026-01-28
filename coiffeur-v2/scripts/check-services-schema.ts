import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function checkServicesSchema() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
        console.error("Missing keys");
        return;
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
        .from("services")
        .select("*")
        .limit(1);

    if (error) {
        console.error("Error fetching services:", error);
    } else {
        console.log("Services data found:", data);
        if (data && data.length > 0) {
            console.log("Columns found in 'services':", Object.keys(data[0]));
        } else {
            console.log("No data in services table.");
            // If empty, try to get column names from query
            const { data: cols, error: colError } = await supabase.rpc('get_table_columns', { table_name: 'services' });
            console.log("RPC columns (if exists):", cols || colError);
        }
    }
}

checkServicesSchema();
