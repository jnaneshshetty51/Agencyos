export type InvoiceCalculationResult = {
    subtotal: number;
    discountAmount: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
    igst: number;
    totalAmount: number;
};

export type InvoiceItemInput = {
    quantity: number;
    rate: number;
};

export function calculateInvoiceTotals(
    items: InvoiceItemInput[],
    discountPercent: number,
    clientState: string,
    companyState: string = "Karnataka"
): InvoiceCalculationResult {
    // 1. Calculate Subtotal
    const subtotal = items.reduce(
        (sum, item) => sum + Number(item.quantity) * Number(item.rate),
        0
    );

    // 2. Calculate Discount
    const discountAmount = (subtotal * discountPercent) / 100;
    const taxableAmount = subtotal - discountAmount;

    // 3. Calculate Taxes
    // Standard GST Rate is 18% for services
    const taxRate = 18;
    const isSameState = clientState?.toLowerCase() === companyState?.toLowerCase();

    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    if (isSameState) {
        // Intra-state: CGST (9%) + SGST (9%)
        cgst = (taxableAmount * (taxRate / 2)) / 100;
        sgst = (taxableAmount * (taxRate / 2)) / 100;
    } else {
        // Inter-state: IGST (18%)
        igst = (taxableAmount * taxRate) / 100;
    }

    // 4. Total Amount
    const totalAmount = taxableAmount + cgst + sgst + igst;

    return {
        subtotal: Number(subtotal.toFixed(2)),
        discountAmount: Number(discountAmount.toFixed(2)),
        taxableAmount: Number(taxableAmount.toFixed(2)),
        cgst: Number(cgst.toFixed(2)),
        sgst: Number(sgst.toFixed(2)),
        igst: Number(igst.toFixed(2)),
        totalAmount: Number(totalAmount.toFixed(2)),
    };
}
