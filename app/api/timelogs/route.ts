import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const user = await getUser();
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get("projectId");
        const userId = searchParams.get("userId") || user.id; // Default to current user

        const where: any = {};
        if (projectId && projectId !== "ALL") where.projectId = projectId;
        if (userId && userId !== "ALL") where.userId = userId;

        const timeLogs = await prisma.timeLog.findMany({
            where,
            include: {
                project: { select: { name: true } },
                user: { select: { name: true } },
                milestone: { select: { title: true } },
            },
            orderBy: { date: "desc" },
        });

        return NextResponse.json(timeLogs);
    } catch (error) {
        console.error("Error fetching time logs:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const user = await getUser();
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const { duration, description, projectId, milestoneId, date } = body;

        if (!duration || !projectId) {
            return NextResponse.json({ error: "Duration and Project are required" }, { status: 400 });
        }

        const timeLog = await prisma.timeLog.create({
            data: {
                duration: Number(duration),
                description,
                projectId,
                milestoneId: milestoneId === "NONE" ? null : milestoneId,
                userId: user.id,
                date: date ? new Date(date) : new Date(),
            },
            include: {
                project: { select: { name: true } },
                milestone: { select: { title: true } },
            }
        });

        return NextResponse.json(timeLog);
    } catch (error) {
        console.error("Error creating time log:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
