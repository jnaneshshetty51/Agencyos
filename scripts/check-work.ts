import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const latestWork = await prisma.work.findMany({
    orderBy: { createdAt: 'desc' },
    take: 3,
    select: { id: true, title: true, createdAt: true, assigneeId: true }
  });
  console.log('Latest 3 work items:', latestWork);
}
main();
