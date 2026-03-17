import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// GET single work item
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser();
        const { id } = await params;

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const work = await prisma.work.findUnique({
            where: { id },
            include: {
                assignee: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                project: {
                    select: {
                        id: true,
                        name: true,
                        department: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
                issues: {
                    select: {
                        id: true,
                        title: true,
                        severity: true,
                        status: true,
                    },
                },
            },
        });

        if (!work) {
            return NextResponse.json(
                { error: "Work item not found" },
                { status: 404 }
            );
        }

        // Members can only view their own work
        if (
            user.role === "MEMBER" &&
            work.assigneeId !== user.id
        ) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        return NextResponse.json(work);
    } catch (error) {
        console.error("Error fetching work item:", error);
        return NextResponse.json(
            { error: "Failed to fetch work item" },
            { status: 500 }
        );
    }
}

// PATCH update work item
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser();
        const { id } = await params;

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { title, description, assigneeId, dueDate, status, projectId } =
            body;

        // Check if work item exists and user has permission
        const existingWork = await prisma.work.findUnique({
            where: { id },
        });

        if (!existingWork) {
            return NextResponse.json(
                { error: "Work item not found" },
                { status: 404 }
            );
        }

        // Members can update their own work or admins can update any
        if (
            user.role === "MEMBER" &&
            existingWork.assigneeId !== user.id
        ) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;

        // Handle empty strings from UI selects
        if (assigneeId !== undefined) {
            updateData.assigneeId = assigneeId === "" ? null : assigneeId;
        }

        if (projectId !== undefined) {
            updateData.projectId = projectId === "" ? null : projectId;
        }

        if (dueDate !== undefined)
            updateData.dueDate = dueDate ? new Date(dueDate) : null;

        // Handle Status Change + Aging
        if (status !== undefined) {
            updateData.status = status;
            if (status !== existingWork.status) {
                updateData.statusChangedAt = new Date();
            }
        }

        // Handle Overdue Reason
        if (body.overdueReason !== undefined) {
            updateData.overdueReason = body.overdueReason;
        }

        const work = await prisma.work.update({
            where: { id },
            data: updateData,
            include: {
                assignee: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                project: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        revalidatePath("/dashboard/work");
        return NextResponse.json(work);
    } catch (error) {
        console.error("Error updating work item:", error);
        return NextResponse.json(
            { error: "Failed to update work item" },
            { status: 500 }
        );
    }
}

// DELETE work item (admin only)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser();
        const { id } = await params;

        if (!user || user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await prisma.work.delete({
            where: { id },
        });

        revalidatePath("/dashboard/work");
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting work item:", error);
        return NextResponse.json(
            { error: "Failed to delete work item" },
            { status: 500 }
        );
    }
}
