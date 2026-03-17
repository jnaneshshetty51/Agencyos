import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("🔍 Verifying Database Setup...");

    // 1. Check Roles
    const roles = await prisma.role.findMany({ include: { _count: { select: { permissions: true } } } });
    console.log(`\n✅ Found ${roles.length} roles:`);
    roles.forEach(r => console.log(`   - ${r.name} (${r._count.permissions} permissions)`));

    const standardRoles = ["ADMIN", "MEMBER", "CLIENT", "MANAGER"];
    const missingRoles = standardRoles.filter(sr => !roles.some(r => r.name === sr));

    if (missingRoles.length > 0) {
        console.error(`\n❌ Missing standard roles: ${missingRoles.join(", ")}`);
    }

    // 2. Check Admin User
    const admin = await prisma.user.findUnique({
        where: { email: "admin@agencyos.com" },
        include: { role: true }
    });

    if (admin) {
        console.log(`\n✅ Admin user found: ${admin.email}`);
        console.log(`   - Role: ${admin.role.name}`);
        console.log(`   - EmployeeID: ${admin.employeeId}`);
    } else {
        console.error("\n❌ Admin user NOT found!");
    }

    // 3. Billing Settings
    const settings = await prisma.settings.findUnique({ where: { id: "default" } });
    if (settings) {
        console.log(`\n✅ Settings found for: ${settings.organizationName}`);
    } else {
        console.error("\n❌ Settings not initialized.");
    }
}

main()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
