
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function hasPermission(action: string): Promise<boolean> {
    const session = await auth();
    if (!session?.user?.id) return false;

    // Optimistic check via session role? 
    // Session currently only has role NAME. We need to check actual permissions from DB.
    // For performance, we might want to cache this or load permissions into session.
    // For MVP, enable DB lookup.

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            role: {
                include: { permissions: true }
            }
        }
    });

    if (!user || !user.role) return false;

    // Super Admin bypass? Maybe check role name 'ADMIN'
    if (user.role.name === "ADMIN") return true;

    return user.role.permissions.some(p => p.action === action);
}

export async function requirePermission(action: string) {
    const allowed = await hasPermission(action);
    if (!allowed) {
        throw new Error("Unauthorized: Missing permission " + action);
    }
}
