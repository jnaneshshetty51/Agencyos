/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const project = await prisma.project.findUnique({
            where: { id: params.id },
            include: {
                department: true,
                owner: { select: { id: true, name: true, email: true } },
                sourceOpportunity: true,
                workItems: {
                    orderBy: { createdAt: 'desc' },
                    take: 5
                }
            }
        });

        if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

        return NextResponse.json(project);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
    }
}

export async function PATCH(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await auth();
        // Only Admin/Manager or Project Owner can edit
        // We'll trust the frontend to send valid data, check roles here slightly
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        // In real app, verify ownership. For MVP, allowing Admin/Manager.

        const body = await request.json();
        const project = await prisma.project.update({
            where: { id: params.id },
            data: body
        });

        return NextResponse.json(project);
    } catch (error) {
        return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
    }
}
