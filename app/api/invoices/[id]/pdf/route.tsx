/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { renderToStream } from "@react-pdf/renderer";
import React from "react";
import { Document, Page, Text, View, StyleSheet, Font, Image } from "@react-pdf/renderer";
import { generateUpiQR } from "@/lib/pdf/generate-qr";
import { numberToWords, calculateRounding } from "@/lib/utils/invoice-utils";

// Register fonts
Font.register({
    family: "Inter",
    fonts: [
        { src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.ttf" }, // Regular
        { src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fAZ9hjp-Ek-_EeA.ttf", fontWeight: "bold" }, // Bold
    ],
});

// Styles match production spec
const styles = StyleSheet.create({
    page: {
        fontFamily: "Inter",
        fontSize: 10,
        padding: 40,
        color: "#334155", // slate-700
        lineHeight: 1.5,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    brandSection: {
        flexDirection: "column",
    },
    brandName: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#0f172a",
        marginBottom: 4,
    },
    logo: {
        width: 120,
        height: 40,
        objectFit: "contain",
        marginBottom: 8,
    },
    brandSubtitle: {
        fontSize: 10,
        color: "#64748b",
    },
    invoiceDetails: {
        alignItems: "flex-end",
    },
    invoiceTitle: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#f97316", // orange-500
        marginBottom: 4,
    },
    invoiceNumber: {
        fontSize: 12,
        color: "#64748b",
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 15,
    },
    col: {
        width: "48%",
    },
    sectionTitle: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#94a3b8",
        marginBottom: 8,
        textTransform: "uppercase",
        letterSpacing: 1,
    },
    text: {
        fontSize: 10,
        color: "#0f172a",
        marginBottom: 2,
    },
    textMuted: {
        fontSize: 10,
        color: "#64748b",
        marginBottom: 2,
    },
    table: {
        marginTop: 10,
        marginBottom: 10,
    },
    tableHeader: {
        flexDirection: "row",
        backgroundColor: "#f8fafc",
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    tableRow: {
        flexDirection: "row",
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
    },
    th: {
        fontSize: 9,
        fontWeight: "bold",
        color: "#64748b",
        textTransform: "uppercase",
    },
    td: {
        fontSize: 10,
        color: "#334155",
    },
    col1: { width: "5%", textAlign: "center" },
    col2: { width: "45%" },
    col3: { width: "10%", textAlign: "center" },
    col4: { width: "20%", textAlign: "right" },
    col5: { width: "20%", textAlign: "right" },
    totalsSection: {
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: 10,
    },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    totalLabel: {
        fontSize: 10,
        color: "#64748b",
    },
    totalValue: {
        fontSize: 10,
        color: "#0f172a",
        fontWeight: "bold",
    },
    grandTotal: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 2,
        borderTopColor: "#e2e8f0",
    },
    grandTotalLabel: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#0f172a",
    },
    grandTotalValue: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#f97316",
    },
    sandSection: {
        backgroundColor: "#fff7ed", // orange-50 style
        padding: 15,
        borderRadius: 2,
    },
    footer: {
        flexDirection: "row",
        marginTop: 20,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: "#e2e8f0",
    },
    footerCol: {
        width: "50%",
    },
    paymentInfo: {
        fontSize: 10,
        color: "#334155",
        lineHeight: 1.6,
    },
    qrSection: {
        alignItems: "flex-end",
    },
    qrImage: {
        width: 100,
        height: 100,
        marginBottom: 8,
    },
    thankYou: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#f97316",
        marginTop: 8,
    },
    watermark: {
        position: 'absolute',
        top: '40%',
        left: '20%',
        transform: 'rotate(-45deg)',
        fontSize: 100,
        fontWeight: 'bold',
        color: 'rgba(0, 0, 0, 0.03)',
        zIndex: -1,
        textTransform: 'uppercase',
    },
    pageNumber: {
        position: 'absolute',
        bottom: 30,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontSize: 9,
        color: '#94a3b8',
    },
    amountInWordsSection: {
        marginTop: 10,
        padding: 8,
        backgroundColor: '#f8fafc',
        borderLeftWidth: 3,
        borderLeftColor: '#f97316',
    },
    termsSection: {
        marginTop: 15,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
    },
    disclaimer: {
        marginTop: 10,
        textAlign: 'center',
        fontSize: 8,
        color: '#94a3b8',
        fontStyle: 'italic',
    },
});

