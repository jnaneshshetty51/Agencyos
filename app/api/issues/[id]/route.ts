import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET single issue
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

        const issue = await prisma.issue.findUnique({
            where: { id },
            include: {
                reporter: true,
                work: true,
                project: true,
            },
        });

        if (!issue) {
            return NextResponse.json(
                { error: "Issue not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(issue);
    } catch (error) {
        console.error("Error fetching issue:", error);
        return NextResponse.json(
            { error: "Failed to fetch issue" },
            { status: 500 }
        );
    }
}

// PATCH update issue
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        let body;
        try {
            body = await request.json();
        } catch (e) {
            return NextResponse.json({ error: "Invalid Request Body" }, { status: 400 });
        }
        const { title, description, severity, status, category, workId, projectId } = body;

        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (severity !== undefined) updateData.severity = severity;
        if (status !== undefined) updateData.status = status;
        if (category !== undefined) updateData.category = category;
        if (workId !== undefined) updateData.workId = workId;
        if (projectId !== undefined) updateData.projectId = projectId;

        const issue = await prisma.issue.update({
            where: { id },
            data: updateData,
            include: {
                reporter: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                work: {
                    select: {
                        id: true,
                        title: true,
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

        return NextResponse.json(issue);
    } catch (error) {
        console.error("Error updating issue:", error);
        return NextResponse.json(
            { error: "Failed to update issue" },
            { status: 500 }
        );
    }
}

// DELETE issue (admin only)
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

        await prisma.issue.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting issue:", error);
        return NextResponse.json(
            { error: "Failed to delete issue" },
            { status: 500 }
        );
    }
}
