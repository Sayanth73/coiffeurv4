
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Service Role Key is needed to bypass RLS

if (!supabaseUrl || !supabaseKey) {
    console.error('Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function linkUserToTenant() {
    const userEmail = "admin@sevran.com"; // The user you logged in with
    const tenantSlug = "sevran"; // The salon subdomain you want to manage

    console.log(`🔍 Searching for user: ${userEmail}...`);
    // 1. Get User ID (Note: auth.users is not directly queryable via public API usually, 
    // but with Service Role Key we perform admin tasks. However, listUsers is the way)
    // Actually, simpler way if we don't have listUsers permission:
    // We can't easily query auth.users directly.
    // BUT, we can ask you to provide the UUID if this fails.
    // Let's try to fetch from a known public table or just assume ID if we had it.
    // Wait, let's look at user_roles table, maybe we can just insert if we know the ID.
    // Since I don't know the ID, I will list users (admin functionality).

    const { data: { users }, error: userError } = await supabase.auth.admin.listUsers();

    if (userError) {
        console.error("❌ Error listing users:", userError);
        return;
    }

    const user = users.find(u => u.email === userEmail);
    if (!user) {
        console.error(`❌ User ${userEmail} not found! Did you sign up?`);
        return;
    }
    console.log(`✅ Found User: ${user.id}`);

    console.log(`🔍 Searching for tenant: ${tenantSlug}...`);
    const { data: tenant, error: tenantError } = await supabase
        .from('tenants')
        .select('id, name')
        .eq('slug', tenantSlug)
        .single();

    if (tenantError || !tenant) {
        console.error(`❌ Tenant '${tenantSlug}' not found!`);
        return;
    }
    console.log(`✅ Found Tenant: ${tenant.name} (${tenant.id})`);

    // 3. Insert into user_roles
    console.log(`🔗 Linking User to Tenant...`);
    const { error: linkError } = await supabase
        .from('user_roles')
        .upsert({
            user_id: user.id,
            tenant_id: tenant.id,
            role: 'owner' // or 'admin'
        }, { onConflict: 'user_id, tenant_id' }); // Prevent duplicates

    if (linkError) {
        console.error("❌ Link Error:", linkError);
    } else {
        console.log("🎉 SUCCESS! User admin@sevran.com is now linked to salon 'sevran'.");
        console.log("👉 Refresh the Dashboard page to see it work.");
    }
}

linkUserToTenant();
