import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

        // In a real app, check for ADMIN role here
        // if (session.user.role !== 'ADMIN') return ...

        const { paymentMethod, paymentDate, paymentReference, notes } = await req.json();

        if (!paymentMethod || !paymentDate) {
            return NextResponse.json(
                { error: "Payment method and date are required" },
                { status: 400 }
            );
        }

        const invoice = await prisma.invoice.findUnique({
            where: { id: params.id },
        });

        if (!invoice) {
            return new NextResponse("Invoice not found", { status: 404 });
        }

        if (invoice.status !== "SENT") {
            return NextResponse.json(
                { error: "Only SENT invoices can be marked as PAID" },
                { status: 400 }
            );
        }

        const updatedInvoice = await prisma.invoice.update({
            where: { id: params.id },
            data: {
                status: "PAID",
                paymentStatus: "PAID", // Keep redundant for safety/schema compatibility if needed, or if schema has it
                paidDate: new Date(paymentDate),
                paidAmount: invoice.totalAmount, // Assuming full payment for MVP
                paymentMethod,
                paymentReference,
                notes: notes ? `${invoice.notes ? invoice.notes + "\n" : ""}${notes}` : invoice.notes,
            },
        });

        return NextResponse.json(updatedInvoice);
    } catch (error) {
        console.error("Error marking invoice as paid:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
