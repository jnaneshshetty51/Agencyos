import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";

// GET messages by context
export async function GET(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const contextType = searchParams.get("contextType") || "COMPANY";
        const contextId = searchParams.get("contextId");

        const where: any = {
            contextType,
        };

        if (contextId) {
            where.contextId = contextId;
        }

        const messages = await prisma.message.findMany({
            where,
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: "asc",
            },
            take: 100, // Limit to last 100 messages
        });

        return NextResponse.json(messages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        return NextResponse.json(
            { error: "Failed to fetch messages" },
            { status: 500 }
        );
    }
}

// POST create new message
export async function POST(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { content, contextType, contextId } = body;

        if (!content || !contextType) {
            return NextResponse.json(
                { error: "Content and context type are required" },
                { status: 400 }
            );
        }

        const message = await prisma.message.create({
            data: {
                content,
                contextType,
                contextId: contextId || null,
                senderId: user.id,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return NextResponse.json(message, { status: 201 });
    } catch (error) {
        console.error("Error creating message:", error);
        return NextResponse.json(
            { error: "Failed to create message" },
            { status: 500 }
        );
    }
}
