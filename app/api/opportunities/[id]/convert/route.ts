import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST convert opportunity to project
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const session = await auth();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const opportunity = await prisma.opportunity.findUnique({
            where: { id },
            include: {
                owner: true,
            },
        });

        if (!opportunity) {
            return NextResponse.json(
                { error: "Opportunity not found" },
                { status: 404 }
            );
        }

        // Must be in APPROVED stage to convert
        if (opportunity.stage !== "APPROVED") {
            return NextResponse.json(
                { error: "Only APPROVED opportunities can be converted" },
                { status: 400 }
            );
        }

        // Already converted
        if (opportunity.convertedProjectId) {
            return NextResponse.json(
                { error: "Opportunity already converted" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const { departmentId } = body;

        if (!departmentId) {
            return NextResponse.json(
                { error: "Department ID required for conversion" },
                { status: 400 }
            );
        }

        // Create project from opportunity
        const project = await prisma.project.create({
            data: {
                name: (opportunity as any).name,
                status: "ACTIVE",
                departmentId,
                company: (opportunity as any).company,
                address: (opportunity as any).address,
                state: (opportunity as any).state,
                gstin: (opportunity as any).gstin,
            } as any,
        });

        // Update opportunity to CONVERTED and link project
        await prisma.opportunity.update({
            where: { id },
            data: {
                stage: "CONVERTED",
                convertedProjectId: project.id,
            },
        });

        return NextResponse.json({
            success: true,
            project,
            message: "Opportunity converted to project successfully",
        });
    } catch (error: any) {
        console.error("Error converting opportunity:", id, error);
        return NextResponse.json(
            { error: "Failed to convert opportunity", details: error.message },
            { status: 500 }
        );
    }
}
