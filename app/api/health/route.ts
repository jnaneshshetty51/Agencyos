import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const session = await auth();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get health metrics
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const [
            totalUsers,
            activeUsers,
            updatesThisWeek,
            workCompletedThisWeek,
            openIssues,
            confidenceDistribution,
            userCompliance,
        ] = await Promise.all([
            // Total users
            prisma.user.count(),

            // Active users (with updates in last 7 days)
            prisma.user.count({
                where: {
                    dailyUpdates: {
                        some: {
                            date: {
                                gte: sevenDaysAgo,
                            },
                        },
                    },
                },
            }),

            // Updates this week
            prisma.dailyUpdate.count({
                where: {
                    date: {
                        gte: sevenDaysAgo,
                    },
                },
            }),

            // Work completed this week
            prisma.work.count({
                where: {
                    status: "DONE",
                    updatedAt: {
                        gte: sevenDaysAgo,
                    },
                },
            }),

            // Open issues count
            prisma.issue.count({
                where: {
                    status: "OPEN",
                },
            }),

            // Confidence distribution (last 7 days)
            prisma.dailyUpdate.groupBy({
                by: ["confidence"],
                where: {
                    date: {
                        gte: sevenDaysAgo,
                    },
                },
                _count: {
                    confidence: true,
                },
            }),

            // User compliance (users who submitted updates in last 7 days)
            prisma.user.findMany({
                where: {
                    active: true,
                },
                select: {
                    id: true,
                    name: true,
                    _count: {
                        select: {
                            dailyUpdates: {
                                where: {
                                    date: {
                                        gte: sevenDaysAgo,
                                    },
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    name: "asc",
                },
            }),
        ]);

        const complianceRate = totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0;

        const confidenceStats = {
            RED: 0,
            AMBER: 0,
            GREEN: 0,
        };

        confidenceDistribution.forEach((item) => {
            confidenceStats[item.confidence as keyof typeof confidenceStats] =
                item._count.confidence;
        });

        return NextResponse.json({
            metrics: {
                totalUsers,
                activeUsers,
                complianceRate: Math.round(complianceRate),
                updatesThisWeek,
                workCompletedThisWeek,
                openIssues,
            },
            confidenceStats,
            userCompliance: userCompliance.map((user) => ({
                id: user.id,
                name: user.name,
                updatesThisWeek: user._count.dailyUpdates,
                compliant: user._count.dailyUpdates >= 5, // At least 5 updates in 7 days
            })),
        });
    } catch (error) {
        console.error("Error fetching health metrics:", error);
        return NextResponse.json(
            { error: "Failed to fetch health metrics" },
            { status: 500 }
        );
    }
}
