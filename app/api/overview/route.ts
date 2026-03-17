import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const isAdmin = session.user.role === "ADMIN";
        const userId = session.user.id;

        // Get counts
        const [
            totalUsers,
            totalProjects,
            totalWork,
            openIssues,
            recentUpdates,
            myWork,
            criticalIssues,
        ] = await Promise.all([
            // Total users (admin only)
            isAdmin ? prisma.user.count({ where: { active: true } }) : 0,

            // Total projects
            prisma.project.count({ where: { status: "ACTIVE" } }),

            // Total work items (or my work for members)
            prisma.work.count({
                where: isAdmin ? {} : { assigneeId: userId },
            }),

            // Open issues
            prisma.issue.count({
                where: { status: "OPEN" },
            }),

            // Recent updates (last 7 days)
            prisma.dailyUpdate.findMany({
                where: {
                    date: {
                        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                    },
                    ...(isAdmin ? {} : { userId }),
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
                orderBy: {
                    date: "desc",
                },
                take: 5,
            }),

            // My active work
            prisma.work.findMany({
                where: {
                    assigneeId: userId,
                    status: {
                        in: ["TODO", "IN_PROGRESS", "REVIEW"],
                    },
                },
                include: {
                    project: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
                orderBy: {
                    dueDate: "asc",
                },
                take: 5,
            }),

            // Critical/high severity open issues
            prisma.issue.findMany({
                where: {
                    status: "OPEN",
                    severity: "HIGH",
                },
                include: {
                    reporter: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    project: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
                take: 5,
            }),
        ]);

        return NextResponse.json({
            metrics: {
                totalUsers: isAdmin ? totalUsers : null,
                totalProjects,
                totalWork,
                openIssues,
            },
            recentUpdates,
            myWork,
            criticalIssues,
        });
    } catch (error) {
        console.error("Error fetching overview:", error);
        return NextResponse.json(
            { error: "Failed to fetch overview" },
            { status: 500 }
        );
    }
}
