"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { WorkDialog } from "./work-dialog";

interface WorkItemActionsProps {
    work: {
        id: string;
        status: string;
        title: string;
        description?: string | null;
        assigneeId?: string | null;
        dueDate?: Date | string | null;
        projectId?: string | null;
        overdueReason?: string | null;
    };
    projects: { id: string; name: string }[];
    users: { id: string; name: string }[];
}

export function WorkItemActions({ work, projects, users }: WorkItemActionsProps) {
    const router = useRouter();
    const [isEditOpen, setIsEditOpen] = useState(false);

    const handleStatusChange = async (newStatus: string) => {
        try {
            await fetch(`/api/work/${work.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            router.refresh();
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Delete this task?")) return;
        try {
            await fetch(`/api/work/${work.id}`, { method: "DELETE" });
            router.refresh();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            <WorkDialog
                projects={projects}
                users={users}
                existingWork={work}
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
            />

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                            <CheckCircle2 className="mr-2 h-4 w-4" /> Status
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                            {["TODO", "IN_PROGRESS", "REVIEW", "DONE"].map(status => (
                                <DropdownMenuItem key={status} onClick={() => handleStatusChange(status)}>
                                    {status === work.status && "✓ "} {status.replace("_", " ")}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}
