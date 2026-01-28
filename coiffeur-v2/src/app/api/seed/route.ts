import { NextResponse } from "next/server";
import { seedFinancialDataAction } from "@/app/seed-actions";

export async function GET() {
    try {
        await seedFinancialDataAction();
        return NextResponse.json({ success: true, message: "Données générées !" });
    } catch (e) {
        return NextResponse.json({ success: false, error: e }, { status: 500 });
    }
}
