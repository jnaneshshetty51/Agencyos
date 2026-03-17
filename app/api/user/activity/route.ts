import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const user = await getUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const activities = await prisma.activityLog.findMany({
            where: {
                // Optionally filter by project or global visibility
                // For now, show all recent system activity or activity related to user
            },
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                actor: {
                    select: { name: true }
                }
            }
        });

        return NextResponse.json(activities);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch activity" }, { status: 500 });
    }
}
export async function POST() {
    try {
        const user = await getUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Lightweight update
        await prisma.user.update({
            where: { id: user.id },
            data: { lastActiveAt: new Date() }
        });

        return NextResponse.json({ success: true });
    } catch {
        // Fail silently avoids affecting user experience
        return NextResponse.json({ success: false }, { status: 500 });
    }
}
