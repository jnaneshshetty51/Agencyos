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

        const quotations = await prisma.quotation.findMany({
            where: { opportunityId: id },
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
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(quotations);
    } catch (error: any) {
        console.error("Error fetching quotations for opportunity:", id, error);
        return NextResponse.json(
            { error: "Failed to fetch quotations", details: error.message },
            { status: 500 }
        );
    }
}

export async function POST(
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
            items = [],
            discountPercent = 0,
            notes,
            terms,
            serviceInterest,
            validUntil
        } = body;

        const calculation = calculateQuotationTotals(items, discountPercent, clientState);

        const quotation = await prisma.quotation.create({
            data: {
                opportunityId: id,
                createdById: session.user.id,
                status: "DRAFT",

                clientName: clientName || "",
                clientCompany,
                clientEmail,
                clientPhone,
                clientAddress,
                serviceInterest,
                validUntil: validUntil ? new Date(validUntil) : null,

                subtotal: calculation.subtotal,
                discountPercent: discountPercent || 0,
                discountAmount: calculation.discountAmount,
                taxableAmount: calculation.taxableAmount,
                cgst: calculation.cgst,
                sgst: calculation.sgst,
                igst: calculation.igst,
                totalAmount: calculation.totalAmount,

                notes,
                terms,

                items: {
                    create: items.map((item: any, index: number) => ({
                        description: item.description,
                        quantity: Number(item.quantity) || 1,
                        rate: Number(item.rate) || 0,
                        amount: (Number(item.quantity) || 1) * (Number(item.rate) || 0),
                        order: index
                    }))
                }
            },
            include: {
                items: true
            }
        });

        return NextResponse.json(quotation);
    } catch (error) {
        console.error("Error creating quotation:", error);
        return NextResponse.json(
            { error: "Failed to create quotation" },
            { status: 500 }
        );
    }
}
