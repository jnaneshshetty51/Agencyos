import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";
import { calculateInvoiceTotals } from "@/lib/invoices/calculations";
import { generateInvoiceNumber } from "@/lib/invoices/number-generator";

// GET all invoices
export async function GET(request: Request) {
    try {
        const user = await getUser();
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status");
        const paymentStatus = searchParams.get("paymentStatus");
        const projectId = searchParams.get("projectId");
        const clientId = searchParams.get("clientId");

        // Date Range
        const start = searchParams.get("start"); // YYYY-MM-DD
        const end = searchParams.get("end");     // YYYY-MM-DD

        const where: {
            status?: string;
            paymentStatus?: string;
            projectId?: string;
            clientName?: { contains: string; mode: "insensitive" };
            invoiceDate?: { gte: Date; lte: Date };
        } = {};
        if (status && status !== "ALL") where.status = status;
        if (paymentStatus && paymentStatus !== "ALL") where.paymentStatus = paymentStatus;
        if (projectId && projectId !== "ALL") where.projectId = projectId;
        // Client filter might involve searching name or exact match if we had an ID. 
        // For now text match on clientName
        if (clientId && clientId !== "ALL") where.clientName = { contains: clientId, mode: "insensitive" };

        if (user.role === "MEMBER") {
            // For now, simple access: Members can see projects where they are the owner
            // where.ownerId = user.id;
        }

        // Logic for invoice filtering for members could be added here if needed in future
        // For now, assuming Admin/Manager access or open access for mobile MVP

        // --- Summary Stats Calculation ---
        // We need totals based on the *current filter* context or *all invoices*? 
        // Usually, stats bar shows "Global" state or "Filtered" state.
        // Spec says "Summary Row ... Total Invoiced, Paid, Outstanding, Overdue".
        // Let's return Global stats (unfiltered) or Filtered? 
        // Typically Global is more useful for "Overview".
        // But if I filter by Project, I want to see Project stats.
        // Let's compute stats based on the `where` clause (Filtered View).

        const allInvoicesForStats = await prisma.invoice.findMany({
            where: where as any, // Calculate stats based on current view
            select: {
                status: true,
                paymentStatus: true,
                totalAmount: true,
                paidAmount: true,
                dueDate: true
            }
        });

        const stats = allInvoicesForStats.reduce((acc, inv) => {
            const amount = Number(inv.totalAmount);
            const paid = Number(inv.paidAmount);

            // Total Invoiced: SENT + PAID (Spec says SENT+PAID, we assume SENT includes partially paid)
            // Actually, "Invoiced" usually means anything generated (except maybe Draft). 
            // Spec: "Total Invoiced = Sum of all SENT + PAID". (Assuming PAID status, or paymentStatus=PAID?)
            // Let's use InvoiceStatus: SENT, PAID. 
            // Note: If paymentStatus is PAID, invoice.status is usually "PAID" too? Or "SENT"?
            // Let's stick to InvoiceStatus for categorization if possible, or PaymentStatus.
            // Simplified: If status != DRAFT, it is Invoiced.
            if (inv.status !== "DRAFT" && inv.status !== "CANCELLED") {
                acc.totalInvoiced += amount;
            }

            // Total Paid: Sum of actual paidAmount (more accurate than status)
            acc.totalPaid += paid;

            // Outstanding: SENT + OVERDUE (basically (Invoiced - Paid))
            // Or explicitly: status SENT/OVERDUE?
            // "Outstanding = SENT + OVERDUE". 
            // If I have PaymentStatus=PARTIAL, the remainder is outstanding.
            // Calculation: Total Invoiced - Total Paid = Outstanding
            // Or explicitly sum (total - paid) for non-drafts.
            if (inv.status !== "DRAFT" && inv.status !== "CANCELLED") {
                acc.outstanding += (amount - paid);
            }

            // Overdue Count
            const isOverdue = inv.paymentStatus !== "PAID" && inv.dueDate && new Date() > new Date(inv.dueDate);
            if (isOverdue && inv.status !== "DRAFT" && inv.status !== "CANCELLED") {
                acc.overdueCount += 1;
            }

            return acc;
        }, {
            totalInvoiced: 0,
            totalPaid: 0,
            outstanding: 0,
            overdueCount: 0
        });

        // Also fetch Total Expenses for the same view
        const allExpenses = await prisma.expense.findMany({
            where: where as any,
            select: { amount: true }
        });
        const totalExpenses = allExpenses.reduce((acc: number, exp: any) => acc + Number(exp.amount), 0);


        // Fetch Data for Table
        const invoices = await prisma.invoice.findMany({
            where: where as any,
            include: {
                items: true,
                project: { select: { id: true, name: true } },
                opportunity: { select: { id: true, name: true } },
                createdBy: { select: { name: true } },
            },
            orderBy: { createdAt: "desc" }, // Default sort, will refine in JS
        });

        // Custom Sorting Logic (Overdue -> Sent -> Draft -> Paid)
        // Spec: 1. Overdue, 2. Sent, 3. Draft, 4. Paid (latest first)
        const sortedInvoices = invoices.sort((a, b) => {
            const getRank = (inv: typeof invoices[0]) => {
                const isOverdue = inv.paymentStatus !== "PAID" && inv.dueDate && new Date() > new Date(inv.dueDate) && inv.status !== "DRAFT";

                if (isOverdue) return 1;
                if (inv.status === "SENT") return 2; // Sent but not overdue
                if (inv.status === "DRAFT") return 3;
                if (inv.status === "PAID" || inv.paymentStatus === "PAID") return 4;
                return 5; // Cancelled/Other
            };

            const rankA = getRank(a);
            const rankB = getRank(b);

            if (rankA !== rankB) return rankA - rankB;

            // Secondary sort by date (descending) - latest first
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

        return NextResponse.json({
            stats,
            invoices: sortedInvoices
        });
    } catch (error) {
        console.error("Error fetching invoices:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// POST create invoice
export async function POST(request: Request) {
    try {
        const user = await getUser();
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const {
            clientName = "", clientCompany = "", clientAddress = "", clientState = "", clientGSTIN = "", clientEmail = "",
            invoiceDate = new Date(), dueDate = new Date(), items = [], discountPercent = 0, projectId, opportunityId,
            description, amount, milestoneId
        } = body;

        // Simplified Logic for "Quick Create" from Project
        // If items are empty but amount/description provided, construct a single item
        let finalItems = items;
        if ((!items || items.length === 0) && amount && description) {
            finalItems = [{
                description,
                quantity: 1,
                rate: amount
            }];
        }

        // Calculate Totals
        const calculation = calculateInvoiceTotals(finalItems, discountPercent || 0, clientState);

        // Transaction: Create Invoice + Link Milestone if provided
        const invoice = await prisma.$transaction(async (tx) => {
            const newInvoice = await tx.invoice.create({
                data: {
                    invoiceNumber: null, // Generated on send
                    invoiceDate: new Date(invoiceDate),
                    dueDate: new Date(dueDate),
                    status: "DRAFT", // Always draft first

                    clientName,
                    clientCompany,
                    clientAddress,
                    clientState,
                    clientGSTIN,
                    clientEmail,

                    // Totals
                    subtotal: calculation.subtotal,
                    discountPercent: discountPercent || 0,
                    discountAmount: calculation.discountAmount,
                    taxableAmount: calculation.taxableAmount,
                    cgst: calculation.cgst,
                    sgst: calculation.sgst,
                    igst: calculation.igst,
                    totalAmount: calculation.totalAmount,

                    paymentStatus: "UNPAID",

                    projectId,
                    opportunityId,
                    createdById: user.id,

                    items: {
                        create: finalItems.map((item: { description: string; quantity: number | string; rate: number | string }, index: number) => ({
                            description: item.description,
                            quantity: Number(item.quantity),
                            rate: Number(item.rate),
                            amount: Number(item.quantity) * Number(item.rate),
                            order: index
                        }))
                    }
                }
            });

            // If milestoneId, link it and update status
            if (milestoneId) {
                // Check if milestone already invoiced?
                // The DB unique constraint on invoiceId should prevent duplicate linking, but let's be safe or let it fail.
                await tx.milestone.update({
                    where: { id: milestoneId },
                    data: {
                        invoiceId: newInvoice.id,
                        status: "INVOICED"
                    }
                });
            }

            return newInvoice;
        });

        return NextResponse.json(invoice);
    } catch (error) {
        console.error("Error creating invoice:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
