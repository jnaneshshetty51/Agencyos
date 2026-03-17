import { prisma } from "@/lib/prisma";
import { getFinancialYear } from "./getFinancialYear";

export async function generateInvoiceNumber() {
    const fy = getFinancialYear();

    const counter = await prisma.$transaction(async (tx) => {
        // Upsert logic using findUnique + create/update to ensure atomicity within transaction
        let counterRecord = await tx.invoiceCounter.findUnique({
            where: { financialYear: fy },
        });

        if (!counterRecord) {
            counterRecord = await tx.invoiceCounter.create({
                data: {
                    financialYear: fy,
                    currentNumber: 1,
                },
            });
        } else {
            counterRecord = await tx.invoiceCounter.update({
                where: { financialYear: fy },
                data: {
                    currentNumber: { increment: 1 },
                },
            });
        }

        return counterRecord;
    });

    const padded = counter.currentNumber.toString().padStart(5, "0");
    const invoiceNumber = `BM/${fy}/${padded}`;

    return {
        invoiceNumber,
        invoiceSeq: counter.currentNumber,
        financialYear: fy,
    };
}
