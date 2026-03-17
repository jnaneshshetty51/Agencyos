"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { AlertCircle, Calendar, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

interface RiskDependencyManagerProps {
    projectId: string;
    initialRisk: "LOW" | "MEDIUM" | "HIGH";
    initialDependency: string | null;
    initialDependencyDue: Date | string | null;
}

export function RiskDependencyManager({
    projectId,
    initialRisk = "LOW",
    initialDependency,
    initialDependencyDue
}: RiskDependencyManagerProps) {
    const [risk, setRisk] = useState(initialRisk);
    const [dependency, setDependency] = useState(initialDependency || "");
    const [dueDate, setDueDate] = useState<string>(
        initialDependencyDue ? new Date(initialDependencyDue).toISOString().split('T')[0] : ""
    );
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const handleSave = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/projects/${projectId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    riskLevel: risk,
                    clientDependency: dependency || null,
                    clientDependencyDue: dueDate ? new Date(dueDate) : null
                })
            });

            if (!res.ok) throw new Error("Failed to update");

            toast({
                title: "Project Updated",
                description: "Risk and dependency details saved.",
            });

            router.refresh();
        } catch {
            toast({
                title: "Error",
                description: "Failed to save changes.",
                variant: "destructive"
            });
        } finally {
            setIsLoading(false);
        }
    };

    const isOverdue = dueDate && new Date(dueDate) < new Date() && dependency;

    return (
        <Card className="h-full">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-muted-foreground" />
                    Risk & Dependencies
                </CardTitle>
                <CardDescription>Manage project health and blockers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

                {/* Risk Level */}
                <div className="space-y-2">
                    <Label>Risk Level</Label>
                    <Select value={risk} onValueChange={(v: "LOW" | "MEDIUM" | "HIGH") => setRisk(v)}>
                        <SelectTrigger className={
                            risk === "HIGH" ? "border-red-200 bg-red-50 text-red-900" :
                                risk === "MEDIUM" ? "border-yellow-200 bg-yellow-50 text-yellow-900" :
                                    "border-green-200 bg-green-50 text-green-900"
                        }>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="LOW">Low (Stable)</SelectItem>
                            <SelectItem value="MEDIUM">Medium (Caution)</SelectItem>
                            <SelectItem value="HIGH">High (Critical)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="border-t pt-4">
                    <Label className="mb-2 block">Client Dependency</Label>
                    <div className="space-y-3">
                        <Textarea
                            placeholder="Waiting on client for..."
                            value={dependency}
                            onChange={(e) => setDependency(e.target.value)}
                            className="resize-none h-20"
                        />

                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="date"
                                    className="pl-9"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                />
                            </div>
                        </div>

                        {dependency && (
                            <div className={`text-xs p-2 rounded flex items-center gap-2 ${isOverdue ? "bg-red-100 text-red-800" : "bg-blue-50 text-blue-800"
                                }`}>
                                {isOverdue ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                                {isOverdue ? "Overdue blocker!" : "Active dependency"}
                            </div>
                        )}
                    </div>
                </div>

                <Button onClick={handleSave} disabled={isLoading} className="w-full">
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </CardContent>
        </Card>
    );
}
