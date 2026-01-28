import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function checkDetailedSchema() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
        console.error("Missing keys");
        return;
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Create a record without primary_color to see what columns ARE there
    const { data, error } = await supabase
        .from("tenants")
        .insert({ name: "Test Temp", slug: "test-temp-" + Date.now() })
        .select()
        .single();

    if (error) {
        console.error("Insert failed:", error);
    } else {
        console.log("Insert successful! Columns available:", Object.keys(data));
        // Clean up
        await supabase.from("tenants").delete().eq("id", data.id);
    }
}

checkDetailedSchema();
