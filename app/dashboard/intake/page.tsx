"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Filter, ChevronRight, Search, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ExecutiveHeader } from "@/components/executive/header";
import { MetricSummary } from "@/components/executive/metric-summary";
import { FocusArea } from "@/components/executive/focus-area";

type Opportunity = {
    id: string;
    name: string;
    email: string;
    serviceInterest: string;
    stage: string;
    budgetRange: string | null;
    updatedAt: string;
    owner: {
        id: string;
        name: string;
    };
};

type Stats = {
    newThisWeek: number;
    qualified: number;
    converted: number;
    lost: number;
};

export default function IntakePage() {
    const router = useRouter();
    const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    const [stageFilter, setStageFilter] = useState<string | null>(null);
    const [serviceFilter, setServiceFilter] = useState<string | null>(null);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        source: "",
        serviceInterest: "WEBSITE",
    });

    useEffect(() => {
        fetchData();
    }, [stageFilter, serviceFilter]);

    const fetchData = async () => {
        try {
            const params = new URLSearchParams();
            if (stageFilter) params.append("stage", stageFilter);
            if (serviceFilter) params.append("service", serviceFilter);

            const [oppsRes, statsRes] = await Promise.all([
                fetch(`/api/opportunities?${params.toString()}`),
                fetch("/api/opportunities/stats"),
            ]);

            if (oppsRes.ok) setOpportunities(await oppsRes.json());
            if (statsRes.ok) setStats(await statsRes.json());
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const { toast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const response = await fetch("/api/opportunities", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                toast({ title: "Success", description: "Opportunity created" });
                await fetchData();
                setDialogOpen(false);
                setFormData({
                    name: "",
                    email: "",
                    phone: "",
                    source: "",
                    serviceInterest: "WEBSITE",
                });
            } else {
                const errorData = await response.json();
                toast({ variant: "destructive", title: "Error", description: errorData.error || "Failed to create opportunity" });
            }
        } catch (error) {
            console.error("Error creating opportunity:", error);
            toast({ variant: "destructive", title: "Error", description: "Network error occurred" });
        }
    };

    const handleStageChange = async (id: string, newStage: string) => {
        try {
            const response = await fetch(`/api/opportunities/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ stage: newStage }),
            });

            if (response.ok) {
                toast({ title: "Stage Updated", description: "Opportunity moved to " + newStage });
                await fetchData();
            } else {
                const error = await response.json();
                toast({ variant: "destructive", title: "Error", description: error.error || "Failed to update stage" });
            }
        } catch (error) {
            console.error("Error updating stage:", error);
            toast({ variant: "destructive", title: "Error", description: "Network error occurred" });
        }
    };

    const getStageStyle = (stage: string) => {
        switch (stage) {
            case "NEW": return "text-black font-medium";
            case "CONTACTED": return "text-black/60 italic";
            case "QUALIFIED": return "text-black/80 font-mono underline decoration-black/10";
            case "APPROVED": return "text-black font-bold uppercase tracking-widest";
            case "CONVERTED": return "text-black/30 line-through font-light";
            case "LOST": return "text-black/20 font-light italic";
            default: return "text-black/50";
        }
    };

    const formatBudgetRange = (range: string | null) => {
        if (!range) return "—";
        return range.replace(/_/g, " ").replace("RANGE ", "$").replace("K", "k");
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                    Synchronizing Pipeline...
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Intake" subtitle="Situational capture and opportunity triage." />

                <div className="mt-12 flex items-center gap-4">
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="rounded-sm border-black/10 font-serif italic hover:bg-black/5 transition-all duration-500">
                                <Plus className="mr-2 h-3 w-3" /> Initiate Capture
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-xl rounded-none border-black/5 shadow-2xl bg-white p-0 overflow-hidden">
                            <div className="bg-emerald-50/30 p-12 border-b border-black/5">
                                <DialogHeader className="space-y-4">
                                    <DialogTitle className="text-4xl font-serif italic tracking-tight text-emerald-900/80">
                                        Rapid Capture
                                    </DialogTitle>
                                    <DialogDescription className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-900/40">
                                        Intake Lite // Execution Priority
                                    </DialogDescription>
                                </DialogHeader>
                            </div>
                            <form onSubmit={handleSubmit} className="p-12 space-y-12 bg-white">
                                <div className="space-y-12">
                                    <div className="space-y-4">
                                        <Label htmlFor="name" className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">
                                            Context Name
                                        </Label>
                                        <Input
                                            id="name"
                                            className="text-xl font-serif italic border-0 border-b border-black/10 rounded-none px-0 focus-visible:ring-0 focus-visible:border-black transition-all duration-700 placeholder:text-black/10 h-auto"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="Enter entity name..."
                                            required
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <Label htmlFor="email" className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">
                                            Continuity Email
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            className="font-mono text-sm border-0 border-b border-black/10 rounded-none px-0 focus-visible:ring-0 focus-visible:border-black transition-all duration-700 placeholder:text-black/10 h-auto"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="contact@entity.com"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-12">
                                        <div className="space-y-4">
                                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">
                                                Service Flow
                                            </Label>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="w-full justify-between rounded-none border-b border-black/10 px-0 h-10 font-mono text-[11px] uppercase tracking-widest hover:bg-transparent">
                                                        {formData.serviceInterest}
                                                        <ChevronDown className="h-3 w-3 opacity-20" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="start" className="rounded-none border-black/5 min-w-[200px]">
                                                    {["WEBSITE", "APP", "MARKETING", "BRANDING", "CONSULTING"].map((s) => (
                                                        <DropdownMenuItem key={s} className="text-[10px] font-mono tracking-wider py-3" onClick={() => setFormData({ ...formData, serviceInterest: s })}>
                                                            {s}
                                                        </DropdownMenuItem>
                                                    ))}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                        <div className="space-y-4">
                                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">
                                                Channel Source
                                            </Label>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="w-full justify-between rounded-none border-b border-black/10 px-0 h-10 font-mono text-[11px] uppercase tracking-widest hover:bg-transparent">
                                                        {formData.source || "SELECT SOURCE"}
                                                        <ChevronDown className="h-3 w-3 opacity-20" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="start" className="rounded-none border-black/5 min-w-[200px]">
                                                    {["REFERRAL", "WEBSITE", "SOCIAL_MEDIA", "COLD_OUTREACH"].map((s) => (
                                                        <DropdownMenuItem key={s} className="text-[10px] font-mono tracking-wider py-3" onClick={() => setFormData({ ...formData, source: s })}>
                                                            {s.replace("_", " ")}
                                                        </DropdownMenuItem>
                                                    ))}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter className="pt-8">
                                    <Button
                                        type="submit"
                                        className="w-full bg-black hover:bg-black/90 text-white rounded-none py-8 font-serif italic text-xl transition-all duration-1000 group relative overflow-hidden"
                                    >
                                        <span className="relative z-10">Commit Opportunity</span>
                                        <div className="absolute inset-0 bg-emerald-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-1000" />
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={stats?.newThisWeek.toString() || "0"} label="New Intent" subtext="Captured this week" variant="sage" />
                <MetricSummary value={stats?.qualified.toString() || "0"} label="Qualified" subtext="Strategic alignment" variant="sage" />
                <MetricSummary value={stats?.converted.toString() || "0"} label="Converted" subtext="Success rate focus" variant="sage" />
                <MetricSummary value={stats?.lost.toString() || "0"} label="Lost Flow" subtext="Opportunity attrition" variant="sage" />
            </div>

            {/* Pipeline Registry */}
            <div className="space-y-24">
                <FocusArea title="Situational Registry" variant="sage">
                    <div className="mb-12 flex gap-8 items-center border-b border-black/5 pb-8">
                        <div className="flex-1 relative group">
                            <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-black/10 group-focus-within:text-black/40 transition-colors" />
                            <input
                                placeholder="Search Situational Registry..."
                                className="w-full bg-transparent pl-8 focus:outline-none text-sm font-serif italic text-black placeholder:text-black/10"
                            />
                        </div>

                        <div className="flex gap-4">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-auto p-0 text-[10px] uppercase font-mono tracking-widest text-black/40 hover:text-black hover:bg-transparent flex items-center gap-2">
                                        <Filter className="h-3 w-3" />
                                        {stageFilter || "All Stages"}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-none border-black/10">
                                    <DropdownMenuItem onClick={() => setStageFilter(null)}>All Stages</DropdownMenuItem>
                                    {["NEW", "CONTACTED", "QUALIFIED", "APPROVED", "LOST"].map(s => (
                                        <DropdownMenuItem key={s} onClick={() => setStageFilter(s)} className="text-[10px] font-mono">
                                            {s}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-auto p-0 text-[10px] uppercase font-mono tracking-widest text-black/40 hover:text-black hover:bg-transparent">
                                        {serviceFilter || "All Services"}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-none border-black/10">
                                    <DropdownMenuItem onClick={() => setServiceFilter(null)}>All Services</DropdownMenuItem>
                                    {["WEBSITE", "APP", "MARKETING", "BRANDING"].map(s => (
                                        <DropdownMenuItem key={s} onClick={() => setServiceFilter(s)} className="text-[10px] font-mono">
                                            {s}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    <div className="space-y-16">
                        {opportunities.length === 0 ? (
                            <div className="py-24 text-center">
                                <p className="text-xl font-serif italic text-black/20">No matching intent found in the registry.</p>
                            </div>
                        ) : (
                            opportunities.map((opp, idx) => (
                                <div
                                    key={opp.id}
                                    className="group relative border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700 cursor-pointer"
                                    onClick={() => router.push(`/dashboard/intake/${opp.id}`)}
                                >
                                    <div className="flex justify-between items-baseline mb-4">
                                        <div className="flex items-center gap-4">
                                            <span className="text-[10px] font-mono text-black/20 group-hover:text-black/40 transition-colors">
                                                {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                                            </span>
                                            <h3 className="text-2xl font-serif italic tracking-tight text-black group-hover:text-black/70 transition-colors">
                                                {opp.name}
                                            </h3>
                                        </div>

                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button
                                                    className={`text-[10px] font-mono uppercase tracking-[0.2em] px-3 py-1 border border-transparent hover:border-black/5 transition-all ${getStageStyle(opp.stage)}`}
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    {opp.stage}
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="rounded-none border-black/5">
                                                {["NEW", "CONTACTED", "QUALIFIED", "APPROVED", "LOST"].map((s) => (
                                                    <DropdownMenuItem
                                                        key={s}
                                                        className="text-[10px] font-mono tracking-wider"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleStageChange(opp.id, s);
                                                        }}
                                                    >
                                                        {s}
                                                    </DropdownMenuItem>
                                                ))}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                                        <div className="lg:col-span-9 flex flex-wrap gap-12 items-center text-[11px] uppercase tracking-[0.15em] text-black/40">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[8px] font-mono text-black/20">Service Intent</span>
                                                <span className="text-black/60">{opp.serviceInterest}</span>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[8px] font-mono text-black/20">Ownership</span>
                                                <span className="text-black/60">{opp.owner.name}</span>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[8px] font-mono text-black/20">Budget Context</span>
                                                <span className="text-black font-mono tracking-tighter">{formatBudgetRange(opp.budgetRange)}</span>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[8px] font-mono text-black/20">Continuity</span>
                                                <span className="normal-case font-mono italic tracking-tight">{opp.email}</span>
                                            </div>
                                        </div>

                                        <div className="lg:col-span-3 text-right">
                                            <div className="inline-flex items-center gap-2 group-hover:gap-4 transition-all duration-700">
                                                <span className="text-[9px] font-mono text-black/20">
                                                    Updated {new Date(opp.updatedAt).toLocaleDateString()}
                                                </span>
                                                <ChevronRight className="h-3 w-3 text-black/10" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Intake Continuity Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}
