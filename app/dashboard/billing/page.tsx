"use client";

import { useEffect, useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import Link from "next/link";
import { Filter, Plus, Search, ChevronRight } from "lucide-react";
import { ExecutiveHeader } from "@/components/executive/header";
import { MetricSummary } from "@/components/executive/metric-summary";
import { FocusArea } from "@/components/executive/focus-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExpensesRegistry } from "@/components/billing/expenses-registry";

interface Invoice {
    id: string;
    invoiceNumber: string | null;
    invoiceDate: string;
    dueDate: string;
    status: string;
    clientName: string;
    clientCompany: string | null;
    paymentStatus: string;
    totalAmount: number;
    project?: { name: string } | null;
}

export default function AllInvoicesPage() {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<{
        stats: { totalInvoiced: number; totalPaid: number; outstanding: number; overdueCount: number; totalExpenses: number },
        invoices: Invoice[]
    }>({
        stats: { totalInvoiced: 0, totalPaid: 0, outstanding: 0, overdueCount: 0, totalExpenses: 0 },
        invoices: []
    });

    const [filters, setFilters] = useState<{ status: string; projectId: string; client: string }>({
        status: "ALL",
        projectId: "ALL",
        client: "",
    });

    const [projects, setProjects] = useState<Array<{ id: string; name: string }>>([]);

    const fetchData = useCallback(async () => {
        try {
            const res = await fetch("/api/projects");
            if (res.ok) {
                const data = await res.json();
                setProjects(data);
            }
        } catch {
            console.error("Failed to fetch projects");
        }
    }, []);

    const fetchInvoices = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (filters.status !== "ALL") params.append("status", filters.status);
            if (filters.projectId !== "ALL") params.append("projectId", filters.projectId);
            if (filters.client) params.append("clientId", filters.client);
            const res = await fetch(`/api/invoices?${params.toString()}`);
            if (res.ok) {
                const result = (await res.json()) as { stats: { totalInvoiced: number; totalPaid: number; outstanding: number; overdueCount: number; totalExpenses: number }, invoices: Invoice[] };
                setData(result);
            } else {
                toast({ variant: "destructive", title: "Error", description: "Failed to load invoices" });
            }
        } catch (error) {
            console.error("Error fetching invoices:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to load invoices" });
        } finally {
            setLoading(false);
        }
    }, [filters, toast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchInvoices();
        }, 300);
        return () => clearTimeout(timer);
    }, [filters, fetchInvoices]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);
    };

    const getStatusStyle = (status: string, dueDate: string, paymentStatus: string) => {
        const isOverdue = paymentStatus !== "PAID" && new Date() > new Date(dueDate) && status !== "DRAFT";

        if (status === "DRAFT") return "text-black/30 font-light italic";
        if (status === "PAID" || paymentStatus === "PAID") return "text-black font-bold tracking-widest uppercase";
        if (isOverdue) return "text-black font-semibold underline decoration-black/10";
        if (status === "SENT") return "text-black/60 italic font-medium";

        return "text-black/80";
    };

    const getStatusText = (status: string, dueDate: string, paymentStatus: string) => {
        const isOverdue = paymentStatus !== "PAID" && new Date() > new Date(dueDate) && status !== "DRAFT";
        if (status === "PAID" || paymentStatus === "PAID") return "PAID";
        if (isOverdue) return "OVERDUE";
        return status;
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                    Synchronizing Financials...
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Billing" subtitle="Financial liquidity and invoice lifecycle." />

                <div className="mt-12">
                    <Button variant="outline" className="rounded-sm border-black/10 font-serif italic hover:bg-black/5 transition-all duration-500" asChild>
                        <Link href="/dashboard/invoices/new">
                            <Plus className="mr-2 h-3 w-3" /> Issue Invoice
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Financial Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={formatCurrency(data.stats.totalInvoiced)} label="Total Invoiced" subtext="All time volume" variant="sand" />
                <MetricSummary value={formatCurrency(data.stats.totalPaid)} label="Liquidity" subtext="Cash collected" variant="sand" />
                <MetricSummary value={formatCurrency(data.stats.outstanding)} label="Outstanding" subtext="Unpaid receivables" variant="sand" />
                <MetricSummary value={formatCurrency(data.stats.totalExpenses)} label="Expenses" subtext="Agency outflow" variant="sand" />
                <MetricSummary value={formatCurrency(data.stats.totalPaid - data.stats.totalExpenses)} label="Net Profit" subtext="Operational margin" variant="sand" />
            </div>

            <Tabs defaultValue="invoices" className="w-full">
                <TabsList className="bg-transparent border-b border-black/5 w-full justify-start rounded-none h-auto p-0 mb-12">
                    <TabsTrigger
                        value="invoices"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-8 py-4 text-[10px] font-mono tracking-[0.2em] uppercase transition-all"
                    >
                        Invoiced Revenue
                    </TabsTrigger>
                    <TabsTrigger
                        value="expenses"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-8 py-4 text-[10px] font-mono tracking-[0.2em] uppercase transition-all"
                    >
                        Agency Expenses
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="invoices" className="mt-0 outline-none">
                    {/* Invoice Registry */}
                    <div className="space-y-24">
                        <FocusArea title="Invoice Registry" variant="sand">
                            <div className="mb-12 flex flex-col md:flex-row gap-8 items-center border-b border-black/5 pb-8">
                                <div className="flex-1 relative group w-full md:w-auto">
                                    <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-black/10 group-focus-within:text-black/40 transition-colors" />
                                    <input
                                        placeholder="Search Invoice Registry..."
                                        className="w-full bg-transparent pl-8 focus:outline-none text-sm font-serif italic text-black placeholder:text-black/10"
                                        value={filters.client}
                                        onChange={(e) => setFilters(prev => ({ ...prev, client: e.target.value }))}
                                    />
                                </div>

                                <div className="flex gap-4 w-full md:w-auto justify-end">
                                    <Select value={filters.status} onValueChange={(v) => setFilters(prev => ({ ...prev, status: v }))}>
                                        <SelectTrigger className="w-[140px] border-none shadow-none h-auto p-0 text-[10px] uppercase font-mono tracking-widest text-black/40 hover:text-black hover:bg-transparent focus:ring-0">
                                            <div className="flex items-center gap-2">
                                                <Filter className="h-3 w-3" />
                                                <SelectValue placeholder="Status" />
                                            </div>
                                        </SelectTrigger>
                                        <SelectContent className="rounded-none border-black/10">
                                            <SelectItem value="ALL" className="text-[10px] font-mono">ALL STATUS</SelectItem>
                                            <SelectItem value="DRAFT" className="text-[10px] font-mono">DRAFT</SelectItem>
                                            <SelectItem value="SENT" className="text-[10px] font-mono">SENT</SelectItem>
                                            <SelectItem value="PAID" className="text-[10px] font-mono">PAID</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    <Select value={filters.projectId} onValueChange={(v) => setFilters(prev => ({ ...prev, projectId: v }))}>
                                        <SelectTrigger className="w-[180px] border-none shadow-none h-auto p-0 text-[10px] uppercase font-mono tracking-widest text-black/40 hover:text-black hover:bg-transparent focus:ring-0">
                                            <SelectValue placeholder="All Projects" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-none border-black/10">
                                            <SelectItem value="ALL" className="text-[10px] font-mono">ALL PROJECTS</SelectItem>
                                            {projects.map((p) => (
                                                <SelectItem key={p.id} value={p.id} className="text-[10px] font-mono">
                                                    {p.name.toUpperCase()}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-16">
                                {data.invoices.length === 0 ? (
                                    <div className="py-24 text-center">
                                        <p className="text-xl font-serif italic text-black/20">No matching records found in the registry.</p>
                                    </div>
                                ) : (
                                    data.invoices.map((invoice) => (
                                        <div
                                            key={invoice.id}
                                            className="group relative border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700 cursor-pointer"
                                        >
                                            <Link href={`/dashboard/invoices/${invoice.id}`} className="block">
                                                <div className="flex justify-between items-baseline mb-4">
                                                    <div className="flex items-center gap-4">
                                                        <span className="text-[10px] font-mono text-black/20 group-hover:text-black/40 transition-colors">
                                                            {invoice.invoiceNumber || "DRAFT"}
                                                        </span>
                                                        <h3 className="text-2xl font-serif italic tracking-tight text-black group-hover:text-black/70 transition-colors">
                                                            {invoice.clientName}
                                                        </h3>
                                                    </div>

                                                    <div className={`text-[10px] font-mono uppercase tracking-[0.2em] px-3 py-1 ${getStatusStyle(invoice.status, invoice.dueDate, invoice.paymentStatus)}`}>
                                                        {getStatusText(invoice.status, invoice.dueDate, invoice.paymentStatus)}
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                                                    <div className="lg:col-span-9 flex flex-wrap gap-12 items-center text-[11px] uppercase tracking-[0.15em] text-black/40">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[8px] font-mono text-black/20">Identity</span>
                                                            <span className="text-black/60 truncate max-w-[150px]">{invoice.clientCompany || "-"}</span>
                                                        </div>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[8px] font-mono text-black/20">Project Content</span>
                                                            <span className="text-black/60">{invoice.project?.name || "DIRECT REVENUE"}</span>
                                                        </div>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[8px] font-mono text-black/20">Temporal Context</span>
                                                            <span className="text-black font-mono tracking-tighter">
                                                                {format(new Date(invoice.invoiceDate), "MMM dd")} — {format(new Date(invoice.dueDate), "MMM dd")}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[8px] font-mono text-black/20">Magnitude</span>
                                                            <span className="text-black font-mono font-bold tracking-tighter">
                                                                {formatCurrency(Number(invoice.totalAmount))}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="lg:col-span-3 text-right">
                                                        <div className="inline-flex items-center gap-2 group-hover:gap-4 transition-all duration-700">
                                                            <span className="text-[9px] font-mono text-black/20 uppercase tracking-widest">
                                                                View Transcript
                                                            </span>
                                                            <ChevronRight className="h-3 w-3 text-black/10" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    ))
                                )}
                            </div>
                        </FocusArea>
                    </div>
                </TabsContent>

                <TabsContent value="expenses" className="mt-0 outline-none">
                    <ExpensesRegistry projects={projects} />
                </TabsContent>
            </Tabs>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Financial Continuity Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}
