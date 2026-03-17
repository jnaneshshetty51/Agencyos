import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";

// GET all issues with filtering
export async function GET(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status");
        const severity = searchParams.get("severity");
        const category = searchParams.get("category");
        const projectId = searchParams.get("projectId");

        const where: any = {};

        if (status) where.status = status;
        if (severity) where.severity = severity;
        if (category) where.category = category;
        if (projectId) where.projectId = projectId;

        const issues = await prisma.issue.findMany({
            where,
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
            orderBy: [
                { severity: "desc" },
                { createdAt: "desc" },
            ],
        });

        return NextResponse.json(issues);
    } catch (error) {
        console.error("Error fetching issues:", error);
        return NextResponse.json(
            { error: "Failed to fetch issues" },
            { status: 500 }
        );
    }
}

// POST create new issue
export async function POST(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { title, description, severity, status, category, workId, projectId } = body;

        if (!title || !severity) {
            return NextResponse.json(
                { error: "Title and severity are required" },
                { status: 400 }
            );
        }

        const issue = await prisma.issue.create({
            data: {
                title,
                description,
                severity,
                status: status || "OPEN",
                category: category || null,
                reporterId: user.id,
                workId: workId || null,
                projectId: projectId || null,
            },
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

        return NextResponse.json(issue, { status: 201 });
    } catch (error) {
        console.error("Error creating issue:", error);
        return NextResponse.json(
            { error: "Failed to create issue" },
            { status: 500 }
        );
    }
}
