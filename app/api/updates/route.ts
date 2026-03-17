/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";

// GET all updates (with filtering)
export async function GET(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const date = searchParams.get("date");
        const userId = searchParams.get("userId");

        const where: any = {};

        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            where.date = {
                gte: startOfDay,
                lte: endOfDay,
            };
        }

        if (userId) {
            where.userId = userId;
        }

        // Members only see their own updates
        if (user.role === "MEMBER" && !userId) {
            where.userId = user.id;
        }

        const updates = await prisma.dailyUpdate.findMany({
            where,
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
            orderBy: {
                date: "desc",
            },
        });

        return NextResponse.json(updates);
    } catch (error) {
        console.error("Error fetching updates:", error);
        return NextResponse.json(
            { error: "Failed to fetch updates" },
            { status: 500 }
        );
    }
}

// POST create new update
export async function POST(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        console.log("Received update body:", body);
        const { yesterday, today, issues, confidence, date } = body;

        if (!yesterday || !today || !confidence) {
            return NextResponse.json(
                { error: "Yesterday, today, and confidence are required" },
                { status: 400 }
            );
        }

        const updateDate = date ? new Date(date) : new Date();
        updateDate.setHours(0, 0, 0, 0);

        // Check if update already exists for this user on this date
        const existing = await prisma.dailyUpdate.findUnique({
            where: {
                userId_date: {
                    userId: user.id,
                    date: updateDate,
                },
            },
        });

        if (existing) {
            return NextResponse.json(
                { error: "Update already exists for this date" },
                { status: 400 }
            );
        }

        const update = await prisma.dailyUpdate.create({
            data: {
                yesterday,
                today,
                issues: issues || null,
                confidence,
                date: updateDate,
                userId: user.id,
                tasks: body.taskIds && body.taskIds.length > 0 ? {
                    connect: body.taskIds.map((id: string) => ({ id })),
                } : undefined,
            },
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

        return NextResponse.json(update, { status: 201 });
    } catch (error) {
        console.error("Error creating update:", error);
        return NextResponse.json(
            { error: "Failed to create update" },
            { status: 500 }
        );
    }
}
