import { Invoice } from "@prisma/client";

export type InvoiceDisplayStatus = "DRAFT" | "SENT" | "PAID" | "OVERDUE" | "CANCELLED";

/**
 * Returns the display status of an invoice, handling the derived "OVERDUE" state.
 * @param invoice The invoice object (must include status and dueDate)
 * @returns The display status string
 */
export function getInvoiceDisplayStatus(invoice: Pick<Invoice, "status" | "dueDate">): InvoiceDisplayStatus {
    if (invoice.status === "PAID") return "PAID";
    if (invoice.status === "CANCELLED") return "CANCELLED";
    if (invoice.status === "DRAFT") return "DRAFT";

    // If status is SENT, check if overdue
    if (invoice.status === "SENT") {
        // Check if due date is before today (start of today to be fair, or just strict comparison)
        // Strict comparison: if Now > DueDate
        if (new Date() > new Date(invoice.dueDate)) {
            return "OVERDUE";
        }
        return "SENT";
    }

    return "SENT"; // Fallback
}
