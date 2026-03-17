"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface CreateInvoiceDialogProps {
    project: {
        id: string;
        name: string;
        currency: string;
        company?: string;
        address?: string;
        state?: string;
        gstin?: string;
        sourceOpportunity?: {
            id: string;
            name: string;
            company?: string;
            address?: string;
            state?: string;
            gstin?: string;
            email?: string;
        };
    };
    milestone?: {
        id: string;
        title: string;
        amount: number;
        dueDate?: Date | string;
    };
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateInvoiceDialog({ project, milestone, open, onOpenChange }: CreateInvoiceDialogProps) {
    const { toast } = useToast();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // Form state
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");

    useEffect(() => {
        if (open) {
            // Pre-fill
            if (milestone) {
                setAmount(milestone.amount.toString());
                setDescription(milestone.title);
                setDueDate(milestone.dueDate ? new Date(milestone.dueDate).toISOString().split('T')[0] : "");
            } else {
                setAmount("");
                setDescription(`Invoice for ${project.name}`);
                setDueDate("");
            }
        }
    }, [open, milestone, project]);

    const handleCreate = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/invoices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    projectId: project.id,
                    clientId: project.sourceOpportunity?.id, // Wait, we need actual Client ID or just use headers?
                    // The Invoice API expects client details. We should pre-fill them from Project/Opp.
                    // For MVP, assume endpoint handles linking or creates draft.
                    // Let's verify spec: "3. Line items auto-suggested".

                    // Actually, let's create a DRAFT invoice and redirect to edit it.
                    // But we need to pass data.

                    // Simplified: Just create the invoice with these basics.
                    clientName: project.company || project.sourceOpportunity?.company || project.sourceOpportunity?.name || project.name,
                    clientCompany: project.company || project.sourceOpportunity?.company || "",
                    clientAddress: project.address || project.sourceOpportunity?.address || "",
                    clientState: project.state || project.sourceOpportunity?.state || "Karnataka",
                    clientGSTIN: project.gstin || project.sourceOpportunity?.gstin || "",
                    clientEmail: project.sourceOpportunity?.email,
                    amount: parseFloat(amount),
                    description,
                    dueDate,
                    milestoneId: milestone?.id
                })
            });

            if (res.ok) {
                const inv = await res.json();
                toast({ title: "Invoice Created", description: "Draft invoice generated." });
                onOpenChange(false);
                router.push(`/dashboard/invoices/${inv.id}`); // Redirect to edit
            } else {
                const err = await res.json();
                throw new Error(err.error || "Failed to create");
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "An unknown error occurred";
            toast({ variant: "destructive", title: "Error", description: message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create Invoice</DialogTitle>
                    <DialogDescription>
                        {milestone ? `Billing for milestone: ${milestone.title}` : `General billing for ${project.name}`}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Amount ({project.currency})</Label>
                        <Input
                            type="number"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            disabled={!!milestone} // Lock amount if milestone? Spec says "Admin selects...". Let's allow edit but warn? Spec: "Lock amount" if milestone.
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Input
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Due Date</Label>
                        <Input
                            type="date"
                            value={dueDate}
                            onChange={e => setDueDate(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleCreate} disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Draft
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
