import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { generateUpiQR } from "@/lib/pdf/generate-qr";
import Image from "next/image";
import { format } from "date-fns";
import { numberToWords, calculateRounding } from "@/lib/utils/invoice-utils";

const formatINR = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
};

interface Settings {
    organizationName?: string | null;
    tagline?: string | null;
    businessAddress?: string | null;
    gstin?: string | null;
    footerText?: string | null;
    bankDetails?: { bankName?: string; accountName?: string; accountNumber?: string; ifscCode?: string };
    upiDetails?: { upiId?: string; payeeName?: string };
    contactEmail?: string | null;
    defaultDueDays?: number | null;
}

export default async function InvoicePreviewPage(props: { params: Promise<{ invoiceId: string }> }) {
    const params = await props.params;
    const session = await auth();
    if (!session) {
        redirect("/login");
    }

    const invoice = await prisma.invoice.findUnique({
        where: { id: params.invoiceId },
        include: { items: { orderBy: { order: "asc" } } },
    });

    if (!invoice) {
        notFound();
    }

    const settings = await prisma.settings.findFirst() as Settings | null;

    const orgName = settings?.organizationName || "Agency OS";
    const tagline = settings?.tagline || "Creative & Technology Studio";
    const address = settings?.businessAddress || "Address Not Configured";
    const gstin = settings?.gstin || "";

    const bank = settings?.bankDetails || {};
    const upi = settings?.upiDetails || {};

    const upiId = upi.upiId || "";
    const upiPayeeName = upi.payeeName || orgName;

    const qrCodeUrl =
        Number(invoice.totalAmount) > 0 && invoice.invoiceNumber && upiId
            ? await generateUpiQR({
                upiId,
                payeeName: upiPayeeName,
                amount: Number(invoice.totalAmount),
                invoiceNumber: invoice.invoiceNumber!,
            })
            : null;

    return (
        <div className="flex justify-center bg-[#fafafa] py-12 min-h-screen selection:bg-orange-500/10">
            <div className="w-[850px] bg-white p-20 shadow-[0_0_80px_rgba(0,0,0,0.03)] border border-black/[0.01] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/[0.02] -mr-16 -mt-16 rounded-full blur-3xl pointer-events-none" />

                {/* Watermark */}
                {invoice.status === 'PAID' && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[35deg] pointer-events-none select-none">
                        <span className="text-[180px] font-mono font-bold text-black/[0.02] uppercase tracking-[0.1em]">Paid</span>
                    </div>
                )}
                {invoice.status === 'SENT' && invoice.dueDate && new Date(invoice.dueDate) < new Date() && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[35deg] pointer-events-none select-none">
                        <span className="text-[180px] font-mono font-bold text-red-500/[0.03] uppercase tracking-[0.1em]">Overdue</span>
                    </div>
                )}
                {/* 1. Header */}
                <div className="flex justify-between items-start mb-12">
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <Image
                                src="/logo.png"
                                alt="Logo"
                                width={120}
                                height={40}
                                className="h-10 w-auto object-contain transition-all duration-1000"
                            />
                            <div className="h-8 w-[1px] bg-black/5" />
                            <h2 className="text-xl font-serif italic tracking-tight">{orgName}</h2>
                        </div>
                        <p className="text-[9px] font-mono text-black/20 uppercase tracking-[0.5em]">{tagline}</p>
                    </div>

                    <div className="text-right space-y-1">
                        <h1 className="text-3xl font-serif italic tracking-tighter mb-4">Invoice</h1>
                        <p className="text-[10px] font-mono text-black/40 uppercase tracking-widest">
                            Ref: <span className="text-black font-bold tracking-tight">{invoice.invoiceNumber || "DRAFT — PENDING COMMIT"}</span>
                        </p>
                        <p className="text-[10px] font-mono text-black/40 uppercase tracking-widest">
                            Issued: <span className="text-black tracking-tight">{format(new Date(invoice.invoiceDate), "MMM dd, yyyy")}</span>
                        </p>
                        <p className="text-[10px] font-mono text-black/40 uppercase tracking-widest">
                            Due: <span className="text-black tracking-tight underline decoration-black/10 decoration-2">{invoice.dueDate ? format(new Date(invoice.dueDate), "MMM dd, yyyy") : "N/A"}</span>
                        </p>
                    </div>
                </div>

                {/* 2. Billing Context */}
                <div className="grid grid-cols-2 gap-24 mb-12 border-t border-black/5 pt-6">
                    <div className="p-12 -m-12 bg-orange-50/10 border-r border-black/5">
                        <span className="text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] block mb-6">Continuity Source</span>
                        <div className="space-y-3">
                            <p className="text-lg font-serif italic tracking-tight">{orgName}</p>
                            <p className="text-[11px] text-black/50 leading-relaxed font-light whitespace-pre-line max-w-[280px]">
                                {address}
                            </p>
                            {gstin && <p className="text-[9px] font-mono text-black/30 tracking-widest mt-4">TAX ID: {gstin}</p>}
                        </div>
                    </div>

                    <div className="p-12 -m-12 bg-transparent">
                        <span className="text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] block mb-6 px-12 lg:px-0">Recipient Identity</span>
                        <div className="space-y-3 px-12 lg:px-0">
                            <p className="text-lg font-serif italic tracking-tight">{invoice.clientName}</p>
                            {invoice.clientCompany && <p className="text-[11px] font-mono text-black/40 uppercase tracking-tighter">{invoice.clientCompany}</p>}
                            <p className="text-[11px] text-black/50 leading-relaxed font-light whitespace-pre-line max-w-[280px]">
                                {invoice.clientAddress}
                            </p>
                            {invoice.clientGSTIN && <p className="text-[9px] font-mono text-black/30 tracking-widest mt-4">TAX ID: {invoice.clientGSTIN}</p>}
                        </div>
                    </div>
                </div>

                {/* 3. Transaction Items */}
                <div className="mb-12">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-black/10 text-left">
                                <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] w-12">#</th>
                                <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em]">Transcript / Description</th>
                                <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-12">Qty</th>
                                <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Rate</th>
                                <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Magnitude</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                            {invoice.items.map((item, i) => (
                                <tr key={item.id} className="group hover:bg-black/[0.01] transition-colors duration-500">
                                    <td className="py-6 text-[10px] font-mono text-black/20">{i + 1 < 10 ? `0${i + 1}` : i + 1}</td>
                                    <td className="py-6">
                                        <p className="text-[13px] font-serif italic text-black/80">{item.description}</p>
                                    </td>
                                    <td className="py-6 text-right text-[11px] font-mono text-black/40">{Number(item.quantity)}</td>
                                    <td className="py-6 text-right text-[11px] font-mono text-black/40">{formatINR(Number(item.rate))}</td>
                                    <td className="py-6 text-right text-[13px] font-mono text-black font-bold tracking-tighter">{formatINR(Number(item.amount))}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* 4. Financial Triage */}
                <div className="flex justify-end mb-12 pt-6 border-t border-black/5">
                    <div className="w-80 space-y-6 bg-orange-50/20 p-8">
                        <div className="flex justify-between text-[11px] font-serif italic text-black/40">
                            <span>Subtotal Registry</span>
                            <span className="font-mono text-black/60">{formatINR(Number(invoice.subtotal))}</span>
                        </div>

                        {Number(invoice.discountAmount) > 0 && (
                            <div className="flex justify-between text-[11px] font-mono text-black/30 line-through">
                                <span>Optimization ({Number(invoice.discountPercent)}%)</span>
                                <span>- {formatINR(Number(invoice.discountAmount))}</span>
                            </div>
                        )}

                        <div className="h-[1px] bg-black/5 my-4" />

                        <div className="flex justify-between text-[11px] font-serif italic text-black/40">
                            <span>Taxable Magnitude</span>
                            <span className="font-mono text-black/60">{formatINR(Number(invoice.taxableAmount))}</span>
                        </div>

                        {Number(invoice.igst) > 0 ? (
                            <div className="flex justify-between text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                <span>IGST Allocation (18%)</span>
                                <span>{formatINR(Number(invoice.igst))}</span>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex justify-between text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                    <span>CGST Allocation (9%)</span>
                                    <span>{formatINR(Number(invoice.cgst))}</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                    <span>SGST Allocation (9%)</span>
                                    <span>{formatINR(Number(invoice.sgst))}</span>
                                </div>
                            </div>
                        )}

                        <div className="h-[1px] bg-black/5 my-4" />

                        {(() => {
                            const { roundingOff } = calculateRounding(Number(invoice.totalAmount));
                            if (Math.abs(roundingOff) > 0.001) {
                                return (
                                    <div className="flex justify-between text-[11px] font-mono text-black/30">
                                        <span>Round Off Adjust</span>
                                        <span>{roundingOff > 0 ? "+" : "-"} {formatINR(Math.abs(roundingOff))}</span>
                                    </div>
                                );
                            }
                            return null;
                        })()}

                        <div className="flex justify-between items-baseline pt-4">
                            <span className="text-[10px] font-mono text-black/20 uppercase tracking-[0.4em]">Total Commitment</span>
                            <span className="text-4xl font-serif italic tracking-tighter text-black">{formatINR(Math.round(Number(invoice.totalAmount)))}</span>
                        </div>
                    </div>
                </div>

                {/* 4.5 Amount in Words */}
                <div className="mb-12 p-6 bg-black/[0.01] border-l-2 border-black/5">
                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] block mb-2">Amount in Words</span>
                    <p className="text-[12px] font-serif italic text-black/60">
                        {numberToWords(Math.round(Number(invoice.totalAmount)))}
                    </p>
                </div>

                {/* 5. Settlement Context + Verification */}
                <div className="grid grid-cols-12 gap-12 border-t border-black/5 pt-6">
                    <div className="col-span-12 lg:col-span-8 space-y-8">
                        <div>
                            <span className="text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] block mb-4">Settlement Channels</span>
                            <div className="grid grid-cols-2 gap-8 text-[11px] font-serif italic text-black/50 tracking-tight leading-relaxed">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-mono text-black/20 uppercase tracking-widest mb-1">Bank Transfer</p>
                                    <p>Institution: {bank.bankName || "Not Configured"}</p>
                                    <p>Identity: {bank.accountName || "Not Configured"}</p>
                                    <p>Context Ref: {bank.accountNumber || "Not Configured"}</p>
                                    <p>Interbank ID: {bank.ifscCode || "Not Configured"}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] font-mono text-black/20 uppercase tracking-widest mb-1">Direct Liquidity</p>
                                    <p className="text-black font-mono font-bold tracking-tighter">UPI: {upiId}</p>
                                </div>
                            </div>
                        </div>

                        {invoice.notes && (
                            <div>
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] block mb-4">Continuity Notes</span>
                                <p className="text-[11px] font-serif italic text-black/40 leading-relaxed max-w-lg italic">
                                    &quot;{invoice.notes}&quot;
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="col-span-12 lg:col-span-4 flex flex-col items-end">
                        {qrCodeUrl ? (
                            <div className="flex flex-col items-center gap-4">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-[0.4em]">Verification QR</span>
                                <div className="p-2 border border-black/5 rounded-sm grayscale">
                                    <Image
                                        src={qrCodeUrl}
                                        alt="UPI Verification"
                                        width={120}
                                        height={120}
                                        className="h-24 w-24 object-contain opacity-70 hover:opacity-100 transition-opacity duration-700"
                                        unoptimized
                                    />
                                </div>
                                <p className="text-[7px] font-mono text-black/20 uppercase tracking-[0.5em]">Scan to Validate Payment</p>
                            </div>
                        ) : (
                            <div className="h-40 flex items-center justify-center text-[10px] font-serif italic text-black/10">
                                Verification link inactive
                            </div>
                        )}
                    </div>
                </div>

                {/* 6. Footer Audit */}
                <div className="text-center mt-12 border-t border-black/[0.02] pt-6">
                    <div className="max-w-xl mx-auto mb-12 text-left space-y-6 opacity-40">
                        <span className="text-[8px] font-mono text-black uppercase tracking-[0.4em] block mb-2">Terms & Conditions</span>
                        <div className="text-[10px] font-serif italic leading-relaxed space-y-2">
                            <p>1. Please quote invoice number in all correspondence.</p>
                            <p>2. Payment is due within {settings?.defaultDueDays || 7} days from the date of invoice.</p>
                            <p>3. Late payments may be subject to interest at 1.5% per month.</p>
                            <p>4. All disputes are subject to the jurisdiction of courts in Karnataka.</p>
                        </div>
                        <p className="text-[10px] font-serif italic">
                            For billing queries, contact <span className="font-mono uppercase tracking-tighter text-black/60 font-medium break-all">{settings?.contactEmail || "billing@brndmonk.com"}</span>
                        </p>
                        <p className="text-[9px] font-mono uppercase tracking-widest text-center pt-8 border-t border-black/5">
                            This is a computer-generated invoice and does not require a physical signature.
                        </p>
                    </div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/[0.02] -mr-16 -mt-16 rounded-full blur-3xl pointer-events-none" />

                    {/* Watermark */}
                </div>

            </div>
        </div>
    );
}
