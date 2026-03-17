"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, MoreHorizontal, Filter, AlertCircle } from "lucide-react";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

type Issue = {
    id: string;
    title: string;
    description: string | null;
    severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
    category?: "CLIENT" | "TECH" | "INTERNAL" | "DEPENDENCY";
    createdAt: string;
    reporter: {
        id: string;
        name: string;
    };
    work: {
        id: string;
        title: string;
    } | null;
    project: {
        id: string;
        name: string;
    } | null;
};

const SLA_THRESHOLDS = {
    CRITICAL: 4, // hours
    HIGH: 24,
    MEDIUM: 72,
    LOW: 168, // 7 days
};

export default function IssuesPage() {
    const [issues, setIssues] = useState<Issue[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string | null>(null);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        severity: "MEDIUM" as "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
        status: "OPEN" as "OPEN" | "IN_PROGRESS" | "RESOLVED",
        category: "INTERNAL" as "CLIENT" | "TECH" | "INTERNAL" | "DEPENDENCY",
        workId: "",
        projectId: "",
    });

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (statusFilter) params.append("status", statusFilter);

            const [issuesRes] = await Promise.all([
                fetch(`/api/issues?${params.toString()}`),
            ]);

            if (issuesRes.ok) setIssues(await issuesRes.json());
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleOpenDialog = (issue?: Issue) => {
        if (issue) {
            setEditingIssue(issue);
            setFormData({
                title: issue.title,
                description: issue.description || "",
                severity: issue.severity,
                status: issue.status,
                category: issue.category || "INTERNAL",
                workId: issue.work?.id || "",
                projectId: issue.project?.id || "",
            });
        } else {
            setEditingIssue(null);
            setFormData({
                title: "",
                description: "",
                severity: "MEDIUM",
                status: "OPEN",
                category: "INTERNAL",
                workId: "",
                projectId: "",
            });
        }
        setDialogOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const method = editingIssue ? "PATCH" : "POST";
            const url = editingIssue ? `/api/issues/${editingIssue.id}` : "/api/issues";

            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                await fetchData();
                setDialogOpen(false);
            }
        } catch (error) {
            console.error("Error saving issue:", error);
        }
    };

    const handleStatusChange = async (id: string, newStatus: string) => {
        try {
            const response = await fetch(`/api/issues/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            if (response.ok) await fetchData();
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure?")) return;
        try {
            const response = await fetch(`/api/issues/${id}`, { method: "DELETE" });
            if (response.ok) await fetchData();
        } catch (error) {
            console.error("Error deleting issue:", error);
        }
    };

    const getSLAInfo = (createdAt: string, severity: keyof typeof SLA_THRESHOLDS, status: string) => {
        if (status === "RESOLVED") return { label: "RESOLVED", color: "text-black/20", breached: false };

        const start = new Date(createdAt);
        const now = new Date();
        const thresholdHours = SLA_THRESHOLDS[severity];
        const diffMs = now.getTime() - start.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        const isBreached = diffHours > thresholdHours;
        const remainingHours = Math.max(0, thresholdHours - diffHours);

        if (isBreached) {
            return {
                label: `BREACHED BY ${Math.floor(diffHours - thresholdHours)}H`,
                color: "text-black font-bold underline decoration-black/20",
                breached: true
            };
        }

        return {
            label: `${Math.floor(remainingHours)}H REMAINING`,
            color: "text-black/60",
            breached: false
        };
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                    Scanning Fault Registry...
                </div>
            </div>
        );
    }

    const openIssues = issues.filter(i => i.status !== "RESOLVED").length;
    const criticalIssues = issues.filter(i => i.severity === "CRITICAL" && i.status !== "RESOLVED").length;

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Issues & Blockers" subtitle="System friction and resolution registry." />

                <div className="mt-12 flex gap-4">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="rounded-sm border-black/10 font-serif italic hover:bg-black/5 transition-all duration-500">
                                <Filter className="mr-2 h-3 w-3" /> Filter Hierarchy
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="rounded-none border-black/10">
                            <DropdownMenuItem onClick={() => setStatusFilter(null)} className="text-[10px] font-mono">ALL STATUSES</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusFilter("OPEN")} className="text-[10px] font-mono uppercase">Open</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusFilter("IN_PROGRESS")} className="text-[10px] font-mono uppercase">In Progress</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatusFilter("RESOLVED")} className="text-[10px] font-mono uppercase">Resolved</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="rounded-sm bg-black text-white hover:bg-black/90 font-serif italic px-8 transition-all duration-500">
                                <Plus className="mr-2 h-3 w-3" /> Report Friction
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-xl rounded-none border-black/5 shadow-2xl bg-white p-0 overflow-hidden">
                            <div className="bg-rose-50/30 p-12 border-b border-black/5">
                                <DialogHeader className="space-y-4">
                                    <DialogTitle className="text-4xl font-serif italic tracking-tight text-rose-900/80">
                                        {editingIssue ? "Amend Record" : "Register Friction"}
                                    </DialogTitle>
                                    <DialogDescription className="text-[10px] font-mono uppercase tracking-[0.2em] text-rose-900/40">
                                        {editingIssue ? "Modifying historical registry" : "Initializing fault capture"}
                                    </DialogDescription>
                                </DialogHeader>
                            </div>
                            <form onSubmit={handleSubmit} className="p-12 space-y-12 bg-white">
                                <div className="space-y-12">
                                    <div className="space-y-4">
                                        <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Canonical Title</Label>
                                        <Input
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className="text-xl font-serif italic border-0 border-b border-black/10 rounded-none px-0 focus-visible:ring-0 focus-visible:border-black transition-all duration-700 placeholder:text-black/10 h-auto"
                                            placeholder="Brief description of the friction..."
                                            required
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Detailed Transcript</Label>
                                        <Textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="font-light text-sm border-0 border-b border-black/10 rounded-none px-0 focus-visible:ring-0 focus-visible:border-black transition-all duration-700 placeholder:text-black/10 min-h-[100px] resize-none leading-relaxed"
                                            placeholder="What is the root cause and impact?"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-12">
                                        <div className="space-y-4">
                                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Magnitude</Label>
                                            <select
                                                value={formData.severity}
                                                onChange={(e) => setFormData({ ...formData, severity: e.target.value as "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" })}
                                                className="w-full bg-transparent border-0 border-b border-black/10 focus:outline-none h-10 text-[11px] font-mono uppercase tracking-widest"
                                            >
                                                <option value="CRITICAL">Critical</option>
                                                <option value="HIGH">High</option>
                                                <option value="MEDIUM">Medium</option>
                                                <option value="LOW">Low</option>
                                            </select>
                                        </div>
                                        <div className="space-y-4">
                                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Classification</Label>
                                            <select
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value as "CLIENT" | "TECH" | "INTERNAL" | "DEPENDENCY" })}
                                                className="w-full bg-transparent border-0 border-b border-black/10 focus:outline-none h-10 text-[11px] font-mono uppercase tracking-widest"
                                            >
                                                {["CLIENT", "TECH", "INTERNAL", "DEPENDENCY"].map(cat => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter className="pt-8">
                                    <Button
                                        type="submit"
                                        className="w-full bg-black hover:bg-black/90 text-white rounded-none py-8 font-serif italic text-xl transition-all duration-1000 group relative overflow-hidden"
                                    >
                                        <span className="relative z-10">{editingIssue ? "Commit Changes" : "Register Record"}</span>
                                        <div className="absolute inset-0 bg-rose-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-1000" />
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={openIssues.toString()} label="Active Friction" subtext="Unresolved registry" variant="rose" />
                <MetricSummary value={criticalIssues.toString()} label="Critical Impediments" subtext="Immediate resolution required" variant="rose" />
                <MetricSummary value={issues.length.toString()} label="Historical Registry" subtext="Total documented events" variant="rose" />
            </div>

            {/* Registry List */}
            <FocusArea title="System Friction Registry" variant="rose">
                <div className="space-y-16">
                    {issues.length === 0 ? (
                        <div className="py-24 text-center">
                            <p className="text-xl font-serif italic text-black/20">System operational. No friction records found.</p>
                        </div>
                    ) : (
                        issues.map((issue) => {
                            const sla = getSLAInfo(issue.createdAt, issue.severity, issue.status);
                            return (
                                <div key={issue.id} className="group relative border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-start gap-6">
                                            <div className="mt-1">
                                                {issue.severity === "CRITICAL" ? (
                                                    <AlertCircle className="h-4 w-4 text-black" />
                                                ) : (
                                                    <div className="h-2 w-2 rounded-full bg-black/10 mt-1" />
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-serif italic tracking-tight text-black group-hover:text-black/70 transition-colors">
                                                    {issue.title}
                                                </h3>
                                                <div className="mt-2 flex gap-4 text-[9px] font-mono text-black/30 uppercase tracking-widest">
                                                    <span>Created: {new Date(issue.createdAt).toLocaleDateString()}</span>
                                                    <span>—</span>
                                                    <span>Reporter: {issue.reporter.name}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <div className={`text-[10px] font-mono uppercase tracking-widest ${sla.color}`}>
                                                    {sla.label}
                                                </div>
                                            </div>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-4 w-4 text-black/10 hover:text-black">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent className="rounded-none border-black/10" align="end">
                                                    <DropdownMenuItem onClick={() => handleOpenDialog(issue)} className="text-[10px] font-mono uppercase">Change Record</DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusChange(issue.id, issue.status === "RESOLVED" ? "OPEN" : "RESOLVED")} className="text-[10px] font-mono uppercase">
                                                        {issue.status === "RESOLVED" ? "Reopen" : "Mark Resolved"}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDelete(issue.id)} className="text-[10px] font-mono uppercase text-red-600">Archive</DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                                        <div className="lg:col-span-10 text-[13px] font-light text-black/60 leading-relaxed max-w-3xl">
                                            {issue.description || "No transcript provided."}
                                        </div>
                                        <div className="lg:col-span-2 text-right">
                                            <div className="inline-flex items-center gap-2 group-hover:gap-4 transition-all duration-700">
                                                <span className={`text-[9px] font-mono uppercase tracking-widest ${issue.status === 'RESOLVED' ? 'text-black/10' : 'text-black/40'}`}>
                                                    {issue.status.replace('_', ' ')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 flex gap-3">
                                        <span className="text-[8px] font-mono uppercase tracking-widest px-2 py-0.5 border border-black/5 bg-black/[0.02]">
                                            {issue.severity}
                                        </span>
                                        {issue.category && (
                                            <span className="text-[8px] font-mono uppercase tracking-widest px-2 py-0.5 border border-black/5 bg-black/[0.02]">
                                                {issue.category}
                                            </span>
                                        )}
                                        {(issue.work || issue.project) && (
                                            <span className="text-[8px] font-mono uppercase tracking-widest px-2 py-0.5 border border-black/5 flex items-center gap-1.5 italic">
                                                Context: {issue.work?.title || issue.project?.name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </FocusArea>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Friction Management Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}
