import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET: List Scope Changes
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const scopeChanges = await prisma.scopeChange.findMany({
            where: { projectId: id },
            orderBy: { changeDate: "desc" },
            include: {
                createdBy: {
                    select: { name: true, email: true }
                }
            }
        });

        return NextResponse.json(scopeChanges);

    } catch (error) {
        console.error("Error fetching scope changes:", error);
        return NextResponse.json({ error: "Failed to fetch scope changes" }, { status: 500 });
    }
}

// POST: Add Scope Change
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { description, impact, date } = body;

        if (!description) {
            return NextResponse.json({ error: "Description is required" }, { status: 400 });
        }

        const scopeChange = await prisma.scopeChange.create({
            data: {
                projectId: id,
                description,
                impact,
                changeDate: date ? new Date(date) : new Date(),
                createdById: session.user.id
            },
            include: {
                createdBy: {
                    select: { name: true }
                }
            }
        });

        return NextResponse.json(scopeChange, { status: 201 });

    } catch (error) {
        console.error("Error logging scope change:", error);
        return NextResponse.json({ error: "Failed to log scope change" }, { status: 500 });
    }
}
