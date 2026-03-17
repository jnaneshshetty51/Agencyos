import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/permissions
// Fetch all available system permissions
export async function GET() {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const permissions = await prisma.permission.findMany({
        orderBy: { action: 'asc' }
    });

    return NextResponse.json(permissions);
}
