"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Trash2, Plus, Save } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { calculateInvoiceTotals } from "@/lib/invoices/calculations";
import { Textarea } from "@/components/ui/textarea";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { useToast } from "@/hooks/use-toast";

type InvoiceItem = {
    description: string;
    quantity: number;
    rate: number;
};

export default function NewInvoicePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const oppIdFromUrl = searchParams.get("oppId");
    const [loading, setLoading] = useState(false);
    const [nextNumber, setNextNumber] = useState("...");

    // Source Selection
    const [sourceType, setSourceType] = useState<"MANUAL" | "PROJECT" | "OPPORTUNITY">("MANUAL");
    const [selectedSourceId, setSelectedSourceId] = useState<string>("");
    interface SourceItem {
        id: string;
        name?: string;
        title?: string;
        clientName?: string;
        company?: string;
        address?: string;
        email?: string;
        state?: string;
        gstin?: string;
    }
    const [projects, setProjects] = useState<SourceItem[]>([]);
    const [opportunities, setOpportunities] = useState<SourceItem[]>([]);

    // Form State
    const [clientName, setClientName] = useState("");
    const [clientCompany, setClientCompany] = useState("");
    const [clientAddress, setClientAddress] = useState("");
    const [clientState, setClientState] = useState("Karnataka");
    const [clientGSTIN, setClientGSTIN] = useState("");
    const [clientEmail, setClientEmail] = useState("");

    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
    const [dueDate, setDueDate] = useState(
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    );

    const [items, setItems] = useState<InvoiceItem[]>([
        { description: "Professional Services", quantity: 1, rate: 0 }
    ]);
    const [discountPercent, setDiscountPercent] = useState(0);

    // Computed Totals
    const [totals, setTotals] = useState<{
        subtotal: number;
        discountAmount: number;
        taxableAmount: number;
        cgst: number;
        sgst: number;
        igst: number;
        totalAmount: number;
    }>({
        subtotal: 0,
        discountAmount: 0,
        taxableAmount: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalAmount: 0
    });

    useEffect(() => {
        // Fetch next invoice number
        fetch("/api/invoices/next-number")
            .then(res => res.json())
            .then(data => setNextNumber(data.nextNumber));

        // Fetch projects and opportunities for selector
        fetch("/api/projects").then(res => res.json()).then(setProjects);
        fetch("/api/opportunities?stage=APPROVED").then(res => res.json()).then(setOpportunities);

        if (oppIdFromUrl) {
            setSourceType("OPPORTUNITY");
            setSelectedSourceId(oppIdFromUrl);
        }
    }, [oppIdFromUrl]);

    // Handle source change and pre-fill
    useEffect(() => {
        if (sourceType === "MANUAL") return;

        const data = sourceType === "PROJECT"
            ? projects.find(p => p.id === selectedSourceId)
            : opportunities.find(o => o.id === selectedSourceId);

        if (data) {
            setClientName(data.name || data.title || "");
            setClientCompany(data.company || "");
            setClientAddress(data.address || "");
            setClientEmail(data.email || "");
            if (data.state) setClientState(data.state);
            if (data.gstin) setClientGSTIN(data.gstin);
        }
    }, [sourceType, selectedSourceId, projects, opportunities]);

    // Recalculate totals whenever items, discount or state changes
    useEffect(() => {
        const calc = calculateInvoiceTotals(items, discountPercent, clientState);
        setTotals(calc);
    }, [items, discountPercent, clientState]);

    const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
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
        if (!clientName || !clientAddress) {
            toast({ variant: "destructive", title: "Missing Parameters", description: "Identity and Registered Location are required." });
            return;
        }

        setLoading(true);
        try {
            const response = await fetch("/api/invoices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    clientName,
                    clientCompany,
                    clientAddress,
                    clientState,
                    clientGSTIN,
                    clientEmail,
                    invoiceDate,
                    dueDate,
                    items,
                    discountPercent,
                    opportunityId: sourceType === "OPPORTUNITY" ? selectedSourceId : undefined,
                    projectId: sourceType === "PROJECT" ? selectedSourceId : undefined,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                toast({ title: "Invoice Created", description: `Record ${data.invoiceNumber || data.id} instantiated.` });
                router.push(`/dashboard/invoices/${data.id}`);
            } else {
                toast({ variant: "destructive", title: "Instantiate Failed", description: "Failed to create financial record." });
            }
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Network Error", description: "Failed to reach financial core." });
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
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <div>
                    <Button
                        variant="ghost"
                        className="p-0 h-auto hover:bg-transparent text-black/20 hover:text-black transition-colors mb-8 group"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="mr-2 h-3 w-3 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] uppercase font-mono tracking-widest">Return to Ledger</span>
                    </Button>
                    <ExecutiveHeader title="New Invoice" subtitle={`Financial Instantiation // ID: ${nextNumber}`} />
                </div>

                <div className="mt-12">
                    <Button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="rounded-none bg-black text-white hover:bg-black/90 font-serif italic px-12 h-14 transition-all duration-1000 group relative overflow-hidden text-xl"
                    >
                        <span className="relative z-10">{loading ? "Transmitting..." : "Issue Invoice"}</span>
                        <div className="absolute inset-0 bg-orange-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-1000" />
                    </Button>
                </div>
            </div>

            <div className="space-y-32">
                {/* Source Selection */}
                <FocusArea title="Data Source Integration" variant="sand">
                    <div className="grid grid-cols-2 gap-16 items-end">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Canonical Source</Label>
                            <Select value={sourceType} onValueChange={(val: "MANUAL" | "PROJECT" | "OPPORTUNITY") => {
                                setSourceType(val);
                                setSelectedSourceId("");
                            }}>
                                <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-8 text-[11px] font-mono uppercase tracking-widest bg-transparent">
                                    <SelectValue placeholder="Select Source Type" />
                                </SelectTrigger>
                                <SelectContent className="rounded-none border-black/10">
                                    <SelectItem value="MANUAL" className="text-[10px] font-mono">MANUAL ENTRY</SelectItem>
                                    <SelectItem value="PROJECT" className="text-[10px] font-mono">EXISTING PROJECT</SelectItem>
                                    <SelectItem value="OPPORTUNITY" className="text-[10px] font-mono">APPROVED OPPORTUNITY</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {sourceType !== "MANUAL" && (
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Entity selection</Label>
                                <Select value={selectedSourceId} onValueChange={setSelectedSourceId}>
                                    <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-8 text-[11px] font-mono uppercase tracking-widest bg-transparent">
                                        <SelectValue placeholder={`Choose ${sourceType.toLowerCase()}...`} />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-none border-black/10">
                                        {(sourceType === "PROJECT" ? projects : opportunities).map(item => (
                                            <SelectItem key={item.id} value={item.id} className="text-[10px] font-mono">
                                                {(item.name || item.title || "").toUpperCase()} {item.company ? `— ${item.company.toUpperCase()}` : ""}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </FocusArea>

                {/* Recipient Identity */}
                <FocusArea title="Recipient Identity" variant="sand">
                    <div className="grid grid-cols-2 gap-16">
                        <div className="space-y-8">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Canonical Name</Label>
                                <Input
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 h-8"
                                    placeholder="Entity Name"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Legal Entity</Label>
                                <Input
                                    value={clientCompany}
                                    onChange={(e) => setClientCompany(e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                    placeholder="Company Context"
                                />
                            </div>
                        </div>
                        <div className="space-y-8">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Fiscal Identity (GSTIN)</Label>
                                <Input
                                    value={clientGSTIN}
                                    onChange={(e) => setClientGSTIN(e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                    placeholder="29XXXXX..."
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Direct Contact</Label>
                                <Input
                                    value={clientEmail}
                                    onChange={(e) => setClientEmail(e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                    placeholder="delivery@entity.com"
                                />
                            </div>
                        </div>
                        <div className="col-span-2 grid grid-cols-2 gap-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Registered Location</Label>
                                <Textarea
                                    value={clientAddress}
                                    onChange={(e) => setClientAddress(e.target.value)}
                                    rows={3}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                                    placeholder="Detailed Address..."
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Fiscal jurisdiction (State)</Label>
                                <Select value={clientState} onValueChange={setClientState}>
                                    <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-8 text-[11px] font-mono uppercase tracking-widest bg-transparent">
                                        <SelectValue placeholder="Select Jurisdiction" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-none border-black/10">
                                        <SelectItem value="Karnataka" className="text-[10px] font-mono uppercase">KARNATAKA (CGST+SGST)</SelectItem>
                                        <SelectItem value="Other" className="text-[10px] font-mono uppercase">OTHER STATE (IGST)</SelectItem>
                                        <SelectItem value="Maharashtra" className="text-[10px] font-mono uppercase">MAHARASHTRA</SelectItem>
                                        <SelectItem value="Delhi" className="text-[10px] font-mono uppercase">DELHI</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* Temporal Context */}
                <FocusArea title="Temporal Context" variant="sand">
                    <div className="grid grid-cols-2 gap-16 text-black">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Issue Date</Label>
                            <Input
                                type="date"
                                value={invoiceDate}
                                onChange={(e) => setInvoiceDate(e.target.value)}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Settlement Deadline (Due Date)</Label>
                            <Input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                            />
                        </div>
                    </div>
                </FocusArea>

                {/* Line Item Registry */}
                <FocusArea title="Line Item Registry" variant="sand">
                    <div className="space-y-12">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-black/10 text-left">
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] w-12">#</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em]">Transcript / Description</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-16">Qty</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Rate (₹)</th>
                                    <th className="pb-6 text-[8px] font-mono text-black/20 uppercase tracking-[0.4em] text-right w-32">Magnitude (₹)</th>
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
                                                placeholder="Service Transcript..."
                                            />
                                        </td>
                                        <td className="py-6">
                                            <Input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                                className="rounded-none border-0 border-b border-black/5 bg-transparent focus-visible:ring-0 focus-visible:border-black/20 transition-all font-mono py-0 h-8 text-[11px] text-right"
                                            />
                                        </td>
                                        <td className="py-6">
                                            <Input
                                                type="number"
                                                min="0"
                                                value={item.rate}
                                                onChange={(e) => updateItem(index, 'rate', e.target.value)}
                                                className="rounded-none border-0 border-b border-black/5 bg-transparent focus-visible:ring-0 focus-visible:border-black/20 transition-all font-mono py-0 h-8 text-[11px] text-right"
                                            />
                                        </td>
                                        <td className="py-6 text-right text-[13px] font-mono text-black font-bold tracking-tighter">
                                            {formatCurrency(item.quantity * item.rate)}
                                        </td>
                                        <td className="py-6 text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeItem(index)}
                                                className="h-6 w-6 text-black/10 hover:text-black/40"
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <Button variant="ghost" className="text-[10px] font-mono uppercase tracking-widest text-black/20 hover:text-black mt-4 group" onClick={addItem}>
                            <Plus className="h-3 w-3 mr-2 group-hover:rotate-90 transition-transform" /> Add registry entry
                        </Button>
                    </div>
                </FocusArea>

                {/* Financial Magnitude */}
                <FocusArea title="Financial Magnitude" variant="sand">
                    <div className="flex justify-end">
                        <div className="w-80 space-y-6">
                            <div className="flex justify-between items-baseline text-[11px] font-serif italic text-black/40">
                                <span>Gross Registry Volume</span>
                                <span className="font-mono text-black/60">{formatCurrency(totals.subtotal)}</span>
                            </div>

                            <div className="flex justify-between items-center gap-12">
                                <span className="text-[10px] uppercase font-mono text-black/30 tracking-widest">Efficiency Offset (%)</span>
                                <div className="flex-1 border-b border-black/10">
                                    <Input
                                        className="h-8 border-0 focus-visible:ring-0 font-mono text-sm text-right bg-transparent p-0"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={discountPercent}
                                        onChange={(e) => setDiscountPercent(Number(e.target.value))}
                                    />
                                </div>
                            </div>

                            <div className="h-[1px] bg-black/5 my-8" />

                            <div className="flex justify-between items-baseline text-[11px] font-serif italic text-black/40">
                                <span>Taxable Magnitude</span>
                                <span className="font-mono text-black/60">{formatCurrency(totals.taxableAmount)}</span>
                            </div>

                            {totals.igst > 0 ? (
                                <div className="flex justify-between items-baseline text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                    <span>IGST Allocation (18%)</span>
                                    <span>{formatCurrency(totals.igst)}</span>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-baseline text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                        <span>CGST Allocation (9%)</span>
                                        <span>{formatCurrency(totals.cgst)}</span>
                                    </div>
                                    <div className="flex justify-between items-baseline text-[10px] font-mono text-black/30 tracking-widest uppercase">
                                        <span>SGST Allocation (9%)</span>
                                        <span>{formatCurrency(totals.sgst)}</span>
                                    </div>
                                </div>
                            )}

                            <div className="h-[1px] bg-black/5 my-8" />

                            <div className="flex justify-between items-baseline pt-4">
                                <span className="text-[10px] font-mono text-black/20 uppercase tracking-[0.4em]">Total Commitment</span>
                                <span className="text-4xl font-serif italic tracking-tighter text-black">{formatCurrency(totals.totalAmount)}</span>
                            </div>
                        </div>
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.8em] uppercase">
                    Financial Instrument Draft // Agency OS
                </p>
            </footer>

            <div className="fixed bottom-12 right-12">
                <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="rounded-full bg-black text-white hover:bg-black/90 font-serif italic h-16 w-16 shadow-2xl flex flex-col items-center justify-center p-0 gap-1 group"
                >
                    <Save className="h-5 w-5 group-hover:scale-110 transition-transform" />
                </Button>
            </div>
        </div>
    );
}
