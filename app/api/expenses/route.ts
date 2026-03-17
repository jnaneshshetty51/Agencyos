import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get("projectId");
        const category = searchParams.get("category");

        const where: any = {};
        if (projectId && projectId !== "ALL") where.projectId = projectId;
        if (category && category !== "ALL") where.category = category;

        const expenses = await prisma.expense.findMany({
            where,
            include: {
                project: { select: { name: true } },
                vendor: { select: { name: true } },
                createdBy: { select: { name: true } },
            },
            orderBy: { date: "desc" },
        });

        return NextResponse.json(expenses);
    } catch (error) {
        console.error("Error fetching expenses:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const { amount, currency, date, description, category, status, vendorId, projectId } = body;

        if (!amount || !description) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const expense = await prisma.expense.create({
            data: {
                amount,
                currency: currency || "INR",
                date: date ? new Date(date) : new Date(),
                description,
                category: category || "OTHER",
                status: status || "PENDING",
                vendorId,
                projectId,
                createdById: session.user.id,
            },
            include: {
                project: { select: { name: true } },
                vendor: { select: { name: true } },
            }
        });

        return NextResponse.json(expense);
    } catch (error) {
        console.error("Error creating expense:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
