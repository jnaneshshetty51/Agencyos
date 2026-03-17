"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import { Label } from "@/components/ui/label";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCallback } from "react";

export default function NewProjectPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    // Initial state from URL if present
    const initialOppId = searchParams.get("oppId") || "";

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Data sources
    const [departments, setDepartments] = useState<{ id: string, name: string }[]>([]);
    const [opportunities, setOpportunities] = useState<{ id: string, name: string, serviceInterest: string, businessContext: string | null, company: string | null, address: string | null, state: string, gstin: string | null, convertedProjectId: string | null, owner: { name: string } }[]>([]);
    const [users, setUsers] = useState<{ id: string, name: string }[]>([]);

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        departmentId: "",
        ownerId: "",
        linkedOpportunityId: initialOppId,
        objective: "",
        scopeSummary: "",
        startDate: "",
        targetDate: "",
        company: "",
        address: "",
        state: "Karnataka",
        gstin: ""
    });

    const loadData = useCallback(async () => {
        try {
            const [deptsRes, oppsRes, usersRes] = await Promise.all([
                fetch("/api/departments"),
                fetch("/api/opportunities?stage=APPROVED"), // Only approved ones
                fetch("/api/users")
            ]);

            if (deptsRes.ok && oppsRes.ok && usersRes.ok) {
                setDepartments(await deptsRes.json());
                const allOpps = await oppsRes.json();
                // Filter out already converted ones
                setOpportunities(allOpps.filter((o: { convertedProjectId: string | null }) => !o.convertedProjectId));
                setUsers(await usersRes.json());
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to load form data" });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const res = await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast({ title: "Success", description: "Project created successfully" });
                router.push("/dashboard/projects");
            } else {
                const err = await res.json();
                throw new Error(err.error);
            }
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Failed to record project instantiation.";
            toast({ variant: "destructive", title: "Error", description: message });
        } finally {
            setSubmitting(false);
        }
    };

    // When opportunity changes, pre-fill data
    useEffect(() => {
        if (formData.linkedOpportunityId) {
            const opp = opportunities.find(o => o.id === formData.linkedOpportunityId);
            if (opp) {
                setFormData(prev => ({
                    ...prev,
                    name: prev.name || opp.name,
                    scopeSummary: prev.scopeSummary || `Service: ${opp.serviceInterest}\n\nClient Intent from Intake:\n${opp.businessContext || "No details provided."}`,
                    company: prev.company || opp.company || "",
                    address: prev.address || opp.address || "",
                    state: prev.state || opp.state || "Karnataka",
                    gstin: prev.gstin || opp.gstin || ""
                }));
            }
        }
    }, [formData.linkedOpportunityId, opportunities]);

    if (loading) return <div>Loading...</div>;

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
                        <span className="text-[10px] uppercase font-mono tracking-widest">Return to Portfolio</span>
                    </Button>
                    <ExecutiveHeader title="New Initiative" subtitle="Initializing a delivery project stream." />
                </div>

                <div className="mt-12">
                    <Button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="rounded-sm bg-black text-white hover:bg-black/90 font-serif italic px-12 h-12 transition-all duration-500"
                    >
                        {submitting ? "Initializing..." : "Create Project"}
                    </Button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-32">
                {/* 1. Linking Section */}
                <FocusArea title="Source Intelligence Integration" variant="blue">
                    <div className="space-y-8">
                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Canonical Opportunity Source</Label>
                            <Select
                                value={formData.linkedOpportunityId}
                                onValueChange={(val) => setFormData({ ...formData, linkedOpportunityId: val })}
                            >
                                <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-10 text-sm font-medium bg-transparent">
                                    <SelectValue placeholder="Select an approved opportunity..." />
                                </SelectTrigger>
                                <SelectContent className="rounded-none border-black/10">
                                    <SelectItem value="none">-- No Link (Isolated Initialization) --</SelectItem>
                                    {opportunities.map(opp => (
                                        <SelectItem key={opp.id} value={opp.id} className="text-sm font-medium">
                                            {opp.name} ({opp.serviceInterest}) — {opp.owner.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {formData.linkedOpportunityId && formData.linkedOpportunityId !== "none" && (
                            <div className="p-4 bg-blue-50/50 border border-blue-100 flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-700">
                                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                                <span className="text-[10px] font-mono uppercase tracking-widest text-blue-900">Intelligence link established. Client data and scope mapped.</span>
                            </div>
                        )}
                    </div>
                </FocusArea>

                {/* 2. Project Context */}
                <FocusArea title="Initiative Infrastructure" variant="lavender">
                    <div className="grid grid-cols-2 gap-16">
                        <div className="space-y-8">
                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Canonical Project Name</Label>
                                <Input
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 h-10 text-2xl"
                                    placeholder="Enter initiative title..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Departmental Ownership</Label>
                                <Select
                                    value={formData.departmentId}
                                    onValueChange={val => setFormData({ ...formData, departmentId: val })}
                                >
                                    <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-10 text-sm font-medium bg-transparent">
                                        <SelectValue placeholder="Select Department" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-none border-black/10">
                                        {departments.map(d => (
                                            <SelectItem key={d.id} value={d.id} className="text-sm font-medium">{d.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Assigned Delivery Lead (PM)</Label>
                                <Select
                                    value={formData.ownerId}
                                    onValueChange={val => setFormData({ ...formData, ownerId: val })}
                                >
                                    <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-10 text-sm font-medium bg-transparent">
                                        <SelectValue placeholder="Assign PM" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-none border-black/10">
                                        {users.map(u => (
                                            <SelectItem key={u.id} value={u.id} className="text-sm font-medium">{u.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-12">
                                <div className="space-y-2">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Activation Date</Label>
                                    <Input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-10 text-sm"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Target Culmination</Label>
                                    <Input
                                        type="date"
                                        value={formData.targetDate}
                                        onChange={e => setFormData({ ...formData, targetDate: e.target.value })}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-10 text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* 3. Operational Intent */}
                <FocusArea title="Operational Intent & Fiscal Link" variant="sage">
                    <div className="space-y-16">
                        <div className="grid grid-cols-2 gap-16">
                            <div className="space-y-8">
                                <div className="space-y-2">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Primary Objective</Label>
                                    <Input
                                        value={formData.objective}
                                        onChange={e => setFormData({ ...formData, objective: e.target.value })}
                                        placeholder="State one-sentence intent..."
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 h-10 text-lg placeholder:text-black/10"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Scope Transcript</Label>
                                    <Textarea
                                        className="min-h-[150px] rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light text-sm p-0 resize-none leading-relaxed placeholder:text-black/10"
                                        value={formData.scopeSummary}
                                        onChange={e => setFormData({ ...formData, scopeSummary: e.target.value })}
                                        placeholder="Document detailed operational scope constraints..."
                                    />
                                </div>
                            </div>

                            <div className="space-y-12 p-8 border border-black/5 bg-black/[0.01]">
                                <h4 className="text-[10px] uppercase font-mono tracking-[0.2em] text-black/30 pb-4 border-b border-black/5 mb-8">
                                    Fiscal Identity
                                </h4>
                                <div className="space-y-8">
                                    <div className="grid grid-cols-2 gap-12">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-mono text-black/40">Legal Entity</Label>
                                            <Input
                                                value={formData.company}
                                                onChange={e => setFormData({ ...formData, company: e.target.value })}
                                                placeholder="Company Name"
                                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-mono text-black/40">GSTIN</Label>
                                            <Input
                                                value={formData.gstin}
                                                onChange={e => setFormData({ ...formData, gstin: e.target.value })}
                                                placeholder="Tax ID Context"
                                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] uppercase font-mono text-black/40">Registered Location</Label>
                                        <Textarea
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            placeholder="Detailed Address..."
                                            rows={2}
                                            className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-xs leading-relaxed resize-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] uppercase font-mono text-black/40">State Jurisdiction</Label>
                                        <Select
                                            value={formData.state}
                                            onValueChange={val => setFormData({ ...formData, state: val })}
                                        >
                                            <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-10 text-[11px] font-mono uppercase tracking-widest bg-transparent">
                                                <SelectValue placeholder="Select State" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-none border-black/10">
                                                {["Karnataka", "Maharashtra", "Delhi", "Tamil Nadu", "Other"].map(s => (
                                                    <SelectItem key={s} value={s} className="text-[10px] font-mono uppercase">{s.toUpperCase()}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                <div className="fixed bottom-12 right-12">
                    <Button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="rounded-full bg-black text-white hover:bg-black/90 font-serif italic h-16 w-16 shadow-2xl flex flex-col items-center justify-center p-0 gap-1 group"
                    >
                        <Save className="h-5 w-5 group-hover:scale-110 transition-transform" />
                    </Button>
                </div>
            </form>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Initiative Instantiation Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}
