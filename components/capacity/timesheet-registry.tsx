"use client";

import { useEffect, useState, useCallback } from "react";
import { format } from "date-fns";
import { Plus, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FocusArea } from "@/components/executive/focus-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface TimeLog {
    id: string;
    duration: number;
    date: string;
    description: string;
    user: { name: string };
    project: { name: string };
    milestone?: { title: string };
}

interface Project {
    id: string;
    name: string;
}

interface User {
    id: string;
    name: string;
}

interface Milestone {
    id: string;
    title: string;
}

export function TimesheetRegistry({ projects, users }: { projects: Project[], users: User[] }) {
    const { toast } = useToast();
    const [timeLogs, setTimeLogs] = useState<TimeLog[]>([]);
    const [selectedProject, setSelectedProject] = useState<string>("ALL");
    const [selectedUser, setSelectedUser] = useState<string>("ALL");

    const [isLogTimeOpen, setIsLogTimeOpen] = useState(false);
    const [newLog, setNewLog] = useState({
        duration: "",
        description: "",
        projectId: "NONE",
        milestoneId: "NONE",
        date: new Date().toISOString().split('T')[0],
    });

    const [milestones, setMilestones] = useState<Milestone[]>([]);

    const fetchTimeLogs = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (selectedProject !== "ALL") params.append("projectId", selectedProject);
            if (selectedUser !== "ALL") params.append("userId", selectedUser);

            const res = await fetch(`/api/timelogs?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setTimeLogs(data);
            }
        } catch {
            console.error("Failed to fetch time logs");
        }
    }, [selectedProject, selectedUser]);

    const fetchMilestones = useCallback(async (projectId: string) => {
        try {
            const res = await fetch(`/api/projects/${projectId}`); // Assuming this returns project info with milestones
            if (res.ok) {
                const data = await res.json();
                setMilestones(data.milestones || []);
            }
        } catch {
            console.error("Failed to fetch milestones");
        }
    }, []);

    useEffect(() => {
        fetchTimeLogs();
    }, [selectedProject, selectedUser, fetchTimeLogs]);

    useEffect(() => {
        if (newLog.projectId !== "NONE") {
            fetchMilestones(newLog.projectId);
        } else {
            setMilestones([]);
        }
    }, [newLog.projectId, fetchMilestones]);

    const handleLogTime = async () => {
        if (!newLog.duration || newLog.projectId === "NONE") {
            toast({ variant: "destructive", title: "Error", description: "Duration and Project are required" });
            return;
        }

        try {
            const res = await fetch("/api/timelogs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...newLog,
                    duration: Number(newLog.duration),
                    milestoneId: newLog.milestoneId === "NONE" ? null : newLog.milestoneId,
                }),
            });

            if (res.ok) {
                toast({ title: "Time Recorded", description: "Continuity stream updated." });
                setIsLogTimeOpen(false);
                fetchTimeLogs();
                setNewLog({
                    duration: "",
                    description: "",
                    projectId: "NONE",
                    milestoneId: "NONE",
                    date: new Date().toISOString().split('T')[0],
                });
            } else {
                toast({ variant: "destructive", title: "Error", description: "Failed to log time" });
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "An unexpected error occurred" });
        }
    };

    return (
        <FocusArea title="Timesheet Ledger" variant="lavender">
            <div className="mb-12 flex flex-col md:flex-row gap-8 items-center border-b border-black/5 pb-8">
                <div className="flex-1 flex gap-4 w-full md:w-auto">
                    <Select value={selectedUser} onValueChange={setSelectedUser}>
                        <SelectTrigger className="w-[140px] border-none shadow-none h-auto p-0 text-[10px] uppercase font-mono tracking-widest text-black/40 hover:text-black hover:bg-transparent focus:ring-0">
                            <SelectValue placeholder="Resource" />
                        </SelectTrigger>
                        <SelectContent className="rounded-none border-black/10 text-[10px] font-mono">
                            <SelectItem value="ALL">ALL RESOURCES</SelectItem>
                            {users.map(u => (
                                <SelectItem key={u.id} value={u.id}>{u.name.toUpperCase()}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={selectedProject} onValueChange={setSelectedProject}>
                        <SelectTrigger className="w-[180px] border-none shadow-none h-auto p-0 text-[10px] uppercase font-mono tracking-widest text-black/40 hover:text-black hover:bg-transparent focus:ring-0">
                            <SelectValue placeholder="Project Context" />
                        </SelectTrigger>
                        <SelectContent className="rounded-none border-black/10 text-[10px] font-mono">
                            <SelectItem value="ALL">ALL PROJECTS</SelectItem>
                            {projects.map(p => (
                                <SelectItem key={p.id} value={p.id}>{p.name.toUpperCase()}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Dialog open={isLogTimeOpen} onOpenChange={setIsLogTimeOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="h-8 rounded-none border-black/10 text-[10px] font-mono uppercase tracking-widest hover:bg-black hover:text-white transition-all duration-500">
                            <Plus className="mr-2 h-3 w-3" /> Log Time
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md bg-[#FAF9F6] border-black/10 rounded-none selection:bg-black/5">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-serif italic tracking-tight text-[#7c3aed]">Log Operational Stream</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-8 py-8">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Temporal Duration (Hours)</label>
                                <Input
                                    type="number"
                                    placeholder="0.0"
                                    step="0.5"
                                    className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus-visible:ring-0 focus-visible:border-black transition-colors font-mono"
                                    value={newLog.duration}
                                    onChange={(e) => setNewLog(prev => ({ ...prev, duration: e.target.value }))}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Narrative</label>
                                <Input
                                    placeholder="Brief description of work..."
                                    className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus-visible:ring-0 focus-visible:border-black transition-colors font-serif italic"
                                    value={newLog.description}
                                    onChange={(e) => setNewLog(prev => ({ ...prev, description: e.target.value }))}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Operational Context (Project)</label>
                                    <Select value={newLog.projectId} onValueChange={(v) => setNewLog(prev => ({ ...prev, projectId: v }))}>
                                        <SelectTrigger className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus:ring-0 p-0 text-[10px] font-mono">
                                            <SelectValue placeholder="Select Project" />
                                        </SelectTrigger>
                                        <SelectContent className="font-mono text-[10px] rounded-none">
                                            <SelectItem value="NONE">SELECT PROJECT</SelectItem>
                                            {projects.map(p => (
                                                <SelectItem key={p.id} value={p.id}>{p.name.toUpperCase()}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Milestone association</label>
                                    <Select value={newLog.milestoneId} onValueChange={(v) => setNewLog(prev => ({ ...prev, milestoneId: v }))}>
                                        <SelectTrigger className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus:ring-0 p-0 text-[10px] font-mono">
                                            <SelectValue placeholder="General" />
                                        </SelectTrigger>
                                        <SelectContent className="font-mono text-[10px] rounded-none">
                                            <SelectItem value="NONE">GENERAL/NONE</SelectItem>
                                            {milestones.map(m => (
                                                <SelectItem key={m.id} value={m.id}>{m.title.toUpperCase()}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-mono tracking-widest text-black/40">Temporal Marker</label>
                                    <Input
                                        type="date"
                                        className="bg-transparent border-t-0 border-x-0 border-b border-black/10 rounded-none focus-visible:ring-0 focus-visible:border-black transition-colors font-mono text-[10px]"
                                        value={newLog.date}
                                        onChange={(e) => setNewLog(prev => ({ ...prev, date: e.target.value }))}
                                    />
                                </div>
                            </div>

                            <Button
                                className="w-full bg-black text-white hover:bg-black/80 rounded-none font-serif italic py-6 mt-8"
                                onClick={handleLogTime}
                            >
                                Log temporal slice
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="space-y-16">
                {timeLogs.length === 0 ? (
                    <div className="py-24 text-center">
                        <p className="text-xl font-serif italic text-black/20">No temporal stream recorded.</p>
                    </div>
                ) : (
                    timeLogs.map((log) => (
                        <div
                            key={log.id}
                            className="group relative border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700"
                        >
                            <div className="flex justify-between items-baseline mb-4">
                                <div className="flex items-center gap-4">
                                    <Clock className="h-3 w-3 text-black/20" />
                                    <h3 className="text-xl font-serif italic tracking-tight text-black group-hover:text-black/70 transition-colors">
                                        {log.description || "Production Activity"}
                                    </h3>
                                </div>

                                <div className="text-[14px] font-mono font-bold tracking-tight text-black/80">
                                    {log.duration} hrs
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                                <div className="lg:col-span-12 flex flex-wrap gap-12 items-center text-[10px] uppercase tracking-[0.15em] text-black/40">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[8px] font-mono text-black/20">Resource</span>
                                        <span className="text-black/60">{log.user.name}</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[8px] font-mono text-black/20">Infrastructure</span>
                                        <span className="text-black/60">{log.project.name}</span>
                                    </div>
                                    {log.milestone && (
                                        <div className="flex flex-col gap-1">
                                            <span className="text-[8px] font-mono text-black/20">Target</span>
                                            <span className="text-black/60">{log.milestone.title}</span>
                                        </div>
                                    )}
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[8px] font-mono text-black/20">Temporal Marker</span>
                                        <span className="text-black font-mono tracking-tighter">
                                            {format(new Date(log.date), "MMM dd, yyyy")}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </FocusArea>
    );
}
