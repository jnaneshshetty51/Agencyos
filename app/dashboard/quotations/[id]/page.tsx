"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Send, CheckCircle, XCircle } from "lucide-react";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import React from 'react';

interface QuotationItem {
    id: string;
    description: string;
    quantity: number;
    rate: number;
    amount: number;
}

interface Quotation {
    id: string;
    quotationNumber: string | null;
    status: string;
    validUntil: string | null;
    clientName: string;
    clientCompany: string | null;
    clientEmail: string | null;
    clientPhone: string | null;
    clientAddress: string | null;
    subtotal: number;
    discountPercent: number;
    discountAmount: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
    igst: number;
    totalAmount: number;
    items: QuotationItem[];
    notes: string | null;
    terms: string | null;
    opportunityId: string;
    createdAt: string;
}

export default function QuotationDetailPage() {
    const router = useRouter();
    const { toast } = useToast();
    const params = useParams();
    const [loading, setLoading] = useState(true);
    const [quotation, setQuotation] = useState<Quotation | null>(null);
    const id = params?.id as string;

    const fetchQuotation = useCallback(async () => {
        try {
            const res = await fetch(`/api/quotations/${id}`);
            if (res.ok) {
                const data = await res.json();
                setQuotation(data);
            } else {
                toast({ variant: "destructive", title: "Error", description: "Failed to load quotation." });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [id, toast]);

    useEffect(() => {
        if (id) fetchQuotation();
    }, [id, fetchQuotation]);

    const handleFinalize = async () => {
        try {
            const res = await fetch(`/api/quotations/${id}/send`, { method: "POST" });
            if (res.ok) {
                toast({ title: "Quotation Finalized", description: "Official number assigned." });
                fetchQuotation();
            } else {
                toast({ variant: "destructive", title: "Error", description: "Failed to finalize quotation." });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const updateStatus = async (status: string) => {
        try {
            const res = await fetch(`/api/quotations/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                toast({ title: `Status Updated`, description: `Quotation is now ${status}.` });
                fetchQuotation();
            }
        } catch (error) {
            console.error(error);
        }
    }

    if (loading) return <div className="p-24 text-center font-mono text-[10px] animate-pulse uppercase tracking-[0.5em]">Synchronizing Proposal Data...</div>;
    if (!quotation) return <div className="p-24 text-center font-serif italic text-black/20 text-xl">Quotation Registry Entry Not Found.</div>;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <div className="flex justify-between items-start mb-16">
                <div>
                    <Button
                        variant="ghost"
                        className="p-0 h-auto hover:bg-transparent text-black/20 hover:text-black transition-colors mb-8 group"
                        onClick={() => router.push(`/dashboard/intake/${quotation.opportunityId}`)}
                    >
                        <ArrowLeft className="mr-2 h-3 w-3 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] uppercase font-mono tracking-widest">Return to Opportunity</span>
                    </Button>
                    <ExecutiveHeader
                        title={quotation.quotationNumber || "Draft Proposal"}
                        subtitle={`Commercial Intent // ${quotation.status}`}
                    />
                </div>

                <div className="mt-12 flex gap-4">
                    <Button variant="outline" className="rounded-none font-mono text-[10px] uppercase tracking-widest h-12 px-8 border-black/10 hover:bg-black/5 transition-all" asChild>
                        <a href={`/api/quotations/${id}/pdf`} target="_blank">
                            <Download className="mr-2 h-3 w-3" /> Download PDF
                        </a>
                    </Button>

                    {quotation.status === "DRAFT" && (
                        <Button
                            onClick={handleFinalize}
                            className="rounded-none bg-black text-white hover:bg-black/90 font-serif italic px-8 h-12 transition-all group shadow-2xl shadow-violet-500/10"
                        >
                            <Send className="mr-2 h-3 w-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> Finalize & Send
                        </Button>
                    )}

                    {quotation.status === "SENT" && (
                        <div className="flex gap-4">
                            <Button variant="outline" className="rounded-none font-mono text-[10px] uppercase tracking-widest h-12 px-8 border-green-200 text-green-700 hover:bg-green-50" onClick={() => updateStatus("ACCEPTED")}>
                                <CheckCircle className="mr-2 h-3 w-3" /> Accept
                            </Button>
                            <Button variant="outline" className="rounded-none font-mono text-[10px] uppercase tracking-widest h-12 px-8 border-red-200 text-red-700 hover:bg-red-50" onClick={() => updateStatus("REJECTED")}>
                                <XCircle className="mr-2 h-3 w-3" /> Reject
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-32">
                <FocusArea title="Transcript Overview" variant="sand">
                    <div className="grid grid-cols-2 gap-24">
                        <div className="space-y-8 border-r border-black/5 pr-12">
                            <div className="space-y-1">
                                <p className="text-[9px] uppercase font-mono text-black/20 tracking-widest">Recipient</p>
                                <p className="text-2xl font-serif italic">{quotation.clientName}</p>
                                {quotation.clientCompany && <p className="text-[11px] font-mono text-black/60 uppercase">{quotation.clientCompany}</p>}
                                <p className="text-[11px] font-light text-black/40 mt-2">{quotation.clientAddress}</p>
                            </div>
                            <div className="flex flex-wrap gap-8">
                                <div className="space-y-1 min-w-[120px]">
                                    <p className="text-[9px] uppercase font-mono text-black/20 tracking-widest">Contact</p>
                                    <p className="text-[11px] text-black/80 truncate max-w-[200px]">{quotation.clientEmail || "-"}</p>
                                    <p className="text-[11px] text-black/80">{quotation.clientPhone || "-"}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] uppercase font-mono text-black/20 tracking-widest">Issued</p>
                                    <p className="text-[11px] font-mono">{format(new Date(quotation.createdAt), "MMM dd, yyyy")}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] uppercase font-mono text-black/20 tracking-widest">Valid Until</p>
                                    <p className={`text-[11px] font-mono ${quotation.validUntil && new Date(quotation.validUntil) < new Date() ? 'text-red-500 font-bold' : ''}`}>
                                        {quotation.validUntil ? format(new Date(quotation.validUntil), "MMM dd, yyyy") : "N/A"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col justify-center items-end">
                            <p className="text-[10px] uppercase font-mono text-black/20 tracking-[0.4em] mb-4">Engagement Magnitude</p>
                            <p className="text-6xl font-serif italic tracking-tighter text-black">{formatCurrency(Number(quotation.totalAmount))}</p>
                            <p className="text-[9px] font-mono text-black/20 uppercase tracking-[0.2em] mt-2 italic">Inclusive of taxes & incentives</p>
                        </div>
                    </div>
                </FocusArea>

                <FocusArea title="Detailed Deliverables" variant="sand">
                    <div className="space-y-12">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-black/10 text-left">
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] w-12">#</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em]">Description</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-16">Qty</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Rate</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Magnitude</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/5">
                                {quotation.items.map((item: QuotationItem, index: number) => (
                                    <tr key={item.id} className="group hover:bg-black/[0.01] transition-colors duration-500">
                                        <td className="py-6 text-[10px] font-mono text-black/20">{(index + 1).toString().padStart(2, '0')}</td>
                                        <td className="py-6 pr-8">
                                            <p className="font-serif italic text-[14px]">{item.description}</p>
                                        </td>
                                        <td className="py-6 text-right font-mono text-[11px] text-black/60">{Number(item.quantity)}</td>
                                        <td className="py-6 text-right font-mono text-[11px] text-black/60">{formatCurrency(Number(item.rate))}</td>
                                        <td className="py-6 text-right text-[13px] font-mono text-black font-bold tracking-tighter">
                                            {formatCurrency(Number(item.amount))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </FocusArea>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                    <FocusArea title="Notes / Scope" variant="sand">
                        <p className="text-[12px] leading-relaxed text-black/70 font-light italic whitespace-pre-wrap">
                            {quotation.notes || "No additional scope notes provided."}
                        </p>
                    </FocusArea>
                    <FocusArea title="Commercial Terms" variant="sand">
                        <p className="text-[12px] leading-relaxed text-black/70 font-light whitespace-pre-wrap">
                            {quotation.terms || "Standard commercial terms apply."}
                        </p>
                    </FocusArea>
                </div>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.8em] uppercase">
                    Commercial Registry Record // Agency OS
                </p>
            </footer>
        </div>
    );
}
