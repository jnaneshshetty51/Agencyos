import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const TEMPLATES = {
    WEBSITE: [
        { title: "Design Homepage", description: "Create high-fidelity mockup for homepage" },
        { title: "Setup Dev Environment", description: "Repo, Next.js setup, Tailwind" },
        { title: "Implement Header/Footer", description: "Responsive navigation" },
        { title: "Content Integration", description: "Add client text and images" },
        { title: "SEO Optimization", description: "Meta tags, sitemap, robotics.txt" },
        { title: "Testing & Launch", description: "Cross-browser testing and deployment" }
    ],
    APP: [
        { title: "Database Schema Design", description: "Plan Prisma models" },
        { title: "API Development", description: "Core endpoints setup" },
        { title: "Auth Implementation", description: "NextAuth/Clerk integration" },
        { title: "Frontend Shell", description: "Layouts and core routing" },
        { title: "Feature: Core Logic", description: "Main business logic implementation" },
        { title: "QA Testing", description: "Unit and E2E tests" }
    ],
    BRANDING: [
        { title: "Moodboard", description: "Visual direction and inspiration" },
        { title: "Logo Concepts", description: "3 initial concepts" },
        { title: "Typography & Color Palette", description: "Define brand guidelines" },
        { title: "Brand Assets", description: "Social media kit, business cards" },
        { title: "Brand Guidelines Book", description: "Final PDF delivery" }
    ]
};

export async function POST(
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
        const { templateType } = body;

        const templateTasks = TEMPLATES[templateType as keyof typeof TEMPLATES];

        if (!templateTasks) {
            return NextResponse.json({ error: "Invalid template type" }, { status: 400 });
        }

        const tasks = await prisma.$transaction(
            templateTasks.map(task =>
                prisma.work.create({
                    data: {
                        projectId: id,
                        title: task.title,
                        description: task.description,
                        status: "TODO",
                        assigneeId: session.user.id // Assign to creator initially
                    }
                })
            )
        );

        return NextResponse.json({ count: tasks.length, tasks }, { status: 201 });

    } catch (error) {
        console.error("Error applying template:", error);
        return NextResponse.json({ error: "Failed to apply template" }, { status: 500 });
    }
}
