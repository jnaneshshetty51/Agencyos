import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// GET all work items with optional filtering
export async function GET(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const assignedToMe = searchParams.get("assignedToMe") === "true";
        const status = searchParams.get("status");

        const where: any = {};

        // Filter by current user if requested
        if (assignedToMe) {
            where.assigneeId = user.id;
        }

        // Filter by status if provided
        if (status) {
            where.status = status;
        }

        // Members only see work assigned to them unless they're viewing all
        if (user.role === "MEMBER" && !assignedToMe) {
            where.assigneeId = user.id;
        }

        const workItems = await prisma.work.findMany({
            where,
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
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(workItems);
    } catch (error) {
        console.error("Error fetching work items:", error);
        return NextResponse.json(
            { error: "Failed to fetch work items" },
            { status: 500 }
        );
    }
}

// POST create new work item
export async function POST(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { title, description, assigneeId, dueDate, status, projectId, overdueReason } =
            body;

        console.log("Creating work item:", { title, assigneeId, projectId });

        if (!title) {
            return NextResponse.json(
                { error: "Title is required" },
                { status: 400 }
            );
        }

        const work = await prisma.work.create({
            data: {
                title,
                description,
                assigneeId: assigneeId || user.id, // Default to creator if unassigned
                dueDate: dueDate ? new Date(dueDate) : null,
                status: status || "TODO",
                projectId: projectId || null,
                overdueReason: overdueReason || null,
            },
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
        return NextResponse.json(work, { status: 201 });
    } catch (error) {
        console.error("Error creating work item:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Failed to create work item" },
            { status: 500 }
        );
    }
}
