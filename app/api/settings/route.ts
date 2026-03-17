import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/settings
export async function GET() {
    try {
        const session = await auth();
        if (!session || session.user.role !== "ADMIN") {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        // Fetch existing settings or create default
        let settings = await prisma.settings.findFirst();

        if (!settings) {
            settings = await prisma.settings.create({
                data: {
                    organizationName: "Agency OS",
                    defaultCurrency: "INR",
                    invoicePrefix: "BM",
                    // database defaults will handle the rest
                },
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error fetching settings:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}

// PATCH /api/settings
export async function PATCH(req: Request) {
    try {
        const session = await auth();
        if (!session || session.user.role !== "ADMIN") {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();

        // Validate body if needed, but for MVP we trust admin input mostly.
        // Ensure we update the single settings record

        // We can use upsert on a known ID if we had one, but findFirst -> update is safer given ID is UUID.
        const existing = await prisma.settings.findFirst();

        let settings;
        if (existing) {
            settings = await prisma.settings.update({
                where: { id: existing.id },
                data: body,
            });
        } else {
            // Fallback if somehow missing
            settings = await prisma.settings.create({
                data: {
                    ...body,
                    organizationName: body.organizationName || "Agency OS"
                }
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error updating settings:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
