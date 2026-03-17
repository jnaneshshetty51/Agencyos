import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PERMISSIONS = [
    // User Management
    "users.view", "users.create", "users.edit", "users.delete", "users.reset_password",
    // Structure
    "structure.manage",
    // Work
    "work.view", "work.create", "work.edit", "work.delete", "work.assign",
    // Updates
    "updates.view", "updates.submit",
    // Issues
    "issues.view", "issues.create", "issues.resolve",
    // Intake
    "intake.view", "intake.manage",
    // Invoices - Billing
    "invoices.view", "invoices.create", "invoices.pay", "invoices.send",
    // Settings
    "settings.view", "settings.edit",
    // Communication
    "chat.view", "chat.post", "chat.view_all"
];

const ROLES = {
    ADMIN: [
        "users.view", "users.create", "users.edit", "users.delete", "users.reset_password",
        "structure.manage",
        "work.view", "work.create", "work.edit", "work.delete", "work.assign",
        "updates.view", "updates.submit", // Admins see all updates? Maybe updates.view should imply view_all if strict
        "issues.view", "issues.create", "issues.resolve",
        "intake.view", "intake.manage",
        "invoices.view", "invoices.create", "invoices.pay", "invoices.send",
        "settings.view", "settings.edit",
        "chat.view", "chat.post", "chat.view_all"
    ],
    MANAGER: [
        "work.view", "work.create", "work.edit", "work.assign",
        "updates.view", "updates.submit",
        "issues.view", "issues.create", "issues.resolve",
        "intake.view",
        "invoices.view",
        "chat.view", "chat.post", "chat.view_all"
    ],
    MEMBER: [
        "work.view", "work.edit", // Can edit own usually, but simple boolean here
        "updates.submit",
        "issues.create",
        "chat.view", "chat.post"
    ],
    CLIENT: [
        "work.view",
        "invoices.view",
        "chat.view", "chat.post"
    ]
};

async function main() {
    console.log("🌱 Starting RBAC database seed...");

    // 1. Create Settings
    await prisma.settings.upsert({
        where: { id: "default" },
        update: {},
        create: {
            id: "default",
            organizationName: "Agency OS RBAC",
        },
    });

    // 2. Create Permissions
    console.log("... Seeding permissions");
    for (const action of PERMISSIONS) {
        await prisma.permission.upsert({
            where: { action },
            update: {},
            create: { action },
        });
    }

    // 3. Create Roles & Map Permissions
    console.log("... Seeding roles & mapping permissions");
    const roleMap: Record<string, string> = {};

    for (const [roleName, rolePerms] of Object.entries(ROLES)) {
        // Find permission IDs
        const existingPerms = await prisma.permission.findMany({
            where: { action: { in: rolePerms } },
            select: { id: true }
        });

        const role = await prisma.role.upsert({
            where: { name: roleName },
            update: {
                permissions: {
                    set: existingPerms.map(p => ({ id: p.id }))
                }
            },
            create: {
                name: roleName,
                permissions: {
                    connect: existingPerms.map(p => ({ id: p.id }))
                }
            }
        });

        roleMap[roleName] = role.id;
    }

    // 4. Seeding Users
    console.log("... Seeding users");

    const adminPassword = await bcrypt.hash("admin123", 10);
    const memberPassword = await bcrypt.hash("member123", 10);

    // ADMIN
    await prisma.user.upsert({
        where: { email: "admin@agencyos.com" },
        update: { roleId: roleMap["ADMIN"] },
        create: {
            email: "admin@agencyos.com",
            name: "Super Admin",
            password: adminPassword,
            roleId: roleMap["ADMIN"],
            employeeId: "BM-ADM-001",
            active: true,
        },
    });

    // MEMBER
    await prisma.user.upsert({
        where: { email: "member@agencyos.com" },
        update: { roleId: roleMap["MEMBER"] },
        create: {
            email: "member@agencyos.com",
            name: "Standard Member",
            password: memberPassword,
            roleId: roleMap["MEMBER"],
            employeeId: "BM-EMP-001",
            active: true,
        },
    });

    // Departments (Required for foreign keys in apps if used)
    await prisma.department.upsert({ where: { name: "Design" }, update: {}, create: { name: "Design" } });
    await prisma.department.upsert({ where: { name: "Tech" }, update: {}, create: { name: "Tech" } });
    await prisma.department.upsert({ where: { name: "Marketing" }, update: {}, create: { name: "Marketing" } });

    console.log("✅ RBAC Seed completed!");
    console.log("   Admin: admin@agencyos.com / admin123");
    console.log("   Member: member@agencyos.com / member123");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
