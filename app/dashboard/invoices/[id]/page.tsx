"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, ChevronRight, CheckCircle2, Download } from "lucide-react";
import { MarkPaidDialog } from "@/components/invoices/mark-paid-dialog";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function InvoiceDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { toast } = useToast();
    interface InvoiceDetail {
        id: string;
        invoiceNumber: string | null;
        totalAmount: number;
        dueDate: string;
        invoiceDate: string;
        status: string;
        clientName: string;
        clientCompany: string | null;
        clientAddress: string | null;
        clientGSTIN: string | null;
        clientEmail: string | null;
        paidDate: string;
        paymentMethod: string;
        items: { id: string; description: string; quantity: number; rate: number; amount: number }[];
        subtotal: number;
        discountAmount: number;
        discountPercent: number;
        taxableAmount: number;
        cgst: number;
        sgst: number;
        igst: number;
        notes: string | null;
    }
    const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchInvoice = useCallback(async () => {
        try {
            const response = await fetch(`/api/invoices/${id}`);
            if (response.ok) {
                const data = await response.json();
                setInvoice(data as InvoiceDetail);
            }
        } catch (error) {
            console.error("Error fetching invoice:", error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchInvoice();
    }, [fetchInvoice]);

    const handleDownload = () => {
        window.open(`/api/invoices/${id}/pdf`, "_blank");
    };

    const handleSend = async () => {
        try {
            const response = await fetch(`/api/invoices/${id}/send`, {
                method: "POST",
            });

            if (response.ok) {
                toast({ title: "Invoice Finalized", description: "The record has been promoted from DRAFT status." });
                await fetchInvoice();
                router.refresh();
            } else {
                toast({ variant: "destructive", title: "Action Failed", description: "Failed to finalize the invoice." });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (loading || !invoice) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                    Retrieving Ledger...
                </div>
            </div>
        );
    }

    const isOverdue = invoice.status === "SENT" && new Date() > new Date(invoice.dueDate);
    const displayStatus = invoice.status === "PAID" ? "PAID" : (isOverdue ? "OVERDUE" : invoice.status);


    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <div>
                    <Button
                        variant="ghost"
                        className="p-0 h-auto hover:bg-transparent text-black/20 hover:text-black transition-colors mb-8 group"
                        onClick={() => router.push("/dashboard/billing")}
                    >
                        <ArrowLeft className="mr-2 h-3 w-3 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] uppercase font-mono tracking-widest">Return to Billing</span>
                    </Button>
                    <ExecutiveHeader
                        title={invoice.invoiceNumber || "DRAFT RECORD"}
                        subtitle={`Financial Transcript // Status: ${displayStatus}`}
                    />
                </div>

                <div className="mt-12 flex gap-4">
                    <Button
                        variant="outline"
                        className="rounded-sm border-black/10 font-serif italic hover:bg-black/5 transition-all duration-500"
                        onClick={() => window.open(`/dashboard/billing/${id}/preview`, "_blank")}
                    >
                        <ChevronRight className="mr-2 h-3 w-3" /> Digital Transcript
                    </Button>

                    {invoice.status === "DRAFT" && (
                        <Button
                            onClick={handleSend}
                            className="rounded-sm bg-black text-white hover:bg-black/90 font-serif italic px-8 transition-all duration-500"
                        >
                            <Send className="mr-2 h-3 w-3" /> Issue Invoice
                        </Button>
                    )}

                    {displayStatus !== "PAID" && invoice.status !== "DRAFT" && (
                        <MarkPaidDialog
                            invoiceId={invoice.id}
                            invoiceNumber={invoice.invoiceNumber || ""}
                            totalAmount={Number(invoice.totalAmount)}
                            onSuccess={fetchInvoice}
                        />
                    )}
                </div>
            </div>

            {/* Core Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary
                    value={formatCurrency(Number(invoice.totalAmount))}
                    label="Total Commitment"
                    subtext="Gross Magnitude"
                    variant="sand"
                />
                <MetricSummary
                    value={format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                    label="Settlement Deadline"
                    subtext={isOverdue ? "IMMEDIATE RECTIFICATION REQUIRED" : "Pending collection"}
                    variant="sand"
                />
                <MetricSummary
                    value={displayStatus}
                    label="Internal Status"
                    subtext="Ledger context"
                    variant="sand"
                />
            </div>

            <div className="space-y-32">
                {/* Billing Context */}
                <div className="grid grid-cols-2 gap-32">
                    <FocusArea title="Recipient Context" variant="sand">
                        <div className="space-y-6">
                            <div className="flex flex-col gap-1">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Identity</span>
                                <h3 className="text-xl font-serif italic tracking-tight">{invoice.clientName}</h3>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Legal Entity</span>
                                <span className="text-[11px] font-mono text-black/60 uppercase">{invoice.clientCompany || "-"}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Registered Location</span>
                                <p className="text-[11px] leading-relaxed font-light text-black/60 max-w-[200px]">{invoice.clientAddress}</p>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Fiscal Identity</span>
                                <span className="text-[11px] font-mono text-black/60 uppercase">GSTIN: {invoice.clientGSTIN || "N/A"}</span>
                            </div>
                        </div>
                    </FocusArea>

                    <FocusArea title="Session Context" variant="sand">
                        <div className="space-y-6">
                            <div className="flex flex-col gap-1">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Instantiation Date</span>
                                <span className="text-[11px] font-mono text-black/60">{format(new Date(invoice.invoiceDate), "MMM dd, yyyy")}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Settlement Deadline</span>
                                <span className="text-[11px] font-mono text-black">{format(new Date(invoice.dueDate), "MMM dd, yyyy")}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Direct Contact</span>
                                <span className="text-[11px] font-mono text-black/40 italic lowercase underline decoration-black/10">{invoice.clientEmail}</span>
                            </div>
                            {invoice.status === "PAID" && (
                                <div className="p-4 bg-black/[0.02] border-l border-black space-y-3 mt-4">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="h-3 w-3" />
                                        <span className="text-[10px] font-mono uppercase tracking-widest">Settled</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-[9px] font-mono text-black/40 uppercase">
                                        <div>
                                            <span>Date:</span>
                                            <span className="block text-black">{format(new Date(invoice.paidDate), "MMM dd")}</span>
                                        </div>
                                        <div>
                                            <span>Method:</span>
                                            <span className="block text-black">{invoice.paymentMethod}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </FocusArea>
                </div>

                {/* Line Items */}
                <FocusArea title="Line Item Transcript" variant="sand">
                    <div className="space-y-12">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-black/10 text-left">
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] w-12">#</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em]">Transcript</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-16">Qty</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Rate (₹)</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Magnitude (₹)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/5">
                                {invoice.items.map((item: { id: string; description: string; quantity: number | string; rate: number | string; amount: number | string }, idx: number) => (
                                    <tr key={item.id} className="group hover:bg-black/[0.01] transition-colors duration-500">
                                        <td className="py-6 text-[10px] font-mono text-black/20">{idx + 1 < 10 ? `0${idx + 1}` : idx + 1}</td>
                                        <td className="py-6 text-[13px] font-serif italic text-black pr-8">{item.description}</td>
                                        <td className="py-6 text-[11px] font-mono text-black/60 text-right">{Number(item.quantity)}</td>
                                        <td className="py-6 text-[11px] font-mono text-black/60 text-right">{Number(item.rate).toLocaleString("en-IN")}</td>
                                        <td className="py-6 text-right text-[13px] font-mono text-black font-bold tracking-tighter">
                                            {formatCurrency(Number(item.amount))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="flex justify-end pt-12">
                            <div className="w-80 space-y-6">
                                <div className="flex justify-between items-baseline text-[11px] font-serif italic text-black/40">
                                    <span>Gross Registry Volume</span>
                                    <span className="font-mono text-black/60">{formatCurrency(Number(invoice.subtotal))}</span>
                                </div>

                                {Number(invoice.discountAmount) > 0 && (
                                    <div className="flex justify-between items-baseline text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                        <span>Efficiency Offset</span>
                                        <span className="text-black/60">— {formatCurrency(Number(invoice.discountAmount))}</span>
                                    </div>
                                )}

                                <div className="h-[1px] bg-black/5 my-8" />

                                {Number(invoice.igst) > 0 ? (
                                    <div className="flex justify-between items-baseline text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                        <span>IGST Allocation (18%)</span>
                                        <span>{formatCurrency(Number(invoice.igst))}</span>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-baseline text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                            <span>CGST Allocation (9%)</span>
                                            <span>{formatCurrency(Number(invoice.cgst))}</span>
                                        </div>
                                        <div className="flex justify-between items-baseline text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                            <span>SGST Allocation (9%)</span>
                                            <span>{formatCurrency(Number(invoice.sgst))}</span>
                                        </div>
                                    </div>
                                )}

                                <div className="h-[1px] bg-black/5 my-8" />

                                <div className="flex justify-between items-baseline pt-4">
                                    <span className="text-[10px] font-mono text-black/20 uppercase tracking-[0.4em]">Total Commitment</span>
                                    <span className="text-4xl font-serif italic tracking-tighter text-black">{formatCurrency(Number(invoice.totalAmount))}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* Internal Commentary */}
                {invoice.notes && (
                    <FocusArea title="Internal Commentary" variant="sand">
                        <p className="text-[13px] font-serif italic text-black/60 max-w-2xl leading-relaxed">
                            {invoice.notes}
                        </p>
                    </FocusArea>
                )}
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Financial Instrument Flow // Agency OS
                </p>
                <div className="mt-12 flex justify-center gap-12">
                    <Button
                        variant="ghost"
                        className="text-[9px] font-mono uppercase tracking-widest text-black/20 hover:text-black"
                        onClick={handleDownload}
                    >
                        <Download className="mr-2 h-3 w-3" /> Archive PDF
                    </Button>
                </div>
            </footer>
        </div>
    );
}
