import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET opportunity stats for dashboard
export async function GET() {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const now = new Date();
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const where: any = {};

        // Members only see their own opportunities
        if (session.user.role === "MEMBER") {
            where.ownerId = session.user.id;
        }

        const [
            newThisWeek,
            qualified,
            converted,
            lost,
        ] = await Promise.all([
            // New this week
            prisma.opportunity.count({
                where: {
                    ...where,
                    stage: "NEW",
                    createdAt: {
                        gte: sevenDaysAgo,
                    },
                },
            }),

            // Currently qualified
            prisma.opportunity.count({
                where: {
                    ...where,
                    stage: "QUALIFIED",
                },
            }),

            // Converted total
            prisma.opportunity.count({
                where: {
                    ...where,
                    stage: "CONVERTED",
                },
            }),

            // Lost total
            prisma.opportunity.count({
                where: {
                    ...where,
                    stage: "LOST",
                },
            }),
        ]);

        return NextResponse.json({
            newThisWeek,
            qualified,
            converted,
            lost,
        });
    } catch (error) {
        console.error("Error fetching opportunity stats:", error);
        return NextResponse.json(
            { error: "Failed to fetch stats" },
            { status: 500 }
        );
    }
}
