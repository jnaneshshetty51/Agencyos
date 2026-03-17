/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateQuotationTotals } from "@/lib/quotations/calculations";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const quotation = await prisma.quotation.findUnique({
            where: { id },
            include: {
                items: {
                    orderBy: { order: "asc" }
                },
                createdBy: {
                    select: {
                        name: true,
                    },
                },
            },
        });

        if (!quotation) {
            return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
        }

        return NextResponse.json(quotation);
    } catch (error: any) {
        console.error("Error fetching quotation:", id, error);
        return NextResponse.json(
            { error: "Failed to fetch quotation", details: error.message },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const {
            clientName,
            clientCompany,
            clientEmail,
            clientPhone,
            clientAddress,
            clientState = "Karnataka",
            items,
            discountPercent,
            notes,
            terms,
            status,
            validUntil
        } = body;

        const existingQuotation = await prisma.quotation.findUnique({
            where: { id },
            include: { items: true }
        });

        if (!existingQuotation) {
            return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
        }

        // Prevent update if accepted or rejected? 
        // For now let's allow but maybe add logic if needed.

        const updateData: any = {};
        if (clientName !== undefined) updateData.clientName = clientName;
        if (clientCompany !== undefined) updateData.clientCompany = clientCompany;
        if (clientEmail !== undefined) updateData.clientEmail = clientEmail;
        if (clientPhone !== undefined) updateData.clientPhone = clientPhone;
        if (clientAddress !== undefined) updateData.clientAddress = clientAddress;
        if (notes !== undefined) updateData.notes = notes;
        if (terms !== undefined) updateData.terms = terms;
        if (status !== undefined) updateData.status = status;
        if (validUntil !== undefined) updateData.validUntil = validUntil ? new Date(validUntil) : null;

        // Re-calculate if items or discount change
        if (items !== undefined || discountPercent !== undefined) {
            const finalItems = items !== undefined ? items : existingQuotation.items;
            const finalDiscount = discountPercent !== undefined ? discountPercent : Number(existingQuotation.discountPercent);

            const calculation = calculateQuotationTotals(finalItems, finalDiscount, clientState);

            updateData.subtotal = calculation.subtotal;
            updateData.discountPercent = finalDiscount;
            updateData.discountAmount = calculation.discountAmount;
            updateData.taxableAmount = calculation.taxableAmount;
            updateData.cgst = calculation.cgst;
            updateData.sgst = calculation.sgst;
            updateData.igst = calculation.igst;
            updateData.totalAmount = calculation.totalAmount;

            if (items !== undefined) {
                // Handle items update via delete-and-create or upsert. delete-and-create is simpler for this scale.
                updateData.items = {
                    deleteMany: {},
                    create: items.map((item: any, index: number) => ({
                        description: item.description,
                        quantity: Number(item.quantity) || 1,
                        rate: Number(item.rate) || 0,
                        amount: (Number(item.quantity) || 1) * (Number(item.rate) || 0),
                        order: index
                    }))
                };
            }
        }

        const quotation = await prisma.quotation.update({
            where: { id },
            data: updateData,
            include: { items: true }
        });

        return NextResponse.json(quotation);
    } catch (error: any) {
        console.error("Error updating quotation:", id, error);
        return NextResponse.json(
            { error: "Failed to update quotation", details: error.message },
            { status: 500 }
        );
    }
}
