"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Plus, Loader2, Calendar, FileWarning, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

type ScopeChange = {
    id: string;
    description: string;
    impact: string | null;
    changeDate: string;
    createdBy: { name: string };
};

export function ScopeChangeManager({ projectId }: { projectId: string }) {
    const [changes, setChanges] = useState<ScopeChange[]>([]);
    const [loading, setLoading] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const { toast } = useToast();

    // Form State
    const [description, setDescription] = useState("");
    const [impact, setImpact] = useState("");
    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

    const fetchChanges = useCallback(async () => {
        try {
            const res = await fetch(`/api/projects/${projectId}/scope-changes`);
            if (res.ok) {
                const data = await res.json();
                setChanges(data);
            }
        } catch {
            console.error("Failed to load scope changes");
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        fetchChanges();
    }, [projectId, fetchChanges]);

    const handleSubmit = async () => {
        if (!description) {
            toast({ title: "Description required", variant: "destructive" });
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch(`/api/projects/${projectId}/scope-changes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ description, impact, date })
            });

            if (res.ok) {
                toast({ title: "Scope change logged" });
                setIsOpen(false);
                setDescription("");
                setImpact("");
                setDate(new Date().toISOString().split('T')[0]);
                fetchChanges(); // Reload list
            } else {
                throw new Error("Failed to save");
            }
        } catch {
            toast({ title: "Error logging change", variant: "destructive" });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        <History className="h-5 w-5" /> Scope Change Log
                    </CardTitle>
                    <CardDescription>Track modifications to the original agreement.</CardDescription>
                </div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                            <Plus className="h-4 w-4 mr-2" /> Log Change
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Log Scope Change</DialogTitle>
                            <DialogDescription>
                                Document a change to the scope. This creates a permanent record.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Change Description</Label>
                                <Textarea
                                    placeholder="What changed? e.g. Added dark mode requirements..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Impact (Cost/Time)</Label>
                                <Input
                                    placeholder="e.g. +$500, +2 days"
                                    value={impact}
                                    onChange={(e) => setImpact(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Date of Change</Label>
                                <Input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                />
                            </div>
                            <Button className="w-full" onClick={handleSubmit} disabled={submitting}>
                                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Record
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent className="flex-1 min-h-[300px]">
                {loading ? (
                    <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
                ) : changes.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground border border-dashed rounded-lg">
                        <FileWarning className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No scope changes recorded.</p>
                    </div>
                ) : (
                    <ScrollArea className="h-[300px] pr-4">
                        <div className="space-y-4">
                            {changes.map((change) => (
                                <div key={change.id} className="border rounded-md p-3 text-sm bg-muted/20">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2 text-muted-foreground text-xs">
                                            <Calendar className="h-3 w-3" />
                                            {format(new Date(change.changeDate), "MMM d, yyyy")}
                                            <span className="text-muted-foreground/50 mx-1">•</span>
                                            {change.createdBy.name}
                                        </div>
                                    </div>
                                    <p className="font-medium mb-2">{change.description}</p>
                                    {change.impact && (
                                        <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-xs font-semibold bg-amber-50 dark:bg-amber-950/30 px-2 py-1 rounded w-fit">
                                            <DollarSign className="h-3 w-3" />
                                            Impact: {change.impact}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                )}
            </CardContent>
        </Card>
    );
}
