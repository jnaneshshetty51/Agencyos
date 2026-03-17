import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function logActivity(
    action: string,
    entityType: string,
    entityId: string,
    actorId: string,
    details?: Prisma.InputJsonValue
) {
    try {
        await prisma.activityLog.create({
            data: {
                action,
                entityType,
                entityId,
                actorId,
                details: details ?? Prisma.JsonNull,
            },
        });
    } catch (error) {
        console.error("Failed to log activity:", error);
        // We do not throw here to prevent breaking the main flow if logging fails
    }
}
