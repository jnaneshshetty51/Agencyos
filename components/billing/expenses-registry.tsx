"use client";

import { useEffect, useState, useCallback } from "react";
import { format } from "date-fns";
import { Filter, Plus, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FocusArea } from "@/components/executive/focus-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface Expense {
    id: string;
    amount: number | string;
    date: string;
    description: string;
    category: string;
    status: string;
    vendor?: { name: string };
    project?: { name: string };
    createdBy: { name: string };
}

interface Vendor {
    id: string;
    name: string;
    category?: string;
}

interface Project {
    id: string;
    name: string;
}

export function ExpensesRegistry({ projects }: { projects: Project[] }) {
    const { toast } = useToast();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [filters, setFilters] = useState({
        category: "ALL",
        projectId: "ALL",
        search: "",
    });

    const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
    const [newExpense, setNewExpense] = useState({
        amount: "",
        description: "",
        category: "OTHER",
        date: new Date().toISOString().split('T')[0],
        vendorId: "NONE",
        projectId: "NONE",
    });

    const fetchExpenses = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (filters.category !== "ALL") params.append("category", filters.category);
            if (filters.projectId !== "ALL") params.append("projectId", filters.projectId);

            const res = await fetch(`/api/expenses?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setExpenses(data);
            }
        } catch {
            console.error("Failed to fetch expenses");
        }
    }, [filters.category, filters.projectId]);

    const fetchVendors = useCallback(async () => {
        try {
            const res = await fetch("/api/vendors");
            if (res.ok) {
                const data = await res.json();
                setVendors(data);
            }
        } catch {
            console.error("Failed to fetch vendors");
        }
    }, []);

    useEffect(() => {
        fetchExpenses();
        fetchVendors();
    }, [fetchExpenses, fetchVendors]);

    const handleAddExpense = async () => {
        try {
            const res = await fetch("/api/expenses", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...newExpense,
                    amount: Number(newExpense.amount),
                    vendorId: newExpense.vendorId === "NONE" ? null : newExpense.vendorId,
                    projectId: newExpense.projectId === "NONE" ? null : newExpense.projectId,
                }),
            });

            if (res.ok) {
                toast({ title: "Expense Recorded", description: "Financial outflow has been logged." });
                setIsAddExpenseOpen(false);
                fetchExpenses();
            } else {
                toast({ variant: "destructive", title: "Error", description: "Failed to record expense" });
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "An unexpected error occurred" });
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
        <FocusArea title="Expense Ledger" variant="sand">
            <div className="mb-12 flex flex-col md:flex-row gap-8 items-center border-b border-black/5 pb-8">
                <div className="flex-1 relative group w-full md:w-auto">
                    <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-black/10 group-focus-within:text-black/40 transition-colors" />
                    <input
                        placeholder="Search Cost Ledger..."
                        className="w-full bg-transparent pl-8 focus:outline-none text-sm font-serif italic text-black placeholder:text-black/10"
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    />
                </div>

                <div className="flex gap-4 w-full md:w-auto justify-end">
                    <Select value={filters.category} onValueChange={(v) => setFilters(prev => ({ ...prev, category: v }))}>
                        <SelectTrigger className="w-[140px] border-none shadow-none h-auto p-0 text-[10px] uppercase font-mono tracking-widest text-black/40 hover:text-black hover:bg-transparent focus:ring-0">
                            <div className="flex items-center gap-2">
                                <Filter className="h-3 w-3" />
                                <SelectValue placeholder="Category" />
                            </div>
                        </SelectTrigger>
                        <SelectContent className="rounded-none border-black/10 text-[10px] font-mono">
                            <SelectItem value="ALL">ALL CATEGORIES</SelectItem>
                            <SelectItem value="SOFTWARE">SOFTWARE</SelectItem>
                            <SelectItem value="VENDOR">VENDOR</SelectItem>
                            <SelectItem value="TRAVEL">TRAVEL</SelectItem>
                            <SelectItem value="MARKETING">MARKETING</SelectItem>
                            <SelectItem value="OFFICE">OFFICE</SelectItem>
                            <SelectItem value="SALARY">SALARY</SelectItem>
                            <SelectItem value="OTHER">OTHER</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={filters.projectId} onValueChange={(v) => setFilters(prev => ({ ...prev, projectId: v }))}>
                        <SelectTrigger className="w-[180px] border-none shadow-none h-auto p-0 text-[10px] uppercase font-mono tracking-widest text-black/40 hover:text-black hover:bg-transparent focus:ring-0">
                            <SelectValue placeholder="All Projects" />
                        </SelectTrigger>
                        <SelectContent className="rounded-none border-black/10 text-[10px] font-mono">
                            <SelectItem value="ALL">ALL PROJECTS</SelectItem>
                            {projects.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                    {p.name.toUpperCase()}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Dialog open={isAddExpenseOpen} onOpenChange={setIsAddExpenseOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="h-8 rounded-none border-black/10 text-[10px] font-mono uppercase tracking-widest hover:bg-black hover:text-white transition-all duration-500">
                                <Plus className="mr-2 h-3 w-3" /> Log Expense
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md bg-[#FAF9F6] border-black/10 rounded-none selection:bg-black/5">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-serif italic tracking-tight text-sand-accent">Log Financial Outflow</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-8 py-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Magnitude (INR)</label>
                                    <Input
                                        type="number"
                                        placeholder="0.00"
                                        className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus-visible:ring-0 focus-visible:border-black transition-colors font-mono"
                                        value={newExpense.amount}
                                        onChange={(e) => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Narrative</label>
                                    <Input
                                        placeholder="Description of outflow..."
                                        className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus-visible:ring-0 focus-visible:border-black transition-colors font-serif italic"
                                        value={newExpense.description}
                                        onChange={(e) => setNewExpense(prev => ({ ...prev, description: e.target.value }))}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Classification</label>
                                        <Select value={newExpense.category} onValueChange={(v) => setNewExpense(prev => ({ ...prev, category: v }))}>
                                            <SelectTrigger className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus:ring-0 p-0 text-[10px] font-mono">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="font-mono text-[10px] rounded-none">
                                                <SelectItem value="SOFTWARE">SOFTWARE</SelectItem>
                                                <SelectItem value="VENDOR">VENDOR</SelectItem>
                                                <SelectItem value="TRAVEL">TRAVEL</SelectItem>
                                                <SelectItem value="MARKETING">MARKETING</SelectItem>
                                                <SelectItem value="OFFICE">OFFICE</SelectItem>
                                                <SelectItem value="SALARY">SALARY</SelectItem>
                                                <SelectItem value="OTHER">OTHER</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Temporal Marker</label>
                                        <Input
                                            type="date"
                                            className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus-visible:ring-0 focus-visible:border-black transition-colors font-mono text-[10px]"
                                            value={newExpense.date}
                                            onChange={(e) => setNewExpense(prev => ({ ...prev, date: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">External Entity (Vendor)</label>
                                        <Select value={newExpense.vendorId} onValueChange={(v) => setNewExpense(prev => ({ ...prev, vendorId: v }))}>
                                            <SelectTrigger className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus:ring-0 p-0 text-[10px] font-mono">
                                                <SelectValue placeholder="Internal/Direct" />
                                            </SelectTrigger>
                                            <SelectContent className="font-mono text-[10px] rounded-none">
                                                <SelectItem value="NONE">DIRECT/INTERNAL</SelectItem>
                                                {vendors.map(v => (
                                                    <SelectItem key={v.id} value={v.id}>{v.name.toUpperCase()}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Infrastructure Association</label>
                                        <Select value={newExpense.projectId} onValueChange={(v) => setNewExpense(prev => ({ ...prev, projectId: v }))}>
                                            <SelectTrigger className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus:ring-0 p-0 text-[10px] font-mono">
                                                <SelectValue placeholder="Overhead" />
                                            </SelectTrigger>
                                            <SelectContent className="font-mono text-[10px] rounded-none">
                                                <SelectItem value="NONE">OVERHEAD/GENERAL</SelectItem>
                                                {projects.map(p => (
                                                    <SelectItem key={p.id} value={p.id}>{p.name.toUpperCase()}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <Button
                                    className="w-full bg-black text-white hover:bg-black/80 rounded-none font-serif italic py-6 mt-8"
                                    onClick={handleAddExpense}
                                >
                                    Confirm Outflow
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="space-y-16">
                {expenses.length === 0 ? (
                    <div className="py-24 text-center">
                        <p className="text-xl font-serif italic text-black/20">Financial ledger is clear.</p>
                    </div>
                ) : (
                    expenses.map((expense) => (
                        <div
                            key={expense.id}
                            className="group relative border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700"
                        >
                            <div className="flex justify-between items-baseline mb-4">
                                <div className="flex items-center gap-4">
                                    <span className="text-[10px] font-mono text-black/20 group-hover:text-black/40 transition-colors uppercase">
                                        {expense.category}
                                    </span>
                                    <h3 className="text-2xl font-serif italic tracking-tight text-black group-hover:text-black/70 transition-colors">
                                        {expense.description}
                                    </h3>
                                </div>

                                <div className={`text-[10px] font-mono uppercase tracking-[0.2em] px-3 py-1 text-black/40`}>
                                    {expense.status}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                                <div className="lg:col-span-12 flex flex-wrap gap-12 items-center text-[11px] uppercase tracking-[0.15em] text-black/40">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[8px] font-mono text-black/20">Recipient</span>
                                        <span className="text-black/60">{expense.vendor?.name || "DIRECT/INTERNAL"}</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[8px] font-mono text-black/20">Allocation</span>
                                        <span className="text-black/60">{expense.project?.name || "OVERHEAD"}</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[8px] font-mono text-black/20">Temporal Marker</span>
                                        <span className="text-black font-mono tracking-tighter">
                                            {format(new Date(expense.date), "MMM dd, yyyy")}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[8px] font-mono text-black/20">Magnitude</span>
                                        <span className="text-black font-mono font-bold tracking-tighter">
                                            {formatCurrency(Number(expense.amount))}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[8px] font-mono text-black/20">Authorized By</span>
                                        <span className="text-black/60">{expense.createdBy.name}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </FocusArea>
    );
}
