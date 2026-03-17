import { prisma } from "@/lib/prisma";
import { getFinancialYear } from "@/lib/invoices/getFinancialYear";

export async function generateQuotationNumber() {
    const fy = getFinancialYear();

    const counter = await prisma.$transaction(async (tx) => {
        let counterRecord = await tx.quotationCounter.findUnique({
            where: { financialYear: fy },
        });

        if (!counterRecord) {
            counterRecord = await tx.quotationCounter.create({
                data: {
                    financialYear: fy,
                    currentNumber: 1,
                },
            });
        } else {
            counterRecord = await tx.quotationCounter.update({
                where: { financialYear: fy },
                data: {
                    currentNumber: { increment: 1 },
                },
            });
        }

        return counterRecord;
    });

    const padded = counter.currentNumber.toString().padStart(5, "0");
    const quotationNumber = `BM/QUO/${fy}/${padded}`;

    return {
        quotationNumber,
        quotationSeq: counter.currentNumber,
        financialYear: fy,
    };
}
