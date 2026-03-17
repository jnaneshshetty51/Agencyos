import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const vendors = await prisma.vendor.findMany({
            orderBy: { name: "asc" },
        });

        return NextResponse.json(vendors);
    } catch (error) {
        console.error("Error fetching vendors:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const { name, contactPerson, email, phone, category } = body;

        if (!name) {
            return NextResponse.json({ error: "Name is required" }, { status: 400 });
        }

        const vendor = await prisma.vendor.create({
            data: { name, contactPerson, email, phone, category },
        });

        return NextResponse.json(vendor);
    } catch (error) {
        console.error("Error creating vendor:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
