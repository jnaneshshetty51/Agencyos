/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Activity, AlertCircle, Calendar, ChevronRight, ChevronDown, Plus } from "lucide-react";
import { formatDistance, format } from "date-fns";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { useToast } from "@/hooks/use-toast";

type Opportunity = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    source: string | null;
    serviceInterest: string;
    stage: string;
    businessContext: string | null;
    requirements: any;
    budgetRange: string | null;
    budgetExact: number | null;
    timeline: string | null;
    internalNotes: string | null;
    scopeConfidence: string | null;
    priority: string | null;
    lostReason: string | null;
    health: string;
    clientExpectedDate: string | null;
    internalTargetDate: string | null;
    qualificationDetails: any;
    company: string | null;
    address: string | null;
    state: string;
    gstin: string | null;
    convertedProjectId: string | null;
    owner: {
        id: string;
        name: string;
    };
    convertedProject: {
        id: string;
        name: string;
    } | null;
};

type Quotation = {
    id: string;
    quotationNumber: string | null;
    status: string;
    validUntil: string | null;
    totalAmount: string;
    createdAt: string;
    createdBy: { name: string };
};

type Department = {
    id: string;
    name: string;
};

export default function OpportunityDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const id = params.id as string;

    const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState<any>({});
    const [selectedDepartment, setSelectedDepartment] = useState<string>("");
    const [quotations, setQuotations] = useState<Quotation[]>([]);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [oppRes, deptsRes] = await Promise.all([
                fetch(`/api/opportunities/${id}`),
                fetch("/api/departments"),
            ]);

            if (oppRes.ok) {
                const data = await oppRes.json();
                setOpportunity(data);
                setFormData(data);
            }
            if (deptsRes.ok) setDepartments(await deptsRes.json());

            const quoRes = await fetch(`/api/opportunities/${id}/quotations`);
            if (quoRes.ok) setQuotations(await quoRes.json());
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await fetch(`/api/opportunities/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                await fetchData();
                toast({ title: "Continuity Saved", description: "Opportunity record has been updated." });
            } else {
                const error = await response.json();
                toast({ variant: "destructive", title: "Sync Failed", description: error.error || "Failed to save record" });
            }
        } catch (error) {
            console.error("Error saving:", error);
            toast({ variant: "destructive", title: "Network Error", description: "Failed to reach server" });
        } finally {
            setSaving(false);
        }
    };

    const handleConvert = async () => {
        if (!selectedDepartment) {
            toast({ variant: "destructive", title: "Target Missing", description: "Please select a department for conversion." });
            return;
        }

        try {
            const response = await fetch(`/api/opportunities/${id}/convert`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ departmentId: selectedDepartment }),
            });

            if (response.ok) {
                await response.json();
                toast({ title: "Conversion Complete", description: "Transitioned from Opportunity to project." });
                await fetchData();
            } else {
                const error = await response.json();
                toast({ variant: "destructive", title: "Conversion Failed", description: error.error || "Failed to convert" });
            }
        } catch (error) {
            console.error("Error converting:", error);
            toast({ variant: "destructive", title: "Network Error", description: "Failed to initiate transition" });
        }
    };

    const updateRequirements = (field: string, value: any) => {
        setFormData({
            ...formData,
            requirements: {
                ...formData.requirements,
                [field]: value,
            },
        });
    };

    const updateQualification = (field: string, checked: boolean) => {
        setFormData({
            ...formData,
            qualificationDetails: {
                ...formData.qualificationDetails,
                [field]: checked
            }
        });
    };

    const renderServiceQuestions = () => {
        if (!formData.serviceInterest) return null;

        switch (formData.serviceInterest) {
            case "WEBSITE":
                return (
                    <div className="space-y-8">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Number of pages</Label>
                            <Input
                                value={formData.requirements?.pages || ""}
                                onChange={(e) =>
                                    updateRequirements("pages", e.target.value)
                                }
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">CMS preference</Label>
                            <Input
                                value={formData.requirements?.cms || ""}
                                onChange={(e) => updateRequirements("cms", e.target.value)}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Reference sites</Label>
                            <Textarea
                                value={formData.requirements?.references || ""}
                                onChange={(e) =>
                                    updateRequirements("references", e.target.value)
                                }
                                rows={3}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                            />
                        </div>
                    </div>
                );

            case "APP":
                return (
                    <div className="space-y-8">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Platform</Label>
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        checked={formData.requirements?.platforms?.includes("iOS")}
                                        onCheckedChange={(checked) => {
                                            const platforms = formData.requirements?.platforms || [];
                                            updateRequirements(
                                                "platforms",
                                                checked
                                                    ? [...platforms, "iOS"]
                                                    : platforms.filter((p: string) => p !== "iOS")
                                            );
                                        }}
                                        className="rounded-none border-black/10 data-[state=checked]:bg-black data-[state=checked]:border-black"
                                    />
                                    <label className="text-[11px] font-serif">iOS</label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        checked={formData.requirements?.platforms?.includes("Android")}
                                        onCheckedChange={(checked) => {
                                            const platforms = formData.requirements?.platforms || [];
                                            updateRequirements(
                                                "platforms",
                                                checked
                                                    ? [...platforms, "Android"]
                                                    : platforms.filter((p: string) => p !== "Android")
                                            );
                                        }}
                                        className="rounded-none border-black/10 data-[state=checked]:bg-black data-[state=checked]:border-black"
                                    />
                                    <label className="text-[11px] font-serif">Android</label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        checked={formData.requirements?.platforms?.includes("Web")}
                                        onCheckedChange={(checked) => {
                                            const platforms = formData.requirements?.platforms || [];
                                            updateRequirements(
                                                "platforms",
                                                checked
                                                    ? [...platforms, "Web"]
                                                    : platforms.filter((p: string) => p !== "Web")
                                            );
                                        }}
                                        className="rounded-none border-black/10 data-[state=checked]:bg-black data-[state=checked]:border-black"
                                    />
                                    <label className="text-[11px] font-serif">Web</label>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Key features</Label>
                            <Textarea
                                value={formData.requirements?.features || ""}
                                onChange={(e) =>
                                    updateRequirements("features", e.target.value)
                                }
                                rows={4}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                            />
                        </div>
                    </div>
                );

            case "MARKETING":
                return (
                    <div className="space-y-8">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Channels</Label>
                            <Textarea
                                value={formData.requirements?.channels || ""}
                                onChange={(e) =>
                                    updateRequirements("channels", e.target.value)
                                }
                                rows={3}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Goals</Label>
                            <Textarea
                                value={formData.requirements?.goals || ""}
                                onChange={(e) => updateRequirements("goals", e.target.value)}
                                rows={3}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Target audience</Label>
                            <Input
                                value={formData.requirements?.targetAudience || ""}
                                onChange={(e) =>
                                    updateRequirements("targetAudience", e.target.value)
                                }
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                            />
                        </div>
                    </div>
                );

            case "BRANDING":
                return (
                    <div className="space-y-8">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Deliverables</Label>
                            <Textarea
                                value={formData.requirements?.deliverables || ""}
                                onChange={(e) =>
                                    updateRequirements("deliverables", e.target.value)
                                }
                                rows={3}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Industry</Label>
                            <Input
                                value={formData.requirements?.industry || ""}
                                onChange={(e) =>
                                    updateRequirements("industry", e.target.value)
                                }
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                            />
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    if (loading || !opportunity) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                    Retrieving Institutional Memory...
                </div>
            </div>
        );
    }

    const isReadOnly = opportunity.stage === "CONVERTED";
    const showApprovedFields = ["APPROVED", "CONVERTED"].includes(formData.stage);
    const showLostFields = opportunity.stage === "LOST";

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <div>
                    <Button
                        variant="ghost"
                        className="p-0 h-auto hover:bg-transparent text-black/20 hover:text-black transition-colors mb-8 group"
                        onClick={() => router.push("/dashboard/intake")}
                    >
                        <ArrowLeft className="mr-2 h-3 w-3 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] uppercase font-mono tracking-widest">Back to Registry</span>
                    </Button>
                    <ExecutiveHeader title={opportunity.name} subtitle={`Opportunity Triage // Origin: ${opportunity.source || "Unknown"}`} />
                </div>

                <div className="mt-12 flex items-center gap-4">
                    <div className="flex items-center gap-2 border-r border-black/5 pr-4">
                        <span className="text-[10px] font-mono text-black/20 uppercase">Health</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className={`h-8 px-3 rounded-none border-b border-black/10 font-mono text-[10px] uppercase tracking-tighter ${formData.health === "AT_RISK" ? "text-red-600" : "text-black"}`}
                                    disabled={isReadOnly}
                                >
                                    {formData.health === "AT_RISK" ? <AlertCircle className="mr-2 h-3 w-3" /> : <Activity className="mr-2 h-3 w-3" />}
                                    {formData.health?.replace("_", " ") || "STABLE"}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-none border-black/5">
                                <DropdownMenuItem onClick={() => setFormData({ ...formData, health: "STABLE" })} className="text-[10px] font-mono">STABLE</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFormData({ ...formData, health: "AT_RISK" })} className="text-[10px] font-mono text-red-600">AT RISK</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-black/20 uppercase">Stage</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 px-3 rounded-none border-b border-black/10 font-mono text-[10px] uppercase tracking-tighter" disabled={isReadOnly}>
                                    {formData.stage}
                                    <ChevronDown className="ml-2 h-3 w-3 opacity-20" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-none border-black/5">
                                {["NEW", "CONTACTED", "QUALIFIED", "APPROVED", "CONVERTED", "LOST"].map((s) => (
                                    <DropdownMenuItem key={s} onClick={() => setFormData({ ...formData, stage: s })} className="text-[10px] font-mono">
                                        {s}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    <Button
                        onClick={handleSave}
                        disabled={saving || isReadOnly}
                        className="ml-4 rounded-sm bg-black text-white hover:bg-black/90 font-serif italic px-6 transition-all duration-500"
                    >
                        {saving ? "Syncing..." : "Commit Changes"}
                    </Button>
                </div>
            </div>

            {/* Conversion Notice */}
            {opportunity.convertedProject && (
                <div className="mb-16 p-6 border border-black/5 bg-black/[0.01] flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="h-2 w-2 rounded-full bg-black/60" />
                        <p className="text-[12px] font-serif italic text-black/60">
                            Record Transitioned to Project: <span className="text-black font-bold uppercase tracking-tight">{opportunity.convertedProject.name}</span>
                        </p>
                    </div>
                    <Button variant="ghost" className="text-[10px] font-mono uppercase tracking-widest text-black/40 hover:text-black" onClick={() => router.push(`/dashboard/projects/${opportunity.convertedProjectId}`)}>
                        Visit project <ChevronRight className="ml-2 h-3 w-3" />
                    </Button>
                </div>
            )}

            <div className="space-y-32">
                {/* 1. Contextual Identity */}
                <FocusArea title="Contextual Identity">
                    <div className="grid grid-cols-2 gap-16">
                        <div className="space-y-8">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Canonical Name</Label>
                                <Input
                                    value={formData.name || ""}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    disabled={isReadOnly}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 h-8"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Point of Contact</Label>
                                <Input
                                    value={formData.email || ""}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    disabled={isReadOnly}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                />
                            </div>
                        </div>
                        <div className="space-y-8">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Direct Dial</Label>
                                <Input
                                    value={formData.phone || ""}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    disabled={isReadOnly}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Service Stream</Label>
                                <div className="h-8 flex items-center text-[11px] font-mono text-black font-bold tracking-widest border-b border-black/5">
                                    {formData.serviceInterest}
                                </div>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* 2. Commercial Parameters */}
                <FocusArea title="Commercial Parameters">
                    <div className="grid grid-cols-2 gap-16">
                        <div className="space-y-8">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Legal Entity</Label>
                                <Input
                                    value={formData.company || ""}
                                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                    disabled={isReadOnly}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 h-8"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Fiscal Identity (GSTIN)</Label>
                                <Input
                                    value={formData.gstin || ""}
                                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                                    disabled={isReadOnly}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                />
                            </div>
                        </div>
                        <div className="space-y-8">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Registered Location</Label>
                                <Textarea
                                    value={formData.address || ""}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    disabled={isReadOnly}
                                    rows={2}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                                />
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* 3. Triage & Qualification */}
                <FocusArea title="Triage & Qualification">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                        <div className="lg:col-span-4 space-y-12 pr-8 border-r border-black/5">
                            <span className="text-[9px] font-mono text-black/20 uppercase tracking-[0.4em] block">Continuity Health</span>
                            <div className="space-y-6">
                                {[
                                    { id: "budget_conf", label: "Budget Magnitude Confirmed", field: "budgetConfirmed" },
                                    { id: "req_clear", label: "Requirements crystallized", field: "requirementsClear" },
                                    { id: "dm_id", label: "Decision maker identified", field: "decisionMakerIdentified" },
                                ].map((item) => (
                                    <div key={item.id} className="flex items-center gap-4 group cursor-pointer" onClick={() => !isReadOnly && updateQualification(item.field, !formData.qualificationDetails?.[item.field])}>
                                        <Checkbox
                                            id={item.id}
                                            checked={formData.qualificationDetails?.[item.field] || false}
                                            onCheckedChange={(c) => updateQualification(item.field, c as boolean)}
                                            disabled={isReadOnly}
                                            className="rounded-none border-black/10 data-[state=checked]:bg-black data-[state=checked]:border-black"
                                        />
                                        <label htmlFor={item.id} className={`text-[11px] font-serif transition-colors ${formData.qualificationDetails?.[item.field] ? "text-black italic" : "text-black/30 group-hover:text-black/50"}`}>
                                            {item.label}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-8 space-y-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Narrative Context</Label>
                                <Textarea
                                    value={formData.businessContext || ""}
                                    onChange={(e) => setFormData({ ...formData, businessContext: e.target.value })}
                                    disabled={isReadOnly}
                                    rows={4}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 text-sm leading-relaxed resize-none"
                                />
                            </div>

                            {renderServiceQuestions()}

                            <div className="grid grid-cols-2 gap-12">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Financial Bracket</Label>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="w-full justify-between rounded-none border-b border-black/10 p-0 h-8 font-mono text-[10px] uppercase tracking-tighter" disabled={isReadOnly}>
                                                {formData.budgetRange?.replace("_", " ") || "Select Bracket"}
                                                <ChevronDown className="h-3 w-3 opacity-20" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="rounded-none border-black/5">
                                            {["UNDER_5K", "RANGE_5K_10K", "RANGE_10K_25K", "RANGE_25K_50K", "OVER_50K"].map((r) => (
                                                <DropdownMenuItem key={r} className="text-[10px] font-mono tracking-wider" onClick={() => setFormData({ ...formData, budgetRange: r })}>
                                                    {r.replace("_", " ")}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Execution Window</Label>
                                    <Input
                                        value={formData.timeline || ""}
                                        onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                                        disabled={isReadOnly}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-[11px]"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* 4. Commercial Proposals */}
                <FocusArea title="Commercial Proposals">
                    <div className="space-y-8">
                        <div className="flex justify-between items-center border-b border-black/5 pb-4">
                            <span className="text-[9px] font-mono text-black/20 uppercase tracking-[0.4em]">Proposal History</span>
                            <div className="flex gap-2">
                                <Button
                                    variant="ghost"
                                    className="h-8 text-[10px] font-mono uppercase tracking-widest text-black hover:bg-black/5"
                                    onClick={() => router.push(`/dashboard/invoices/new?oppId=${id}`)}
                                    disabled={isReadOnly}
                                >
                                    <Plus className="mr-2 h-3 w-3" /> Create Invoice
                                </Button>
                                <Button
                                    variant="ghost"
                                    className="h-8 text-[10px] font-mono uppercase tracking-widest text-black hover:bg-black/5"
                                    onClick={() => router.push(`/dashboard/quotations/new?opportunityId=${id}`)}
                                    disabled={isReadOnly}
                                >
                                    <Plus className="mr-2 h-3 w-3" /> New Quotation
                                </Button>
                            </div>
                        </div>

                        {quotations.length === 0 ? (
                            <div className="py-12 text-center border border-dashed border-black/5 bg-black/[0.01]">
                                <p className="text-[11px] font-serif italic text-black/20 uppercase tracking-widest">No proposals generated for this continuity.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {quotations.map((quo) => (
                                    <div key={quo.id} className="group relative border border-black/5 p-6 hover:bg-black/[0.01] transition-all duration-500 flex justify-between items-center cursor-pointer" onClick={() => router.push(`/dashboard/quotations/${quo.id}`)}>
                                        <div className="flex items-center gap-6">
                                            <div className="h-2 w-2 rounded-full bg-violet-500/20" />
                                            <div>
                                                <div className="flex items-baseline gap-3 mb-1">
                                                    <span className="text-[10px] font-mono text-black/40 uppercase">{quo.quotationNumber || "DRAFT"}</span>
                                                    <span className={`text-[9px] font-mono uppercase tracking-widest ${quo.status === 'SENT' ? 'text-violet-600 font-bold' : 'text-black/30'}`}>{quo.status}</span>
                                                </div>
                                                <p className="text-[12px] font-serif italic">Created by {quo.createdBy?.name || "System"} on {format(new Date(quo.createdAt), "MMM dd, yyyy")}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[14px] font-mono font-bold tracking-tighter mb-1">
                                                ₹{Number(quo.totalAmount).toLocaleString("en-IN")}
                                            </p>
                                            <div className="flex gap-4">
                                                <Button variant="ghost" size="sm" className="h-6 p-0 text-[9px] font-mono uppercase tracking-tighter text-black/40 hover:text-black" asChild onClick={(e) => e.stopPropagation()}>
                                                    <a href={`/api/quotations/${quo.id}/pdf`} target="_blank">Download PDF</a>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </FocusArea>

                {/* 5. Strategic Transition */}
                {!opportunity.convertedProject && formData.stage === "APPROVED" && (
                    <FocusArea title="Strategic Transition">
                        <div className="p-12 border border-black/5 bg-black/[0.01]">
                            <h4 className="text-xl font-serif italic mb-2">Instantiate Project Memory</h4>
                            <p className="text-[11px] text-black/40 font-mono uppercase tracking-wider mb-8">Move from situational intent to operational execution.</p>

                            <div className="flex gap-8 items-end">
                                <div className="flex-1 space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Structural Assignment (Department)</Label>
                                    <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                                        <SelectTrigger className="rounded-none border-0 border-b border-black/10 focus:ring-0 p-0 h-8 text-[11px] font-mono uppercase tracking-widest bg-transparent">
                                            <SelectValue placeholder="Select Department" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-none border-black/10">
                                            {departments.map((d: { id: string; name: string }) => (
                                                <SelectItem key={d.id} value={d.id} className="text-[10px] font-mono">{d.name.toUpperCase()}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button
                                    onClick={handleConvert}
                                    className="bg-black text-white rounded-none font-serif italic px-12 h-12 hover:bg-black/80 transition-all duration-700"
                                >
                                    Instantiate Project
                                </Button>
                            </div>
                        </div>
                    </FocusArea>
                )}

                {/* 6. Internal Assessment (Admin Only) */}
                {showApprovedFields && (
                    <FocusArea title="Internal Assessment (Admin Only)">
                        <div className="grid grid-cols-2 gap-16">
                            <div className="space-y-8">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Internal Notes</Label>
                                    <Textarea
                                        value={formData.internalNotes || ""}
                                        onChange={(e) =>
                                            setFormData({ ...formData, internalNotes: e.target.value })
                                        }
                                        disabled={isReadOnly}
                                        rows={3}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Scope Confidence</Label>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="w-full justify-between rounded-none border-b border-black/10 p-0 h-8 font-mono text-[10px] uppercase tracking-tighter"
                                                disabled={isReadOnly}
                                            >
                                                {formData.scopeConfidence?.replace("_", " ") || "Select confidence"}
                                                <ChevronDown className="h-3 w-3 opacity-20" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="rounded-none border-black/5">
                                            {["HIGH", "MEDIUM", "LOW"].map((c) => (
                                                <DropdownMenuItem key={c} className="text-[10px] font-mono tracking-wider" onClick={() => setFormData({ ...formData, scopeConfidence: c })}>
                                                    {c}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                            <div className="space-y-8">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Priority</Label>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="w-full justify-between rounded-none border-b border-black/10 p-0 h-8 font-mono text-[10px] uppercase tracking-tighter"
                                                disabled={isReadOnly}
                                            >
                                                {formData.priority?.replace("_", " ") || "Select priority"}
                                                <ChevronDown className="h-3 w-3 opacity-20" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="rounded-none border-black/5">
                                            {["HIGH", "MEDIUM", "LOW"].map((p) => (
                                                <DropdownMenuItem key={p} className="text-[10px] font-mono tracking-wider" onClick={() => setFormData({ ...formData, priority: p })}>
                                                    {p}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Client Expected Date</Label>
                                    <div className="flex items-center gap-2 border-b border-black/10">
                                        <Calendar className="h-3 w-3 text-black/20" />
                                        <Input
                                            type="date"
                                            value={formData.clientExpectedDate ? new Date(formData.clientExpectedDate).toISOString().split('T')[0] : ""}
                                            onChange={(e) => setFormData({ ...formData, clientExpectedDate: e.target.value })}
                                            disabled={isReadOnly}
                                            className="rounded-none border-0 focus-visible:ring-0 font-mono py-0 h-8 text-[11px]"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Internal Target Date</Label>
                                    <div className="flex items-center gap-2 border-b border-black/10">
                                        <Calendar className="h-3 w-3 text-black/20" />
                                        <Input
                                            type="date"
                                            value={formData.internalTargetDate ? new Date(formData.internalTargetDate).toISOString().split('T')[0] : ""}
                                            onChange={(e) => setFormData({ ...formData, internalTargetDate: e.target.value })}
                                            disabled={isReadOnly}
                                            className="rounded-none border-0 focus-visible:ring-0 font-mono py-0 h-8 text-[11px]"
                                        />
                                    </div>
                                </div>
                                {formData.clientExpectedDate && formData.internalTargetDate && (
                                    <div className="mt-2 p-3 bg-black/[0.01] rounded-sm text-xs flex items-center gap-2 font-mono">
                                        <span className="font-semibold text-black/60">Delta:</span>
                                        {new Date(formData.internalTargetDate) > new Date(formData.clientExpectedDate) ? (
                                            <span className="text-red-600 font-bold flex items-center">
                                                Internal date is {formatDistance(new Date(formData.internalTargetDate), new Date(formData.clientExpectedDate))} LATER than client expectation.
                                            </span>
                                        ) : (
                                            <span className="text-green-600 font-bold flex items-center">
                                                Internal date is {formatDistance(new Date(formData.clientExpectedDate), new Date(formData.internalTargetDate))} EARLIER (Buffer).
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </FocusArea>
                )}

                {/* 7. Lost Reason */}
                {showLostFields && (
                    <FocusArea title="Lost Reason">
                        <Textarea
                            value={formData.lostReason || ""}
                            onChange={(e) =>
                                setFormData({ ...formData, lostReason: e.target.value })
                            }
                            disabled={isReadOnly}
                            rows={3}
                            className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light py-0 min-h-0 text-[11px] leading-relaxed resize-none"
                        />
                    </FocusArea>
                )}
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/20 uppercase tracking-[0.5em]">
                    End of Opportunity Record // Proprietary & Confidential
                </p>
            </footer>
        </div>
    );
}
