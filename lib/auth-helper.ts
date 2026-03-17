import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function getUser() {
    // 1. Check for Web Session (Cookies)
    const session = await auth();
    if (session?.user) {
        return session.user;
    }

    // 2. Check for Mobile Token (Bearer Header)
    // In this MVP, the "token" is just the User ID.
    // In production, you would verify a signed JWT here.
    const headersList = headers();
    const authHeader = (await headersList).get("authorization");

    if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        if (token) {
            // Fetch full user details to match session structure
            const { prisma } = await import("@/lib/prisma");
            const dbUser = await prisma.user.findUnique({
                where: { id: token },
                include: { role: true }
            });

            if (dbUser) {
                return {
                    id: dbUser.id,
                    email: dbUser.email,
                    name: dbUser.name,
                    role: dbUser.role.name
                };
            }
        }
    }

    return null;
}
