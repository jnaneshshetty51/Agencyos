import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";
import { startOfDay, endOfDay } from "date-fns";
import { headers } from "next/headers";



export async function GET() {
    try {
        const user = await getUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const today = new Date();
        const attendance = await (prisma as any).attendance.findUnique({
            where: {
                userId_date: {
                    userId: user.id as string,
                    date: startOfDay(today)
                }
            }
        });

        return NextResponse.json(attendance);
    } catch (error) {
        console.error("Error fetching attendance:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const user = await getUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json().catch(() => ({}));
        const { location } = body;
        const today = new Date();
        const date = startOfDay(today);

        const attendance = await (prisma as any).attendance.upsert({
            where: {
                userId_date: {
                    userId: user.id as string,
                    date
                }
            },
            update: {
                location: location || "Remote",
            },
            create: {
                userId: user.id as string,
                date,
                clockIn: today,
                location: location || "Remote",
                status: "PRESENT"
            }
        });

        return NextResponse.json(attendance);
    } catch (error: any) {
        console.error("POST /api/attendance - Error:", error.message);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}

export async function PATCH() {
    try {
        const user = await getUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const today = new Date();
        const date = startOfDay(today);

        const attendance = await (prisma as any).attendance.update({
            where: {
                userId_date: {
                    userId: user.id as string,
                    date
                }
            },
            data: {
                clockOut: today
            }
        });

        return NextResponse.json(attendance);
    } catch (error) {
        console.error("Error clocking out:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
