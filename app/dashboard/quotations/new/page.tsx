"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateQuotationTotals } from "@/lib/quotations/calculations";
import { Textarea } from "@/components/ui/textarea";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { ArrowLeft, Trash2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type QuotationItem = {
    description: string;
    quantity: number;
    rate: number;
};

function NewQuotationContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const oppIdFromUrl = searchParams.get("opportunityId");

    const [loading, setLoading] = useState(false);

    // Form State
    const [clientName, setClientName] = useState("");
    const [clientCompany, setClientCompany] = useState("");
    const [clientAddress, setClientAddress] = useState("");
    const [clientState, setClientState] = useState("Karnataka");
    const [clientEmail, setClientEmail] = useState("");
    const [clientPhone, setClientPhone] = useState("");

    const [validUntil, setValidUntil] = useState(
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    );

    const [items, setItems] = useState<QuotationItem[]>([
        { description: "Strategic Creative Solution", quantity: 1, rate: 0 }
    ]);
    const [discountPercent, setDiscountPercent] = useState(0);
    const [notes, setNotes] = useState("");
    const [terms, setTerms] = useState("");

    const [totals, setTotals] = useState({
        subtotal: 0,
        discountAmount: 0,
        taxableAmount: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalAmount: 0
    });

    useEffect(() => {
        if (oppIdFromUrl) {
            fetch(`/api/opportunities/${oppIdFromUrl}`)
                .then(res => res.json())
                .then(data => {
                    setClientName(data.name || "");
                    setClientCompany(data.company || "");
                    setClientAddress(data.address || "");
                    setClientEmail(data.email || "");
                    setClientPhone(data.phone || "");
                    if (data.state) setClientState(data.state);
                });
        }
    }, [oppIdFromUrl]);

    useEffect(() => {
        const calc = calculateQuotationTotals(items, discountPercent, clientState);
        setTotals(calc);
    }, [items, discountPercent, clientState]);

    const updateItem = (index: number, field: keyof QuotationItem, value: string | number) => {
        const newItems = [...items];
        newItems[index] = {
            ...newItems[index],
            [field]: field === 'description' ? value : Number(value)
        };
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { description: "", quantity: 1, rate: 0 }]);
    };

    const removeItem = (index: number) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const handleSubmit = async () => {
        if (!clientName) {
            toast({ variant: "destructive", title: "Missing Identity", description: "Recipient name is required." });
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`/api/opportunities/${oppIdFromUrl}/quotations`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    clientName,
                    clientCompany,
                    clientAddress,
                    clientEmail,
                    clientPhone,
                    clientState,
                    validUntil,
                    items,
                    discountPercent,
                    notes,
                    terms
                }),
            });

            if (response.ok) {
                const data = await response.json();
                toast({ title: "Quotation Generated", description: "Proposal draft initiated." });
                router.push(`/dashboard/quotations/${data.id}`);
            } else {
                toast({ variant: "destructive", title: "Error", description: "Failed to create quotation draft." });
            }
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Network Error", description: "Failed to reach servers." });
        } finally {
            setLoading(false);
        }
    };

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
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="mr-2 h-3 w-3 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] uppercase font-mono tracking-widest">Return to Opportunity</span>
                    </Button>
                    <ExecutiveHeader title="New Quotation" subtitle="Commercial Proposal Instantiation" />
                </div>

                <div className="mt-12">
                    <Button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="rounded-none bg-black text-white hover:bg-black/90 font-serif italic px-12 h-14 transition-all duration-1000 group relative overflow-hidden text-xl"
                    >
                        <span className="relative z-10">{loading ? "Drafting..." : "Generate Proposal"}</span>
                        <div className="absolute inset-0 bg-violet-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-1000" />
                    </Button>
                </div>
            </div>

            <div className="space-y-32">
                <FocusArea title="Recipient Context" variant="sand">
                    <div className="grid grid-cols-2 gap-16">
                        <div className="space-y-8">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Client Name</Label>
                                <Input
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 h-8"
                                    placeholder="Entity Name"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Company (Optional)</Label>
                                <Input
                                    value={clientCompany}
                                    onChange={(e) => setClientCompany(e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                    placeholder="Legal Entity"
                                />
                            </div>
                        </div>
                        <div className="space-y-8">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Client Email</Label>
                                <Input
                                    value={clientEmail}
                                    onChange={(e) => setClientEmail(e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                    placeholder="client@email.com"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Client Phone</Label>
                                <Input
                                    value={clientPhone}
                                    onChange={(e) => setClientPhone(e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                    placeholder="+91..."
                                />
                            </div>
                        </div>
                        <div className="col-span-2 grid grid-cols-2 gap-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Address</Label>
                                <Textarea
                                    value={clientAddress}
                                    onChange={(e) => setClientAddress(e.target.value)}
                                    rows={2}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">State / Jurisdiction</Label>
                                <Select value={clientState} onValueChange={setClientState}>
                                    <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-8 text-[11px] font-mono uppercase tracking-widest bg-transparent">
                                        <SelectValue placeholder="Select State" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-none border-black/10">
                                        <SelectItem value="Karnataka" className="text-[10px] font-mono uppercase">KARNATAKA (CGST+SGST)</SelectItem>
                                        <SelectItem value="Other" className="text-[10px] font-mono uppercase">OTHER STATE (IGST)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                <FocusArea title="Proposal Constraints" variant="sand">
                    <div className="grid grid-cols-2 gap-16">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Validity Deadline</Label>
                            <Input
                                type="date"
                                value={validUntil}
                                onChange={(e) => setValidUntil(e.target.value)}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                            />
                        </div>
                    </div>
                </FocusArea>

                <FocusArea title="Deliverable Inventory" variant="sand">
                    <div className="space-y-12">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-black/10 text-left">
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] w-12">#</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em]">Transcript</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-16">Qty</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Rate (₹)</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Amount (₹)</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/5">
                                {items.map((item, index) => (
                                    <tr key={index} className="group hover:bg-black/[0.01] transition-colors duration-500">
                                        <td className="py-6 text-[10px] font-mono text-black/20">{index + 1 < 10 ? `0${index + 1}` : index + 1}</td>
                                        <td className="py-6 pr-8">
                                            <Input
                                                value={item.description}
                                                onChange={(e) => updateItem(index, 'description', e.target.value)}
                                                className="rounded-none border-0 border-b border-black/5 bg-transparent focus-visible:ring-0 focus-visible:border-black/20 transition-all font-serif italic py-0 h-8 text-[13px]"
                                            />
                                        </td>
                                        <td className="py-6">
                                            <Input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                                className="rounded-none border-0 border-b border-black/5 bg-transparent focus-visible:ring-0 focus-visible:border-black/20 transition-all font-mono py-0 h-8 text-[11px] text-right"
                                            />
                                        </td>
                                        <td className="py-6">
                                            <Input
                                                type="number"
                                                value={item.rate}
                                                onChange={(e) => updateItem(index, 'rate', e.target.value)}
                                                className="rounded-none border-0 border-b border-black/5 bg-transparent focus-visible:ring-0 focus-visible:border-black/20 transition-all font-mono py-0 h-8 text-[11px] text-right"
                                            />
                                        </td>
                                        <td className="py-6 text-right text-[13px] font-mono text-black font-bold tracking-tighter">
                                            {formatCurrency(item.quantity * item.rate)}
                                        </td>
                                        <td className="py-6 text-right">
                                            <Button variant="ghost" size="icon" onClick={() => removeItem(index)} className="h-6 w-6 text-black/10 hover:text-black/40">
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <Button variant="ghost" className="text-[10px] font-mono uppercase tracking-widest text-black/20 hover:text-black mt-4 group" onClick={addItem}>
                            <Plus className="h-3 w-3 mr-2 group-hover:rotate-90 transition-transform" /> Add inventory item
                        </Button>
                    </div>
                </FocusArea>

                <FocusArea title="Commercial Magnitude" variant="sand">
                    <div className="flex justify-end">
                        <div className="w-80 space-y-6">
                            <div className="flex justify-between items-baseline text-[11px] font-serif italic text-black/40">
                                <span>Gross Inventory Volume</span>
                                <span className="font-mono text-black/60">{formatCurrency(totals.subtotal)}</span>
                            </div>
                            <div className="flex justify-between items-center gap-12">
                                <span className="text-[10px] uppercase font-mono text-black/30 tracking-widest">Client Benefit (%)</span>
                                <div className="flex-1 border-b border-black/10">
                                    <Input
                                        className="h-8 border-0 focus-visible:ring-0 font-mono text-sm text-right bg-transparent p-0"
                                        type="number"
                                        value={discountPercent}
                                        onChange={(e) => setDiscountPercent(Number(e.target.value))}
                                    />
                                </div>
                            </div>
                            <div className="h-[1px] bg-black/5 my-8" />
                            <div className="flex justify-between items-baseline pt-4">
                                <span className="text-[10px] font-mono text-black/20 uppercase tracking-[0.4em]">Total Commitment</span>
                                <span className="text-4xl font-serif italic tracking-tighter text-black">{formatCurrency(totals.totalAmount)}</span>
                            </div>
                            <p className="text-[9px] font-mono text-black/20 uppercase text-right tracking-widest mt-2 block italic">Inclusive of estimated taxes (GST 18%)</p>
                        </div>
                    </div>
                </FocusArea>

                <FocusArea title="Scope & Specifics" variant="sand">
                    <div className="grid grid-cols-2 gap-16">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Internal Notes / Detailed Scope</Label>
                            <Textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                rows={4}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Commercial Terms</Label>
                            <Textarea
                                value={terms}
                                onChange={(e) => setTerms(e.target.value)}
                                rows={4}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                            />
                        </div>
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.8em] uppercase">
                    Commercial Proposal Draft // Agency OS
                </p>
            </footer>

            <div className="fixed bottom-12 right-12">
                <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="rounded-full bg-black text-white hover:bg-black/90 font-serif italic h-16 w-16 shadow-2xl flex flex-col items-center justify-center p-0 gap-1 group shadow-violet-500/20"
                >
                    <Plus className="h-5 w-5 group-hover:scale-110 transition-transform" />
                </Button>
            </div>
        </div>
    );
}

export default function NewQuotationPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <NewQuotationContent />
        </Suspense>
    );
}
