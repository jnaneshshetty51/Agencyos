/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET single update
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

        const update = await prisma.dailyUpdate.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                tasks: {
                    select: {
                        id: true,
                        title: true,
                        status: true,
                        project: {
                            select: {
                                name: true
                            }
                        }
                    }
                },
            },
        });

        if (!update) {
            return NextResponse.json(
                { error: "Update not found" },
                { status: 404 }
            );
        }

        // Members can only view their own updates
        if (
            session.user.role === "MEMBER" &&
            update.userId !== session.user.id
        ) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        return NextResponse.json(update);
    } catch (error) {
        console.error("Error fetching update:", error);
        return NextResponse.json(
            { error: "Failed to fetch update" },
            { status: 500 }
        );
    }
}

// PATCH update (only on same day)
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

        const body = await request.json();
        const { yesterday, today, issues, confidence, taskIds } = body;

        const existingUpdate = await prisma.dailyUpdate.findUnique({
            where: { id },
        });

        if (!existingUpdate) {
            return NextResponse.json(
                { error: "Update not found" },
                { status: 404 }
            );
        }

        // Only owner can update
        if (existingUpdate.userId !== session.user.id) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Can only update on the same day
        const today_date = new Date();
        today_date.setHours(0, 0, 0, 0);
        const updateDate = new Date(existingUpdate.date);
        updateDate.setHours(0, 0, 0, 0);

        if (updateDate.getTime() !== today_date.getTime()) {
            return NextResponse.json(
                { error: "Can only edit today's update" },
                { status: 400 }
            );
        }

        const updateData: any = {};
        if (yesterday !== undefined) updateData.yesterday = yesterday;
        if (today !== undefined) updateData.today = today;
        if (issues !== undefined) updateData.issues = issues;
        if (confidence !== undefined) updateData.confidence = confidence;
        if (taskIds !== undefined) {
            updateData.tasks = {
                set: taskIds.map((id: string) => ({ id })),
            };
        }

        const update = await prisma.dailyUpdate.update({
            where: { id },
            data: updateData,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                tasks: {
                    select: {
                        id: true,
                        title: true,
                        status: true,
                        project: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            },
        });

        return NextResponse.json(update);
    } catch (error) {
        console.error("Error updating update:", error);
        return NextResponse.json(
            { error: "Failed to update" },
            { status: 500 }
        );
    }
}

// DELETE update (admin only or same day owner)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const existingUpdate = await prisma.dailyUpdate.findUnique({
            where: { id },
        });

        if (!existingUpdate) {
            return NextResponse.json(
                { error: "Update not found" },
                { status: 404 }
            );
        }

        // Admin can delete any, users can delete only today's
        if (session.user.role !== "ADMIN") {
            if (existingUpdate.userId !== session.user.id) {
                return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }

            const today_date = new Date();
            today_date.setHours(0, 0, 0, 0);
            const updateDate = new Date(existingUpdate.date);
            updateDate.setHours(0, 0, 0, 0);

            if (updateDate.getTime() !== today_date.getTime()) {
                return NextResponse.json(
                    { error: "Can only delete today's update" },
                    { status: 400 }
                );
            }
        }

        await prisma.dailyUpdate.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting update:", error);
        return NextResponse.json(
            { error: "Failed to delete update" },
            { status: 500 }
        );
    }
}
