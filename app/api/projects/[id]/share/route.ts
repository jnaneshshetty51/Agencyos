import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = params;
        const shareToken = crypto.randomUUID();

        const project = await prisma.project.update({
            where: { id },
            data: { shareToken },
            select: { shareToken: true }
        });

        return NextResponse.json(project);
    } catch (error) {
        console.error("Error generating share token:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = params;

        await prisma.project.update({
            where: { id },
            data: { shareToken: null }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error revoking share token:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
