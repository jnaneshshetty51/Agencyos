import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET single department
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

        const department = await prisma.department.findUnique({
            where: { id },
            include: {
                users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
                projects: {
                    select: {
                        id: true,
                        name: true,
                        status: true,
                    },
                },
            },
        });

        if (!department) {
            return NextResponse.json(
                { error: "Department not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(department);
    } catch (error) {
        console.error("Error fetching department:", error);
        return NextResponse.json(
            { error: "Failed to fetch department" },
            { status: 500 }
        );
    }
}

// PATCH update department (admin only)
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { name } = body;

        if (!name) {
            return NextResponse.json(
                { error: "Department name is required" },
                { status: 400 }
            );
        }

        const department = await prisma.department.update({
            where: { id },
            data: { name },
            include: {
                _count: {
                    select: {
                        users: true,
                        projects: true,
                    },
                },
            },
        });

        return NextResponse.json(department);
    } catch (error) {
        console.error("Error updating department:", error);
        return NextResponse.json(
            { error: "Failed to update department" },
            { status: 500 }
        );
    }
}

// DELETE department (admin only)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Check if department has users or projects
        const department = await prisma.department.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        users: true,
                        projects: true,
                    },
                },
            },
        });

        if (department && (department._count.users > 0 || department._count.projects > 0)) {
            return NextResponse.json(
                { error: "Cannot delete department with assigned users or projects" },
                { status: 400 }
            );
        }

        await prisma.department.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting department:", error);
        return NextResponse.json(
            { error: "Failed to delete department" },
            { status: 500 }
        );
    }
}
