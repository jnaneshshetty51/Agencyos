"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { useToast } from "@/hooks/use-toast";

interface SettingsState {
    organizationName: string;
    legalEntityName: string | null;
    businessAddress: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    gstin: string | null;
    udyamNumber: string | null;
    tagline: string | null;
    footerText: string | null;
    defaultCurrency: string;
    defaultDueDays: number;
    defaultDiscountType: string;
    bankDetails: {
        bankName: string;
        accountName: string;
        accountNumber: string;
        ifscCode: string;
    };
    upiDetails: {
        upiId: string;
        payeeName: string;
    };
    invoicePrefix: string;
    invoicePadding: number;
    showGst: boolean;
    defaultGstPercent: number | string;
    notificationSettings: {
        invoiceOverdue: boolean;
        dailyUpdateMiss: boolean;
        highSeverityIssue: boolean;
    };
    sessionTimeoutMins: number;
}

export default function SettingsPage() {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // State for all settings fields
    const [settings, setSettings] = useState<SettingsState>({
        organizationName: "",
        legalEntityName: "",
        businessAddress: "",
        contactEmail: "",
        contactPhone: "",
        gstin: "",
        udyamNumber: "",
        tagline: "",
        footerText: "",
        defaultCurrency: "INR",
        defaultDueDays: 7,
        defaultDiscountType: "NONE",
        bankDetails: {
            bankName: "",
            accountName: "",
            accountNumber: "",
            ifscCode: ""
        },
        upiDetails: {
            upiId: "",
            payeeName: ""
        },
        invoicePrefix: "BM",
        invoicePadding: 5,
        showGst: true,
        defaultGstPercent: 18,
        notificationSettings: {
            invoiceOverdue: true,
            dailyUpdateMiss: true,
            highSeverityIssue: true
        },
        sessionTimeoutMins: 30
    });


    const fetchSettings = useCallback(async () => {
        try {
            const res = await fetch("/api/settings");
            if (res.ok) {
                const data = await res.json();
                setSettings((prev: SettingsState) => ({
                    ...prev,
                    ...data,
                    bankDetails: { ...prev.bankDetails, ...(data.bankDetails || {}) },
                    upiDetails: { ...prev.upiDetails, ...(data.upiDetails || {}) },
                    notificationSettings: { ...prev.notificationSettings, ...(data.notificationSettings || {}) },
                }));
            }
        } catch (error) {
            console.error("Error fetching settings:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to load configurations." });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch("/api/settings", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings),
            });

            if (res.ok) {
                toast({ title: "Success", description: "System configurations updated." });
                fetchSettings();
            } else {
                throw new Error("Failed to save");
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to commit changes." });
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field: keyof SettingsState, value: string | number | boolean) => {
        setSettings((prev: SettingsState) => ({ ...prev, [field]: value }));
    };

    const handleNestedChange = (parent: keyof SettingsState, field: string, value: string | number | boolean) => {
        setSettings((prev: SettingsState) => ({
            ...prev,
            [parent]: {
                ...(prev[parent] as object),
                [field]: value
            }
        }));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                    Retrieving Core Configurations...
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="System Settings" subtitle="Global configurations and environmental parameters." />

                <div className="mt-12">
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="rounded-sm bg-black text-white hover:bg-black/90 font-serif italic px-12 h-12 transition-all duration-500"
                    >
                        {saving ? "Commiting..." : "Apply Changes"}
                    </Button>
                </div>
            </div>

            <div className="space-y-32">
                {/* 1. Organization */}
                <FocusArea title="Organization Identity">
                    <div className="space-y-16">
                        <div className="grid grid-cols-2 gap-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Brand Identity</Label>
                                <Input
                                    value={settings.organizationName}
                                    onChange={(e) => handleChange("organizationName", e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 h-8"
                                    placeholder="e.g. BRND MONK"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Legal Designation</Label>
                                <Input
                                    value={settings.legalEntityName || ""}
                                    onChange={(e) => handleChange("legalEntityName", e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                    placeholder="e.g. Astraveda Pvt Ltd"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] uppercase font-mono text-black/40">Registered Location (Address)</Label>
                            <Input
                                value={settings.businessAddress || ""}
                                onChange={(e) => handleChange("businessAddress", e.target.value)}
                                className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-light text-sm py-0 h-8"
                                placeholder="Full operational address..."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Primary Contact Protocol</Label>
                                <Input
                                    value={settings.contactEmail || ""}
                                    onChange={(e) => handleChange("contactEmail", e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Phone</Label>
                                <Input
                                    value={settings.contactPhone || ""}
                                    onChange={(e) => handleChange("contactPhone", e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">GSTIN Registration</Label>
                                <Input
                                    value={settings.gstin || ""}
                                    onChange={(e) => handleChange("gstin", e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Udyam Registration</Label>
                                <Input
                                    value={settings.udyamNumber || ""}
                                    onChange={(e) => handleChange("udyamNumber", e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                />
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* 2. Fiscal Details */}
                <FocusArea title="Fiscal Parameters">
                    <div className="space-y-16">
                        <div className="grid grid-cols-3 gap-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Invoice Prefix</Label>
                                <Input
                                    value={settings.invoicePrefix}
                                    onChange={(e) => handleChange("invoicePrefix", e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Serial Padding</Label>
                                <Input
                                    type="number"
                                    value={settings.invoicePadding}
                                    onChange={(e) => handleChange("invoicePadding", parseInt(e.target.value))}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Maturity Horizon (Days)</Label>
                                <Input
                                    type="number"
                                    value={settings.defaultDueDays}
                                    onChange={(e) => handleChange("defaultDueDays", parseInt(e.target.value))}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between border-b border-black/5 pb-8">
                            <div className="space-y-0.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">GST Granularity</Label>
                                <div className="text-[11px] font-light italic text-black/40">Expose tax breakdown on generated financial records.</div>
                            </div>
                            <Switch
                                checked={settings.showGst}
                                onCheckedChange={(checked) => handleChange("showGst", checked)}
                                className="data-[state=checked]:bg-black"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Default Tax Vector (%)</Label>
                                <Input
                                    type="number"
                                    value={settings.defaultGstPercent}
                                    onChange={(e) => handleChange("defaultGstPercent", e.target.value)}
                                    className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Currency Standard</Label>
                                <select
                                    value={settings.defaultCurrency}
                                    onChange={(e) => handleChange("defaultCurrency", e.target.value)}
                                    className="w-full bg-transparent border-0 border-b border-black/10 focus:outline-none h-8 text-[11px] font-mono uppercase tracking-widest"
                                >
                                    <option value="INR">INR (₹)</option>
                                    <option value="USD">USD ($)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* 3. Financial Endpoints */}
                <FocusArea title="Financial Endpoints (Settlement)">
                    <div className="space-y-16">
                        <div className="space-y-12">
                            <h4 className="text-[10px] uppercase font-mono text-black/20 tracking-widest border-b border-black/5 pb-2">Banking Institution</h4>
                            <div className="grid grid-cols-2 gap-16">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Institution Name</Label>
                                    <Input
                                        value={settings.bankDetails?.bankName || ""}
                                        onChange={(e) => handleNestedChange("bankDetails", "bankName", e.target.value)}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Account Fiduciary</Label>
                                    <Input
                                        value={settings.bankDetails?.accountName || ""}
                                        onChange={(e) => handleNestedChange("bankDetails", "accountName", e.target.value)}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Account Number</Label>
                                    <Input
                                        value={settings.bankDetails?.accountNumber || ""}
                                        onChange={(e) => handleNestedChange("bankDetails", "accountNumber", e.target.value)}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">IFSC / Routing Code</Label>
                                    <Input
                                        value={settings.bankDetails?.ifscCode || ""}
                                        onChange={(e) => handleNestedChange("bankDetails", "ifscCode", e.target.value)}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-12">
                            <h4 className="text-[10px] uppercase font-mono text-black/20 tracking-widest border-b border-black/5 pb-2">Digital Settlement (UPI)</h4>
                            <div className="grid grid-cols-2 gap-16">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">UPI Credential (VPA)</Label>
                                    <Input
                                        value={settings.upiDetails?.upiId || ""}
                                        onChange={(e) => handleNestedChange("upiDetails", "upiId", e.target.value)}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                        placeholder="e.g. name@upi"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Registered Payee Name</Label>
                                    <Input
                                        value={settings.upiDetails?.payeeName || ""}
                                        onChange={(e) => handleNestedChange("upiDetails", "payeeName", e.target.value)}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* 4. Protocols */}
                <FocusArea title="Environmental Protocols">
                    <div className="space-y-16">
                        <div className="space-y-8">
                            <h4 className="text-[10px] uppercase font-mono text-black/20 tracking-widest">Notification Thresholds</h4>
                            <div className="flex items-center justify-between border-b border-black/5 pb-6">
                                <Label className="text-[11px] font-mono uppercase tracking-widest text-black/60">Overdue Event Alerts</Label>
                                <Switch
                                    checked={settings.notificationSettings?.invoiceOverdue}
                                    onCheckedChange={(c) => handleNestedChange("notificationSettings", "invoiceOverdue", c)}
                                    className="data-[state=checked]:bg-black"
                                />
                            </div>
                            <div className="flex items-center justify-between border-b border-black/5 pb-6">
                                <Label className="text-[11px] font-mono uppercase tracking-widest text-black/60">Intelligence Discontinuity Alerts</Label>
                                <Switch
                                    checked={settings.notificationSettings?.dailyUpdateMiss}
                                    onCheckedChange={(c) => handleNestedChange("notificationSettings", "dailyUpdateMiss", c)}
                                    className="data-[state=checked]:bg-black"
                                />
                            </div>
                        </div>

                        <div className="space-y-8">
                            <h4 className="text-[10px] uppercase font-mono text-black/20 tracking-widest">Security Constraints</h4>
                            <div className="grid grid-cols-2 gap-16">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Session Persistence (Minutes)</Label>
                                    <Input
                                        type="number"
                                        value={settings.sessionTimeoutMins}
                                        onChange={(e) => handleChange("sessionTimeoutMins", parseInt(e.target.value))}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                    />
                                </div>
                                <div className="flex items-end">
                                    <Button variant="outline" className="w-full text-[10px] uppercase font-mono tracking-widest border-black/10 h-8 hover:bg-black/5 transition-all">
                                        Force Registry Reset
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Core Context Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}
