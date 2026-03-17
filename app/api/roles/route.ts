import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/roles
// Fetch all roles with their permissions
export async function GET() {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") { // Checks role name
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const roles = await prisma.role.findMany({
        include: {
            permissions: true,
            _count: { select: { users: true } }
        },
        orderBy: { name: 'asc' }
    });

    return NextResponse.json(roles);
}

// PATCH /api/roles
// Update permissions for a specific role
export async function PATCH(req: Request) {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { roleId, permissionIds } = body; // permissionIds is array of strings

        if (!roleId || !Array.isArray(permissionIds)) {
            return new NextResponse("Invalid request", { status: 400 });
        }

        const updatedRole = await prisma.role.update({
            where: { id: roleId },
            data: {
                permissions: {
                    set: permissionIds.map(id => ({ id }))
                }
            },
            include: { permissions: true }
        });

        return NextResponse.json(updatedRole);
    } catch (error) {
        console.error("Error updating role permissions:", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