interface Invoice {
    id: string;
    invoiceNumber: string | null;
    invoiceDate: string | Date;
    dueDate: string | Date | null;
    clientName: string;
    clientCompany?: string | null;
    clientAddress?: string | null;
    clientState?: string | null;
    clientGSTIN?: string | null;
    clientEmail?: string | null;
    subtotal: number | string | { toString(): string };
    discountAmount: number | string | { toString(): string };
    discountPercent: number | string | { toString(): string };
    taxableAmount: number | string | { toString(): string };
    igst: number | string | { toString(): string };
    cgst: number | string | { toString(): string };
    sgst: number | string | { toString(): string };
    totalAmount: number | string | { toString(): string };
    status: string;
    notes?: string | null;
    items: Array<{
        id: string;
        description: string;
        quantity: number | string | { toString(): string };
        rate: number | string | { toString(): string };
        amount: number | string | { toString(): string };
    }>;
}

interface Settings {
    organizationName?: string | null;
    legalEntityName?: string | null;
    tagline?: string | null;
    businessAddress?: string | null;
    gstin?: string | null;
    contactPhone?: string | null;
    contactEmail?: string | null;
    footerText?: string | null;
    bankDetails?: Record<string, any>; // Still need to fix this if strictly forbidden, but Record is usually okay
    upiDetails?: { upiId?: string } | null;
    defaultDueDays?: number | null;
}

type InvoiceProps = {
    invoice: Invoice;
    qrCodeUrl: string | null;
    settings: Settings | null;
};

