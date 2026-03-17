import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";

// GET all opportunities with filtering
export async function GET(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const stage = searchParams.get("stage");
        const serviceInterest = searchParams.get("service");
        const ownerId = searchParams.get("owner");

        const where: any = {};

        if (stage) where.stage = stage;
        if (serviceInterest) where.serviceInterest = serviceInterest;
        if (ownerId) where.ownerId = ownerId;

        // Members only see their own opportunities
        if (user.role === "MEMBER") {
            where.ownerId = user.id;
        }

        const opportunities = await prisma.opportunity.findMany({
            where,
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                updatedAt: "desc",
            },
        });

        return NextResponse.json(opportunities);
    } catch (error) {
        console.error("Error fetching opportunities:", error);
        return NextResponse.json(
            { error: "Failed to fetch opportunities" },
            { status: 500 }
        );
    }
}

// POST create new opportunity (Intake Lite)
export async function POST(request: Request) {
    try {
        const user = await getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { name, email, phone, source, serviceInterest, ownerId, company, address, state, gstin } = body;

        if (!name || !email || !serviceInterest) {
            return NextResponse.json(
                { error: "Name, email, and service interest are required" },
                { status: 400 }
            );
        }

        // Use current user as owner if not specified (or if member)
        const finalOwnerId =
            user.role === "ADMIN" && ownerId
                ? ownerId
                : user.id;

        const opportunity = await prisma.opportunity.create({
            data: {
                name,
                email,
                phone: phone || null,
                source: source || null,
                serviceInterest,
                stage: "NEW",
                ownerId: finalOwnerId,
                company,
                address,
                state: state || "Karnataka",
                gstin,
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return NextResponse.json(opportunity, { status: 201 });
    } catch (error: any) {
        console.error("Error creating opportunity:", error);
        return NextResponse.json(
            { error: "Failed to create opportunity", details: error.message },
            { status: 500 }
        );
    }
}
