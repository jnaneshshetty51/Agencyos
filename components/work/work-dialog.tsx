"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

interface WorkDialogProps {
    projects: { id: string; name: string }[];
    users: { id: string; name: string }[];
    existingWork?: {
        id: string;
        title: string;
        description?: string | null;
        assigneeId?: string | null;
        dueDate?: Date | string | null;
        status: string;
        projectId?: string | null;
        overdueReason?: string | null;
    };
    trigger?: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function WorkDialog({ projects, users, existingWork, trigger, open: controlledOpen, onOpenChange: setControlledOpen }: WorkDialogProps) {
    const router = useRouter();
    const { toast } = useToast();
    const [internalOpen, setInternalOpen] = useState(false);

    // Manage open state (either controlled or internal)
    const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
    const setIsOpen = setControlledOpen || setInternalOpen;

    const [formData, setFormData] = useState({
        title: existingWork?.title || "",
        description: existingWork?.description || "",
        assigneeId: existingWork?.assigneeId || "",
        dueDate: existingWork?.dueDate
            ? (typeof existingWork.dueDate === 'string'
                ? existingWork.dueDate.split("T")[0]
                : existingWork.dueDate.toISOString().split("T")[0])
            : "",
        status: existingWork?.status || "TODO",
        projectId: existingWork?.projectId || "",
        overdueReason: existingWork?.overdueReason || "",
    });

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const url = existingWork ? `/api/work/${existingWork.id}` : "/api/work";
            const method = existingWork ? "PATCH" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                toast({
                    title: "Success",
                    description: existingWork ? "Task updated successfully." : "Task created successfully.",
                });
                setIsOpen(false);
                router.refresh();
                if (!existingWork) {
                    setFormData({ title: "", description: "", assigneeId: "", dueDate: "", status: "TODO", projectId: "", overdueReason: "" });
                }
            } else {
                const data = await res.json();
                throw new Error(data.error || "Failed to save task");
            }
        } catch (error) {
            console.error("Failed to save work", error);
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : "Failed to save task",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
            <DialogContent className="max-w-xl rounded-none border-black/5 shadow-2xl bg-white p-0 overflow-hidden">
                <div className="bg-violet-50/30 p-12 border-b border-black/5">
                    <DialogHeader className="space-y-4">
                        <DialogTitle className="text-4xl font-serif italic tracking-tight text-violet-900/80">
                            {existingWork ? "Refine Directive" : "New Directive"}
                        </DialogTitle>
                        <DialogDescription className="text-[10px] font-mono uppercase tracking-[0.2em] text-violet-900/40">
                            {existingWork ? "Intelligence update required" : "Initializing system stream"}
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <form onSubmit={handleSubmit} className="p-12 space-y-12 bg-white">
                    <div className="space-y-4">
                        <Label htmlFor="title" className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">
                            Objective
                        </Label>
                        <Input
                            id="title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            className="text-xl font-serif italic border-0 border-b border-black/10 rounded-none px-0 focus-visible:ring-0 focus-visible:border-black transition-all duration-700 placeholder:text-black/10"
                            placeholder="Enter primary directive..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-12">
                        <div className="space-y-4">
                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Context</Label>
                            <Select
                                value={formData.projectId}
                                onValueChange={(val) => setFormData({ ...formData, projectId: val })}
                            >
                                <SelectTrigger className="border-0 border-b border-black/10 rounded-none px-0 focus:ring-0 text-sm font-medium tracking-tight">
                                    <SelectValue placeholder="System Global" />
                                </SelectTrigger>
                                <SelectContent className="rounded-none border-black/5">
                                    {projects.map(p => (
                                        <SelectItem key={p.id} value={p.id} className="text-sm font-medium">{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-4">
                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">State</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(val) => setFormData({ ...formData, status: val })}
                            >
                                <SelectTrigger className="border-0 border-b border-black/10 rounded-none px-0 focus:ring-0 text-[10px] font-mono uppercase tracking-widest">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent className="rounded-none border-black/5">
                                    <SelectItem value="TODO" className="text-[10px] font-mono uppercase tracking-widest">To Do</SelectItem>
                                    <SelectItem value="IN_PROGRESS" className="text-[10px] font-mono uppercase tracking-widest">In Progress</SelectItem>
                                    <SelectItem value="REVIEW" className="text-[10px] font-mono uppercase tracking-widest">Review</SelectItem>
                                    <SelectItem value="DONE" className="text-[10px] font-mono uppercase tracking-widest">Done</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-12">
                        <div className="space-y-4">
                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Ownership</Label>
                            <Select
                                value={formData.assigneeId}
                                onValueChange={(val) => setFormData({ ...formData, assigneeId: val })}
                            >
                                <SelectTrigger className="border-0 border-b border-black/10 rounded-none px-0 focus:ring-0 text-sm font-medium tracking-tight">
                                    <SelectValue placeholder="Unassigned" />
                                </SelectTrigger>
                                <SelectContent className="rounded-none border-black/5">
                                    {users.map(u => (
                                        <SelectItem key={u.id} value={u.id} className="text-sm font-medium">{u.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-4">
                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Temporal Horizon</Label>
                            <Input
                                type="date"
                                value={formData.dueDate}
                                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                className="border-0 border-b border-black/10 rounded-none px-0 focus-visible:ring-0 focus-visible:border-black transition-all duration-700 text-sm font-medium"
                            />
                        </div>
                    </div>

                    {/* Overdue Reason */}
                    {formData.dueDate && new Date(formData.dueDate) < new Date() && formData.status !== "DONE" && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-700">
                            <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-rose-600/50">Friction Justification</Label>
                            <Input
                                value={formData.overdueReason}
                                onChange={(e) => setFormData({ ...formData, overdueReason: e.target.value })}
                                placeholder="State reason for divergence..."
                                className="border-0 border-b border-rose-200 rounded-none px-0 focus-visible:ring-0 focus-visible:border-rose-500 transition-all duration-700 text-sm font-serif italic text-rose-900 placeholder:text-rose-200"
                            />
                        </div>
                    )}

                    <DialogFooter className="pt-8">
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-black hover:bg-black/90 text-white rounded-none py-8 font-serif italic text-xl transition-all duration-1000 group relative overflow-hidden"
                        >
                            <span className="relative z-10">
                                {loading ? "Processing..." : (existingWork ? "Commit Changes" : "Initialize Stream")}
                            </span>
                            <div className="absolute inset-0 bg-violet-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-1000" />
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
