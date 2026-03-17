
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const projectId = params.id;

        // Fetch Project with Invoices and Milestones
        const project: any = await prisma.project.findUnique({
            where: { id: projectId },
            include: {
                invoices: true,
                milestones: { orderBy: { dueDate: 'asc' } }
            }
        });

        if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

        // Calculate Summary
        const projectValue = Number(project.projectValue) || 0;

        // Sum of all invoices (excluding cancelled)
        const invoicedAmount = project.invoices
            .filter((inv: any) => inv.status !== "CANCELLED")
            .reduce((sum: number, inv: any) => sum + Number(inv.totalAmount), 0);

        // Sum of paid invoices
        const paidAmount = project.invoices
            .filter((inv: any) => inv.status === "PAID" || inv.paymentStatus === "PAID")
            .reduce((sum: number, inv: any) => sum + Number(inv.totalAmount), 0);

        const outstandingAmount = projectValue - invoicedAmount;

        return NextResponse.json({
            projectValue,
            invoicedAmount,
            paidAmount,
            outstandingAmount,
            currency: project.currency,
            billingType: project.billingType,
            milestones: project.milestones
        });

    } catch (error) {
        console.error("Error billing summary:", error);
        return NextResponse.json({ error: "Failed to load billing" }, { status: 500 });
    }
}