const InvoiceDocument = ({ invoice, qrCodeUrl, settings }: InvoiceProps) => {
    // Default / Fallback values
    const orgName = settings?.organizationName || "ASTRAVEDA";
    const orgSubtitle = settings?.legalEntityName || "Legal Entity";
    const tagline = settings?.tagline || "Creative Technology Studio";
    const address = settings?.businessAddress || "Flat No 202, A1, Jnanesh\nUdupi, Karnataka - 576101";
    const gstin = settings?.gstin || "";
    const phone = settings?.contactPhone || "";
    const email = settings?.contactEmail || "";
    const footerText = settings?.footerText || "Thank you for your business!";

    const bank = settings?.bankDetails || {};
    const upi = settings?.upiDetails || {};

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* 1. Header */}
                <View style={styles.header}>
                    <View style={styles.brandSection}>
                        <Image src="/Users/jnaneshshetty/Desktop/Agencyos/public/logo.png" style={styles.logo} />
                        <Text style={styles.brandSubtitle}>{tagline}</Text>
                    </View>
                    <View style={styles.invoiceDetails}>
                        <Text style={styles.invoiceTitle}>INVOICE</Text>
                        <Text style={styles.invoiceNumber}>#{invoice.invoiceNumber || "DRAFT"}</Text>
                        <Text style={styles.textMuted}>{new Date(invoice.invoiceDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                        {invoice.dueDate && (
                            <Text style={styles.textMuted}>Due: {new Date(invoice.dueDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                        )}
                    </View>
                </View>

                {/* 2. Bill To & From */}
                <View style={[styles.row, { marginBottom: 20 }]}>
                    <View style={[styles.col, styles.sandSection]}>
                        <Text style={styles.sectionTitle}>BILL TO</Text>
                        <Text style={[styles.text, { fontWeight: "bold", fontSize: 11 }]}>{invoice.clientName}</Text>
                        {invoice.clientCompany && <Text style={styles.text}>{invoice.clientCompany}</Text>}
                        {invoice.clientAddress && <Text style={styles.text}>{invoice.clientAddress}</Text>}
                        {invoice.clientState && <Text style={styles.text}>{invoice.clientState}, India</Text>}
                        {invoice.clientGSTIN && <Text style={styles.textMuted}>GSTIN: {invoice.clientGSTIN}</Text>}

                        <View style={{ marginTop: 8 }}>
                            {invoice.clientEmail && <Text style={styles.textMuted}>{invoice.clientEmail}</Text>}
                        </View>
                    </View>

                    <View style={[styles.col, { alignItems: "flex-end", textAlign: "right" }]}>
                        <Text style={styles.sectionTitle}>FROM</Text>
                        <Text style={[styles.text, { fontWeight: "bold", fontSize: 11 }]}>{orgName}</Text>
                        {orgSubtitle && <Text style={styles.textMuted}>({orgSubtitle})</Text>}
                        <Text style={styles.text}>{address}</Text>
                        {gstin && <Text style={styles.textMuted}>GSTIN: {gstin}</Text>}
                        <View style={{ marginTop: 8 }}>
                            {phone && <Text style={styles.textMuted}>Phone: {phone}</Text>}
                            {email && <Text style={styles.textMuted}>Email: {email}</Text>}
                        </View>
                    </View>
                </View>

                {/* 3. Items Table */}
                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.th, styles.col1]}>#</Text>
                        <Text style={[styles.th, styles.col2]}>DESCRIPTION</Text>
                        <Text style={[styles.th, styles.col3]}>QTY</Text>
                        <Text style={[styles.th, styles.col4]}>RATE</Text>
                        <Text style={[styles.th, styles.col5]}>AMOUNT</Text>
                    </View>

                    {invoice.items.map((item, i) => (
                        <View key={item.id} style={styles.tableRow}>
                            <Text style={[styles.td, styles.col1]}>{i + 1}</Text>
                            <Text style={[styles.td, styles.col2]}>{item.description}</Text>
                            <Text style={[styles.td, styles.col3]}>{Number(item.quantity)}</Text>
                            <Text style={[styles.td, styles.col4]}>₹{Number(item.rate).toLocaleString("en-IN")}</Text>
                            <Text style={[styles.td, styles.col5]}>₹{Number(item.amount).toLocaleString("en-IN")}</Text>
                        </View>
                    ))}
                </View>

                {/* 4. Totals */}
                <View style={styles.row}>
                    <View style={styles.col}>
                        {/* Left column spacer */}
                    </View>

                    <View style={[styles.col, styles.sandSection]}>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Subtotal</Text>
                            <Text style={styles.totalValue}>₹{Number(invoice.subtotal).toLocaleString("en-IN")}</Text>
                        </View>

                        {Number(invoice.discountAmount) > 0 && (
                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>Discount ({Number(invoice.discountPercent)}%)</Text>
                                <Text style={[styles.totalValue, { color: "#ef4444" }]}>-₹{Number(invoice.discountAmount).toLocaleString("en-IN")}</Text>
                            </View>
                        )}

                        <View style={[styles.totalRow, { marginTop: 4, paddingTop: 4, borderTopWidth: 1, borderTopColor: "#e2e8f0" }]}>
                            <Text style={styles.totalLabel}>Taxable Amount</Text>
                            <Text style={styles.totalValue}>₹{Number(invoice.taxableAmount).toLocaleString("en-IN")}</Text>
                        </View>

                        {Number(invoice.igst) > 0 ? (
                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>IGST (18%)</Text>
                                <Text style={styles.totalValue}>₹{Number(invoice.igst).toLocaleString("en-IN")}</Text>
                            </View>
                        ) : (
                            <>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>CGST (9%)</Text>
                                    <Text style={styles.totalValue}>₹{Number(invoice.cgst).toLocaleString("en-IN")}</Text>
                                </View>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>SGST (9%)</Text>
                                    <Text style={styles.totalValue}>₹{Number(invoice.sgst).toLocaleString("en-IN")}</Text>
                                </View>
                            </>
                        )}

                        {(() => {
                            const { roundingOff } = calculateRounding(Number(invoice.totalAmount));
                            if (Math.abs(roundingOff) > 0.001) {
                                return (
                                    <View style={styles.totalRow}>
                                        <Text style={styles.totalLabel}>Round Off</Text>
                                        <Text style={styles.totalValue}>
                                            {roundingOff > 0 ? "+" : "-"}₹{Math.abs(roundingOff).toFixed(2)}
                                        </Text>
                                    </View>
                                );
                            }
                            return null;
                        })()}

                        <View style={styles.grandTotal}>
                            <Text style={styles.grandTotalLabel}>Total Amount</Text>
                            <Text style={styles.grandTotalValue}>₹{Math.round(Number(invoice.totalAmount)).toLocaleString("en-IN")}</Text>
                        </View>
                    </View>
                </View>

                {/* 4.5 Amount in Words */}
                <View style={styles.amountInWordsSection}>
                    <Text style={styles.sectionTitle}>Amount in Words</Text>
                    <Text style={[styles.text, { fontWeight: 'bold' }]}>
                        {numberToWords(Math.round(Number(invoice.totalAmount)))}
                    </Text>
                </View>

                {/* 5. Footer */}
                <View style={styles.footer}>
                    <View style={styles.footerCol}>
                        <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>PAYMENT DETAILS</Text>
                        <Text style={styles.paymentInfo}>
                            Bank Name: {bank.bankName || "HDFC Bank"}{"\n"}
                            Account Name: {bank.accountName || "Astraveda"}{"\n"}
                            Account No: {bank.accountNumber || "50200000000000"}{"\n"}
                            IFSC Code: {bank.ifscCode || "HDFC0000000"}{"\n"}
                            UPI ID: {upi.upiId || "jnanesh@upi"}
                        </Text>
                        {invoice.notes && (
                            <View style={{ marginTop: 16 }}>
                                <Text style={[styles.sectionTitle, { fontSize: 9 }]}>NOTES</Text>
                                <Text style={[styles.textMuted, { width: "90%" }]}>{invoice.notes}</Text>
                            </View>
                        )}
                    </View>

                    <View style={[styles.footerCol, styles.qrSection]}>
                        {qrCodeUrl ? (
                            <>
                                <Image src={qrCodeUrl} style={styles.qrImage} />
                                <Text style={styles.sectionTitle}>SCAN TO PAY</Text>
                                <Text style={styles.thankYou}>{footerText}</Text>
                            </>
                        ) : (
                            <Text style={{ fontSize: 10, color: '#666', fontStyle: 'italic', marginTop: 20 }}>
                                {invoice.invoiceNumber ? "QR not available" : "Draft Invoice - No QR"}
                            </Text>
                        )}
                    </View>
                </View>

                {/* 6. Legal & Professional */}
                <View style={styles.termsSection}>
                    <Text style={[styles.sectionTitle, { fontSize: 9 }]}>TERMS & CONDITIONS</Text>
                    <Text style={[styles.textMuted, { fontSize: 8, lineHeight: 1.4 }]}>
                        1. Please quote invoice number in all correspondence.{"\n"}
                        2. Payment is due within {settings?.defaultDueDays || 7} days from the date of invoice.{"\n"}
                        3. Late payments may be subject to interest at 1.5% per month.{"\n"}
                        4. All disputes are subject to the jurisdiction of courts in Karnataka.
                    </Text>

                    <View style={{ marginTop: 12 }}>
                        <Text style={[styles.text, { fontSize: 8, color: '#64748b' }]}>
                            For billing queries, please contact <Text style={{ color: '#0f172a', fontWeight: 'bold' }}>{email || "billing@brndmonk.com"}</Text>
                        </Text>
                    </View>

                    <Text style={styles.disclaimer}>
                        This is a computer-generated invoice and does not require a physical signature.
                    </Text>
                </View>

                {/* Watermark */}
                {invoice.status === 'PAID' && (
                    <Text style={styles.watermark}>PAID</Text>
                )}
                {invoice.status === 'SENT' && invoice.dueDate && new Date(invoice.dueDate) < new Date() && (
                    <Text style={[styles.watermark, { color: 'rgba(239, 68, 68, 0.05)' }]}>OVERDUE</Text>
                )}

                {/* Page Number */}
                <Text
                    style={styles.pageNumber}
                    render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
                    fixed
                />
            </Page>
        </Document>
    );
};

