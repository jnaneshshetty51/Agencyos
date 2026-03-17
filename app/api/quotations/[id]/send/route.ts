/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateQuotationNumber } from "@/lib/quotations/number-generator";

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const session = await auth();

        if (!session) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const quotation = await prisma.quotation.findUnique({
            where: { id },
        });

        if (!quotation) {
            return new NextResponse("Quotation not found", { status: 404 });
        }

        if (quotation.status !== "DRAFT") {
            return NextResponse.json(
                { error: "Only draft quotations can be finalized/sent" },
                { status: 400 }
            );
        }

        // Generate Quotation Number safely
        const { quotationNumber, quotationSeq, financialYear } = await generateQuotationNumber();

        // Update Quotation
        const updatedQuotation = await prisma.quotation.update({
            where: { id },
            data: {
                status: "SENT",
                quotationNumber,
                quotationSeq,
                financialYear,
            },
        });

        return NextResponse.json(updatedQuotation);
    } catch (error: any) {
        console.error("Error finalizing quotation:", id, error);
        return NextResponse.json(
            { error: "Internal Server Error", details: error.message },
            { status: 500 }
        );
    }
}
