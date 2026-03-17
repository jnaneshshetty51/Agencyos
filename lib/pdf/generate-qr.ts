import QRCode from "qrcode";

export async function generateUpiQR(params: {
    upiId: string;
    payeeName: string;
    amount: number;
    invoiceNumber: string; // "Invoice BM-XXXX"
}) {
    // UPI String format:
    // upi://pay?pa=<upi_id>&pn=<payee_name>&am=<amount>&cu=INR&tn=<transaction_note>

    const upiString = `upi://pay?pa=${params.upiId}&pn=${encodeURIComponent(
        params.payeeName
    )}&am=${params.amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(
        params.invoiceNumber
    )}`;

    return await QRCode.toDataURL(upiString, {
        width: 300,
        margin: 1,
        color: {
            dark: "#000000",
            light: "#FFFFFF"
        }
    });
}