export async function GET(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;

    try {
        const session = await auth();
        if (!session) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const invoice = await prisma.invoice.findUnique({
            where: { id: params.id },
            include: {
                items: {
                    orderBy: { order: "asc" },
                },
            },
        });

        if (!invoice) {
            return new NextResponse("Invoice not found", { status: 404 });
        }

        // Fetch Settings
        const settings = await prisma.settings.findFirst();

        // Generate UPI QR Code only if we have an invoice number (Sent) and amount > 0
        let qrCodeUrl = null;
        if (invoice.invoiceNumber && Number(invoice.totalAmount) > 0) {
            // Use settings for UPI or fallback
            const upiId = (settings?.upiDetails as any)?.upiId || "jnanesh@upi";
            const payeeName = settings?.organizationName || "ASTRAVEDA";

            qrCodeUrl = await generateUpiQR({
                upiId,
                payeeName,
                amount: Number(invoice.totalAmount),
                invoiceNumber: invoice.invoiceNumber
            });
        }

        // Render PDF to stream
        const stream = await renderToStream(<InvoiceDocument invoice={invoice} qrCodeUrl={qrCodeUrl} settings={settings as any} />);

        return new NextResponse(stream as unknown as BodyInit, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="Invoice-${invoice.invoiceNumber || 'DRAFT'}.pdf"`,
            },
        });

    } catch (error) {
        console.error("PDF Generation Error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
