"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, FileText } from "lucide-react";
import { CreateInvoiceDialog } from "@/components/projects/create-invoice-dialog";
import { useRouter } from "next/navigation";

interface BillingActionsProps {
    projectId: string;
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
}

export function BillingActions({ projectId, project }: BillingActionsProps) {
    const { toast } = useToast();
    const router = useRouter();
    const [isMilestoneOpen, setIsMilestoneOpen] = useState(false);
    const [newMilestone, setNewMilestone] = useState({ title: "", amount: "", dueDate: "" });
    const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
    const [selectedMilestone, setSelectedMilestone] = useState<{
        id: string;
        title: string;
        amount: number;
        dueDate?: Date | string;
    } | undefined>(undefined);

    const handleCreateMilestone = async () => {
        try {
            const res = await fetch("/api/milestones", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...newMilestone, projectId })
            });
            if (res.ok) {
                toast({ title: "Success", description: "Milestone created" });
                setIsMilestoneOpen(false);
                setNewMilestone({ title: "", amount: "", dueDate: "" });
                router.refresh();
            } else throw new Error("Failed");
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Could not create milestone" });
        }
    };

    const handleCreateInvoiceClick = (milestone?: {
        id: string;
        title: string;
        amount: number;
        dueDate?: Date | string;
    }) => {
        setSelectedMilestone(milestone);
        setIsInvoiceOpen(true);
    };

    return (
        <>
            <div className="flex justify-end gap-2">
                <Dialog open={isMilestoneOpen} onOpenChange={setIsMilestoneOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Milestone
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add Milestone</DialogTitle>
                            <DialogDescription>Define a payment trigger.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label>Title</Label>
                                <Input
                                    value={newMilestone.title}
                                    onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                                    placeholder="e.g. 50% Advance"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Amount</Label>
                                <Input
                                    type="number"
                                    value={newMilestone.amount}
                                    onChange={(e) => setNewMilestone({ ...newMilestone, amount: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Due Date</Label>
                                <Input
                                    type="date"
                                    value={newMilestone.dueDate}
                                    onChange={(e) => setNewMilestone({ ...newMilestone, dueDate: e.target.value })}
                                />
                            </div>
                        </div>
                        <Button onClick={handleCreateMilestone}>Create Milestone</Button>
                    </DialogContent>
                </Dialog>

                <Button size="sm" onClick={() => handleCreateInvoiceClick()}>
                    <FileText className="mr-2 h-4 w-4" /> Create Invoice
                </Button>
            </div>

            <CreateInvoiceDialog
                project={project}
                milestone={selectedMilestone}
                open={isInvoiceOpen}
                onOpenChange={setIsInvoiceOpen}
            />
        </>
    );
}
