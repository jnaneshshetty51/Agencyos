
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session || !["ADMIN", "MANAGER"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { projectId, title, amount, dueDate } = body;

        // Validation: Check total vs Project Value?
        // For MVP, just creating.

        // Check if milestone exists on prisma client (it should if schema pushed)
        // Accessing as properties require exact casing matching model DMMF, typically lowercased first char of model name.
        const milestone = await prisma.milestone.create({
            data: {
                projectId,
                title,
                amount,
                dueDate: dueDate ? new Date(dueDate) : null,
                status: "PLANNED"
            }
        });

        return NextResponse.json(milestone);

    } catch (error) {
        return NextResponse.json({ error: "Failed to create milestone" }, { status: 500 });
    }
}
