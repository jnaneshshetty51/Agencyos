import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// GET all users (admin only)
export async function GET() {
    try {
        const session = await auth();

        if (!session || session.user.role !== "ADMIN") { // Role checked by name from session
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                employeeId: true,
                role: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                active: true,
                createdAt: true,
                departmentId: true,
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                lastActiveAt: true,
                internalNotes: true,
                permissions: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        return NextResponse.json(
            { error: "Failed to fetch users" },
            { status: 500 }
        );
    }
}

// POST create new user (admin only)
export async function POST(request: Request) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { email, name, password, roleId, active, departmentId } = body;

        // Validate required fields
        if (!email || !name || !password || !roleId) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "User with this email already exists" },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate Employee ID
        const count = await prisma.user.count();
        const employeeId = `BM-EMP-${(count + 1).toString().padStart(3, '0')}`;

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                name,
                password: hashedPassword,
                roleId: roleId,
                employeeId,
                active: active !== undefined ? active : true,
                departmentId: departmentId || null,
            },
            select: {
                id: true,
                email: true,
                name: true,
                employeeId: true,
                role: { select: { id: true, name: true } },
                active: true,
                createdAt: true,
                departmentId: true,
            },
        });

        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        console.error("Error creating user:", error);
        return NextResponse.json(
            { error: "Failed to create user" },
            { status: 500 }
        );
    }
}
