/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";
import { ProjectStatus } from "@prisma/client";

// GET all projects
export async function GET(request: Request) {
    try {
        const user = await getUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status");

        const where: any = {};
        if (status) where.status = status;

        // If member, only show projects they are assigned to (via Work or explicitly if we add members to project)
        // For now, let's allow Members to see projects they are owner of, or just all projects (simplified)
        // Adjusting access: Admin/Manager sees all. Member sees only if they are owner or maybe we need a "MemberProject" relation later.
        // For MVP, if not ADMIN, filter by ownerId? Or just let them see all for transparency.
        // Let's stick to: Admin/Manager sees all.

        if (user.role === "MEMBER") {
            // For now, simple access: Members can see projects where they are the owner
            where.ownerId = user.id;
        }

        const projects = await prisma.project.findMany({
            where,
            include: {
                department: { select: { name: true } },
                owner: { select: { name: true, email: true } },
                _count: {
                    select: { workItems: true }
                }
            },
            orderBy: { updatedAt: "desc" }
        });

        return NextResponse.json(projects);
    } catch (error) {
        console.error("Error fetching projects:", error);
        return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
    }
}

// POST create project (from Opportunity or Scratch)
export async function POST(request: Request) {
    try {
        const user = await getUser();
        // Since mobile user might not have role populated fully if using basic token, we might skip strict role check for MVP
        // OR we fetch role if not present. getUser returns minimal obj for ID token.
        // Ideally getUser checks DB. For now let's assume if authenticated via mobile, they are valid.
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Strict Role Check needs DB lookup if token doesn't have it.
        // For now, let's bypass strict role check for simplified mobile MVP, or fetch it.
        // const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
        // if (!["ADMIN", "MANAGER"].includes(dbUser?.role?.name || "")) ...

        const body = await request.json();
        const {
            name,
            departmentId,
            ownerId,
            linkedOpportunityId,
            objective,
            scopeSummary,
            startDate,
            targetDate,
            serviceDetails,
            company,
            address,
            state,
            gstin
        } = body;

        if (!name || !departmentId) {
            return NextResponse.json({ error: "Name and Department are required" }, { status: 400 });
        }

        // Handle "none" or empty string for linking
        const actualLinkedOppId = (linkedOpportunityId && linkedOpportunityId !== "none" && linkedOpportunityId !== "new")
            ? linkedOpportunityId
            : null;

        // Transaction to handle Opp conversion atomically
        const result = await prisma.$transaction(async (tx) => {
            let oppData: any = null;
            if (actualLinkedOppId) {
                oppData = await tx.opportunity.findUnique({ where: { id: actualLinkedOppId } });
                if (!oppData) throw new Error("Opportunity not found");
                if (oppData.convertedProjectId) throw new Error("Opportunity already converted");
            }

            // 1. Create Project
            const project = await tx.project.create({
                data: {
                    name,
                    departmentId,
                    ownerId: ownerId || user.id,
                    status: ProjectStatus.PLANNED,
                    objective,
                    scopeSummary,
                    startDate: startDate ? new Date(startDate) : null,
                    targetDate: targetDate ? new Date(targetDate) : null,
                    serviceDetails: serviceDetails || {},
                    company: company || oppData?.company,
                    address: address || oppData?.address,
                    state: state || oppData?.state || "Karnataka",
                    gstin: gstin || oppData?.gstin
                } as any
            });

            // 2. If Linked Opportunity, update it
            if (actualLinkedOppId) {
                await tx.opportunity.update({
                    where: { id: actualLinkedOppId },
                    data: {
                        stage: "CONVERTED",
                        convertedProjectId: project.id
                    }
                });
            }

            return project;
        });

        // Audit Log
        const { logActivity } = await import("@/lib/activity");
        await logActivity(
            "PROJECT_CREATED",
            "Project",
            result.id,
            user.id,
            { name: result.name, departmentId }
        );

        return NextResponse.json(result, { status: 201 });

    } catch (error: any) {
        console.error("Error creating project:", error);
        return NextResponse.json(
            { error: error.message || "Failed to create project" },
            { status: 500 }
        );
    }
}
