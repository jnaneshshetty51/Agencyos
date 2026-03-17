import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateInvoiceTotals } from "@/lib/invoices/calculations";

// GET single invoice
export async function GET(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { id } = params;
        const invoice = await prisma.invoice.findUnique({
            where: { id },
            include: {
                items: { orderBy: { order: "asc" } },
                project: true,
                createdBy: { select: { name: true, email: true } },
            },
        });

        if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

        return NextResponse.json(invoice);
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// PATCH update invoice
export async function PATCH(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { id } = params;
        const body = await request.json();

        // Check if invoice allows editing
        const existingInvoice = await prisma.invoice.findUnique({
            where: { id },
            include: { items: true }
        });

        if (!existingInvoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // Rule: Only DRAFT invoices can be edited
        // Exception: SENT invoices can have notes updated, but nothing else
        if (existingInvoice.status !== "DRAFT") {
            const isSent = existingInvoice.status === "SENT";
            const isNotesUpdateOnly =
                isSent &&
                body.notes !== undefined &&
                !body.items &&
                !body.clientName &&
                !body.discountPercent; // Simple check for structural changes

            if (!isNotesUpdateOnly) {
                return NextResponse.json({
                    error: `Cannot edit ${existingInvoice.status} invoices. Only Notes can be updated for SENT invoices.`
                }, { status: 400 });
            }
        }

        // Prepare update data
        const updateData: Record<string, any> = { ...body };

        // If items or discount changed (ONLY FOR DRAFT), recalculate totals
        // We know it's DRAFT here if we are checking body.items or discount
        if (body.items || body.discountPercent !== undefined || body.clientState) {
            const items = body.items
                ? body.items
                : existingInvoice.items.map(i => ({ quantity: Number(i.quantity), rate: Number(i.rate) }));

            const discountPercent = body.discountPercent !== undefined
                ? Number(body.discountPercent)
                : Number(existingInvoice.discountPercent);

            const clientState = body.clientState || existingInvoice.clientState;

            const calc = calculateInvoiceTotals(items, discountPercent, clientState);

            Object.assign(updateData, {
                subtotal: calc.subtotal,
                discountAmount: calc.discountAmount,
                taxableAmount: calc.taxableAmount,
                cgst: calc.cgst,
                sgst: calc.sgst,
                igst: calc.igst,
                totalAmount: calc.totalAmount,
            });

            // Handle items update: Delete all and recreate
            if (body.items) {
                delete updateData.items; // handled separately

                await prisma.invoiceItem.deleteMany({ where: { invoiceId: id } });
                await prisma.invoiceItem.createMany({
                    data: body.items.map((item: { description: string; quantity: number | string; rate: number | string }, index: number) => ({
                        invoiceId: id,
                        description: item.description,
                        quantity: Number(item.quantity),
                        rate: Number(item.rate),
                        amount: Number(item.quantity) * Number(item.rate),
                        order: index
                    }))
                });
            }
        }

        const updatedInvoice = await prisma.invoice.update({
            where: { id },
            data: updateData,
            include: { items: true }
        });

        return NextResponse.json(updatedInvoice);
    } catch (error) {
        console.error("Error updating invoice:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// DELETE invoice
export async function DELETE(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await auth();
        // Allow deletion if Admin OR Member (if they own it? keeping simple for MVP)
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = params;

        // Check status
        const invoice = await prisma.invoice.findUnique({ where: { id } });
        if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // STRICT RULE: Only DRAFT can be deleted
        if (invoice.status !== "DRAFT") {
            return NextResponse.json({
                error: `Cannot delete ${invoice.status} invoice. Only DRAFT invoices can be deleted.`
            }, { status: 400 });
        }

        await prisma.invoice.delete({ where: { id } });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
