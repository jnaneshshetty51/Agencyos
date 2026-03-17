import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { id } = params;
        const body = await request.json();

        const timeLog = await prisma.timeLog.update({
            where: { id },
            data: {
                ...body,
                date: body.date ? new Date(body.date) : undefined,
                duration: body.duration ? Number(body.duration) : undefined,
            },
        });

        return NextResponse.json(timeLog);
    } catch (error) {
        console.error("Error updating time log:", error);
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
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { id } = params;
        await prisma.timeLog.delete({ where: { id } });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting time log:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
