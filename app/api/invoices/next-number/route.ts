import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getFinancialYear } from "@/lib/invoices/getFinancialYear";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        // Use the InvoiceCounter specific logic
        const fy = getFinancialYear();

        // Check if counter exists
        const counter = await prisma.invoiceCounter.findUnique({
            where: { financialYear: fy },
        });

        // Next is current + 1, or 1 if none
        const nextSeq = (counter?.currentNumber || 0) + 1;
        const padded = nextSeq.toString().padStart(5, "0");
        const nextNumber = `BM/${fy}/${padded}`;

        return NextResponse.json({ nextNumber });
    } catch (error) {
        console.error("Error fetching next invoice number:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
