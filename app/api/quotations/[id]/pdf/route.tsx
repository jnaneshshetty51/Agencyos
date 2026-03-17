/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/quotations/[id]/pdf/route.tsx
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { renderToStream } from "@react-pdf/renderer";
import React from "react";
import { Document, Page, Text, View, StyleSheet, Font, Image } from "@react-pdf/renderer";
import { numberToWords } from "@/lib/utils/invoice-utils";

// Register fonts
Font.register({
    family: "Inter",
    fonts: [
        { src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.ttf" },
        { src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fAZ9hjp-Ek-_EeA.ttf", fontWeight: "bold" },
    ],
});

const styles = StyleSheet.create({
    page: {
        fontFamily: "Inter",
        fontSize: 10,
        padding: 40,
        color: "#334155",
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
    details: {
        alignItems: "flex-end",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#8b5cf6", // violet-500 for proposals/quotes
        marginBottom: 4,
    },
    number: {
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
    sandSection: {
        backgroundColor: "#f5f3ff", // violet-50 style for quotes
        padding: 15,
        borderRadius: 2,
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
        color: "#8b5cf6",
    },
    amountInWordsSection: {
        marginTop: 10,
        padding: 8,
        backgroundColor: '#f8fafc',
        borderLeftWidth: 3,
        borderLeftColor: '#8b5cf6',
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
    pageNumber: {
        position: 'absolute',
        bottom: 30,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontSize: 9,
        color: '#94a3b8',
    },
});

const QuotationDocument = ({ quotation, settings }: { quotation: any; settings: any }) => {
    const orgName = settings?.organizationName || "Agency OS";
    const tagline = settings?.tagline || "Creative & Technology Studio";
    const address = settings?.businessAddress || "";
    const email = settings?.contactEmail || "";
    const phone = settings?.contactPhone || "";

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <View style={styles.header}>
                    <View style={styles.brandSection}>
                        <Image src="/Users/jnaneshshetty/Desktop/Agencyos/public/logo.png" style={styles.logo} />
                        <Text style={styles.brandSubtitle}>{tagline}</Text>
                    </View>
                    <View style={styles.details}>
                        <Text style={styles.title}>QUOTATION</Text>
                        <Text style={styles.number}>#{quotation.quotationNumber || "DRAFT"}</Text>
                        <Text style={styles.textMuted}>{new Date(quotation.createdAt).toLocaleDateString("en-IN", { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                        {quotation.validUntil && (
                            <Text style={[styles.textMuted, { color: '#ef4444' }]}>Valid Until: {new Date(quotation.validUntil).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                        )}
                    </View>
                </View>

                <View style={[styles.row, { marginBottom: 20 }]}>
                    <View style={[styles.col, styles.sandSection]}>
                        <Text style={styles.sectionTitle}>QUOTATION FOR</Text>
                        <Text style={[styles.text, { fontWeight: "bold", fontSize: 11 }]}>{quotation.clientName}</Text>
                        {quotation.clientCompany && <Text style={styles.text}>{quotation.clientCompany}</Text>}
                        {quotation.clientAddress && <Text style={styles.text}>{quotation.clientAddress}</Text>}
                        <View style={{ marginTop: 8 }}>
                            {quotation.clientEmail && <Text style={styles.textMuted}>{quotation.clientEmail}</Text>}
                            {quotation.clientPhone && <Text style={styles.textMuted}>{quotation.clientPhone}</Text>}
                        </View>
                    </View>

                    <View style={[styles.col, { alignItems: "flex-end", textAlign: "right" }]}>
                        <Text style={styles.sectionTitle}>FROM</Text>
                        <Text style={[styles.text, { fontWeight: "bold", fontSize: 11 }]}>{orgName}</Text>
                        <Text style={styles.text}>{address}</Text>
                        <View style={{ marginTop: 8 }}>
                            {phone && <Text style={styles.textMuted}>Phone: {phone}</Text>}
                            {email && <Text style={styles.textMuted}>Email: {email}</Text>}
                        </View>
                    </View>
                </View>

                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.th, styles.col1]}>#</Text>
                        <Text style={[styles.th, styles.col2]}>DESCRIPTION</Text>
                        <Text style={[styles.th, styles.col3]}>QTY</Text>
                        <Text style={[styles.th, styles.col4]}>RATE</Text>
                        <Text style={[styles.th, styles.col5]}>AMOUNT</Text>
                    </View>

                    {quotation.items.map((item: any, i: number) => (
                        <View key={item.id} style={styles.tableRow}>
                            <Text style={[styles.td, styles.col1]}>{i + 1}</Text>
                            <Text style={[styles.td, styles.col2]}>{item.description}</Text>
                            <Text style={[styles.td, styles.col3]}>{Number(item.quantity)}</Text>
                            <Text style={[styles.td, styles.col4]}>₹{Number(item.rate).toLocaleString("en-IN")}</Text>
                            <Text style={[styles.td, styles.col5]}>₹{Number(item.amount).toLocaleString("en-IN")}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.row}>
                    <View style={styles.col}>
                        {quotation.notes && (
                            <View>
                                <Text style={styles.sectionTitle}>NOTES / SCOPE</Text>
                                <Text style={styles.textMuted}>{quotation.notes}</Text>
                            </View>
                        )}
                    </View>

                    <View style={[styles.col, styles.sandSection]}>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Subtotal</Text>
                            <Text style={styles.totalValue}>₹{Number(quotation.subtotal).toLocaleString("en-IN")}</Text>
                        </View>

                        {Number(quotation.discountAmount) > 0 && (
                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>Discount ({Number(quotation.discountPercent)}%)</Text>
                                <Text style={[styles.totalValue, { color: "#ef4444" }]}>-₹{Number(quotation.discountAmount).toLocaleString("en-IN")}</Text>
                            </View>
                        )}

                        <View style={[styles.totalRow, { marginTop: 4, paddingTop: 4, borderTopWidth: 1, borderTopColor: "#e2e8f0" }]}>
                            <Text style={styles.totalLabel}>Taxable Amount</Text>
                            <Text style={styles.totalValue}>₹{Number(quotation.taxableAmount).toLocaleString("en-IN")}</Text>
                        </View>

                        {Number(quotation.igst) > 0 ? (
                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>IGST (18%)</Text>
                                <Text style={styles.totalValue}>₹{Number(quotation.igst).toLocaleString("en-IN")}</Text>
                            </View>
                        ) : (
                            <>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>CGST (9%)</Text>
                                    <Text style={styles.totalValue}>₹{Number(quotation.cgst).toLocaleString("en-IN")}</Text>
                                </View>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>SGST (9%)</Text>
                                    <Text style={styles.totalValue}>₹{Number(quotation.sgst).toLocaleString("en-IN")}</Text>
                                </View>
                            </>
                        )}

                        <View style={styles.grandTotal}>
                            <Text style={styles.grandTotalLabel}>Total Estimate</Text>
                            <Text style={styles.grandTotalValue}>₹{Math.round(Number(quotation.totalAmount)).toLocaleString("en-IN")}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.amountInWordsSection}>
                    <Text style={styles.sectionTitle}>Amount in Words</Text>
                    <Text style={[styles.text, { fontWeight: 'bold' }]}>
                        {numberToWords(Math.round(Number(quotation.totalAmount)))}
                    </Text>
                </View>

                <View style={styles.termsSection}>
                    <Text style={[styles.sectionTitle, { fontSize: 9 }]}>TERMS & CONDITIONS</Text>
                    <Text style={[styles.textMuted, { fontSize: 8, lineHeight: 1.4 }]}>
                        {quotation.terms || `1. This is an estimate and not a final invoice.
2. Prices are valid for 30 days from the date of quotation.
3. 50% advance payment required to commence the project.
4. Taxes are applicable as per government norms.`}
                    </Text>

                    <Text style={styles.disclaimer}>
                        This is a computer-generated quotation and does not require a physical signature.
                    </Text>
                </View>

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
    const { id } = params;

    try {
        const session = await auth();
        if (!session) return new NextResponse("Unauthorized", { status: 401 });

        const quotation = await prisma.quotation.findUnique({
            where: { id },
            include: {
                items: { orderBy: { order: "asc" } },
            },
        });

        if (!quotation) return new NextResponse("Quotation not found", { status: 404 });

        const settings = await prisma.settings.findFirst();
        const stream = await renderToStream(<QuotationDocument quotation={quotation} settings={settings} />);

        return new NextResponse(stream as unknown as BodyInit, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="Quotation-${quotation.quotationNumber || 'DRAFT'}.pdf"`,
            },
        });
    } catch (error: any) {
        console.error("PDF Generation Error:", id, error);
        return NextResponse.json(
            { error: "Internal Server Error", details: error.message },
            { status: 500 }
        );
    }
}
