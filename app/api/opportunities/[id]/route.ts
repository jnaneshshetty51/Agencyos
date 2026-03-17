import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET single opportunity
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const opportunity = await prisma.opportunity.findUnique({
            where: { id },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                convertedProject: {
                    select: {
                        id: true,
                        name: true,
                        status: true,
                    },
                },
            },
        });

        if (!opportunity) {
            return NextResponse.json(
                { error: "Opportunity not found" },
                { status: 404 }
            );
        }

        // Members can only view their own opportunities
        if (
            session.user.role === "MEMBER" &&
            opportunity.ownerId !== session.user.id
        ) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        return NextResponse.json(opportunity);
    } catch (error) {
        console.error("Error fetching opportunity:", error);
        return NextResponse.json(
            { error: "Failed to fetch opportunity" },
            { status: 500 }
        );
    }
}

// PATCH update opportunity
export async function PATCH(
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
        const {
            name,
            email,
            phone,
            source,
            serviceInterest,
            stage,
            businessContext,
            requirements,
            budgetRange,
            budgetExact,
            timeline,
            ownerId,
            internalNotes,
            scopeConfidence,
            priority,
            lostReason,
            health,
            clientExpectedDate,
            internalTargetDate,
            qualificationDetails,
            company,
            address,
            state,
            gstin
        } = body;

        const existingOpportunity = await prisma.opportunity.findUnique({
            where: { id },
        });

        if (!existingOpportunity) {
            return NextResponse.json(
                { error: "Opportunity not found" },
                { status: 404 }
            );
        }

        // Prevent editing if converted
        if (existingOpportunity.stage === "CONVERTED") {
            return NextResponse.json(
                { error: "Cannot edit converted opportunity" },
                { status: 400 }
            );
        }

        // Members can only update their own opportunities
        if (
            session.user.role === "MEMBER" &&
            existingOpportunity.ownerId !== session.user.id
        ) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Stage-based validation
        if (stage === "QUALIFIED") {
            if (!businessContext || !budgetRange || !timeline) {
                return NextResponse.json(
                    {
                        error:
                            "Business context, budget range, and timeline required for QUALIFIED stage",
                    },
                    { status: 400 }
                );
            }
        }

        if (stage === "APPROVED") {
            if (!scopeConfidence || !priority) {
                return NextResponse.json(
                    {
                        error:
                            "Scope confidence and priority required for APPROVED stage",
                    },
                    { status: 400 }
                );
            }
        }

        if (stage === "LOST" && !lostReason) {
            return NextResponse.json(
                { error: "Lost reason required for LOST stage" },
                { status: 400 }
            );
        }

        const updateData: any = {};
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;
        if (phone !== undefined) updateData.phone = phone;
        if (source !== undefined) updateData.source = source;
        if (serviceInterest !== undefined)
            updateData.serviceInterest = serviceInterest;
        if (stage !== undefined) updateData.stage = stage;
        if (businessContext !== undefined)
            updateData.businessContext = businessContext;
        if (requirements !== undefined) updateData.requirements = requirements;
        if (budgetRange !== undefined) updateData.budgetRange = budgetRange;
        if (budgetExact !== undefined) updateData.budgetExact = budgetExact;
        if (timeline !== undefined) updateData.timeline = timeline;
        if (internalNotes !== undefined) updateData.internalNotes = internalNotes;
        if (scopeConfidence !== undefined)
            updateData.scopeConfidence = scopeConfidence;
        if (priority !== undefined) updateData.priority = priority;
        if (lostReason !== undefined) updateData.lostReason = lostReason;
        if (health !== undefined) updateData.health = health;
        if (clientExpectedDate !== undefined) updateData.clientExpectedDate = clientExpectedDate ? new Date(clientExpectedDate) : null;
        if (internalTargetDate !== undefined) updateData.internalTargetDate = internalTargetDate ? new Date(internalTargetDate) : null;
        if (qualificationDetails !== undefined) updateData.qualificationDetails = qualificationDetails;
        if (company !== undefined) updateData.company = company;
        if (address !== undefined) updateData.address = address;
        if (state !== undefined) updateData.state = state;
        if (gstin !== undefined) updateData.gstin = gstin;

        // Only admin can change owner
        if (session.user.role === "ADMIN" && ownerId !== undefined) {
            updateData.ownerId = ownerId;
        }

        const opportunity = await prisma.opportunity.update({
            where: { id },
            data: updateData,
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

        return NextResponse.json(opportunity);
    } catch (error) {
        console.error("Error updating opportunity:", error);
        return NextResponse.json(
            { error: "Failed to update opportunity" },
            { status: 500 }
        );
    }
}

// DELETE opportunity (admin only, prevent if >= QUALIFIED)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const existingOpportunity = await prisma.opportunity.findUnique({
            where: { id },
        });

        if (!existingOpportunity) {
            return NextResponse.json(
                { error: "Opportunity not found" },
                { status: 404 }
            );
        }

        // Prevent deletion of qualified or later stages
        const protectedStages = ["QUALIFIED", "APPROVED", "CONVERTED"];
        if (protectedStages.includes(existingOpportunity.stage)) {
            return NextResponse.json(
                {
                    error: `Cannot delete opportunity in ${existingOpportunity.stage} stage`,
                },
                { status: 400 }
            );
        }

        await prisma.opportunity.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting opportunity:", error);
        return NextResponse.json(
            { error: "Failed to delete opportunity" },
            { status: 500 }
        );
    }
}
