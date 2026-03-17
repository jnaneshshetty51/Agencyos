import { prisma } from '../lib/prisma';

async function verify() {
    try {
        console.log("--- Starting Opportunity-Invoice Integration Verification ---");

        // 1. Create a dummy Opportunity
        const opp = await prisma.opportunity.create({
            data: {
                name: "Verification Client",
                email: "verify@test.com",
                serviceInterest: "CONSULTING",
                stage: "APPROVED",
                ownerId: "10d96f0a-1410-4d52-ad94-988c08ab377b" // Existing user
            }
        });
        console.log("Created Opportunity:", opp.id);

        // 2. Simulate Invoice Creation with opportunityId
        const invoice = await prisma.invoice.create({
            data: {
                invoiceDate: new Date(),
                dueDate: new Date(),
                status: "DRAFT",
                clientName: "Verification Client",
                clientAddress: "123 Test St",
                clientState: "Karnataka",
                opportunityId: opp.id,
                createdById: "10d96f0a-1410-4d52-ad94-988c08ab377b",
                totalAmount: 1000
            }
        });
        console.log("Created linked Invoice:", invoice.id);

        // 3. Verify association in GET-like query
        const fetchedInvoice = await prisma.invoice.findUnique({
            where: { id: invoice.id },
            include: { opportunity: true }
        });

        if (fetchedInvoice?.opportunity?.id === opp.id) {
            console.log("SUCCESS: Invoice correctly linked to Opportunity.");
        } else {
            console.error("FAILURE: Invoice link missing or incorrect.");
        }

        // Cleanup
        await prisma.invoice.delete({ where: { id: invoice.id } });
        await prisma.opportunity.delete({ where: { id: opp.id } });
        console.log("Cleanup complete.");

    } catch (error) {
        console.error("Verification error:", error);
    }
}

verify();
