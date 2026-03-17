"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { CreateInvoiceDialog } from "@/components/projects/create-invoice-dialog";

interface Milestone {
    id: string;
    title: string;
    amount: number;
    dueDate?: Date | string;
    status?: string;
}

interface MilestoneListProps {
    milestones: Milestone[];
    currency: string;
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

export function MilestoneList({ milestones, currency, project }: MilestoneListProps) {
    const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
    const [selectedMilestone, setSelectedMilestone] = useState<Milestone | undefined>(undefined);

    const handleInvoiceClick = (milestone: Milestone) => {
        setSelectedMilestone(milestone);
        setIsInvoiceOpen(true);
    };

    if (milestones.length === 0) {
        return <div className="text-center py-8 text-muted-foreground">No milestones defined.</div>;
    }

    return (
        <div className="space-y-4">
            {milestones.map((m) => (
                <div key={m.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors">
                    <div>
                        <div className="font-semibold">{m.title}</div>
                        <div className="text-sm text-muted-foreground">Due: {m.dueDate ? format(new Date(m.dueDate), "MMM d") : "No date"}</div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="font-bold">
                            {new Intl.NumberFormat("en-IN", { style: "currency", currency: currency }).format(Number(m.amount))}
                        </div>
                        <Badge variant={m.status === "PAID" ? "default" : m.status === "INVOICED" ? "secondary" : "outline"}>
                            {m.status}
                        </Badge>
                        {m.status === "PLANNED" && (
                            <Button size="sm" variant="outline" onClick={() => handleInvoiceClick(m)}>
                                Invoice
                            </Button>
                        )}
                    </div>
                </div>
            ))}

            <CreateInvoiceDialog
                project={project}
                milestone={selectedMilestone}
                open={isInvoiceOpen}
                onOpenChange={setIsInvoiceOpen}
            />
        </div>
    );
}
