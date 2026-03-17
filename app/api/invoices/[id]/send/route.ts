import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateInvoiceNumber } from "@/lib/invoices/number-generator";

export async function POST(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const invoice = await prisma.invoice.findUnique({
            where: { id: params.id },
        });

        if (!invoice) {
            return new NextResponse("Invoice not found", { status: 404 });
        }

        if (invoice.status !== "DRAFT") {
            return NextResponse.json(
                { error: "Only draft invoices can be sent/finalized" },
                { status: 400 }
            );
        }

        // Generate Invoice Number safely
        const { invoiceNumber, invoiceSeq, financialYear } = await generateInvoiceNumber();

        // Update Invoice
        const updatedInvoice = await prisma.invoice.update({
            where: { id: params.id },
            data: {
                status: "SENT", // First time send moves to SENT
                invoiceNumber,
                invoiceSeq,
                financialYear,
            },
        });

        return NextResponse.json(updatedInvoice);
    } catch (error) {
        console.error("Error creating invoice:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
