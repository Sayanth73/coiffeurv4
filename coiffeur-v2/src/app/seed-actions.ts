"use server";

import { createClient } from "@/lib/supabase/server";
import { addDays, subDays, startOfDay } from "date-fns";

export async function seedFinancialDataAction() {
    const supabase = await createClient();
    // Hardcoded for testing via API route (no auth context)
    const tenantId = '839920ab-3ae4-4c65-8b6d-a7c13981ec53';

    // Fake specific service names
    const services = [
        { name: "Coupe Homme", price: 25 },
        { name: "Barbe Sculptée", price: 15 },
        { name: "Coupe + Barbe", price: 35 },
        { name: "Coloration", price: 55 },
        { name: "Soin Visage", price: 30 }
    ];

    const methods = ['card', 'cash', 'transfer'];
    const fakeClients = ["Thomas", "Lucas", "Sarah", "Mehdi", "Karim", "Julie", "Antoine", "Pierre"];

    const appointmentsToCreate = [];

    // Generate 50 appointments TODAY
    for (let i = 0; i < 50; i++) {
        // All today
        const date = new Date();
        // Random hour between 9h and 19h
        date.setHours(9 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60), 0, 0);

        const service = services[Math.floor(Math.random() * services.length)];
        const client = fakeClients[Math.floor(Math.random() * fakeClients.length)];
        const method = methods[Math.floor(Math.random() * methods.length)];

        appointmentsToCreate.push({
            tenant_id: tenantId,
            client_name: client,
            service_name: service.name,
            starts_at: date.toISOString(),
            ends_at: addDays(date, 0).toISOString(), // Mock duration doesn't matter much for finance
            status: 'completed',
            payment_method: method,
            price_paid: service.price,
            paid_at: date.toISOString(),
            // Mock paid_by_id by taking the current user id (will be fetched inside loop if complex, but here we can't easily get random staff IDs without fetching them first. limiting scope)
        });
    }

    const { error } = await supabase.from('appointments').insert(appointmentsToCreate);

    if (error) {
        console.error("Seed Error:", error);
        return { success: false, error: error.message };
    }

    return { success: true };
}
