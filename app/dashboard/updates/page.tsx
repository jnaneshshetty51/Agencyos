"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

type DailyUpdate = {
    id: string;
    yesterday: string;
    today: string;
    issues?: string;
    confidence: "GREEN" | "AMBER" | "RED";
    date: string;
    user: {
        id: string;
        name: string;
    };
    tasks?: { id: string; title: string; status: string }[];
};

export default function UpdatesPage() {
    const [updates, setUpdates] = useState<DailyUpdate[]>([]);
    const [todayUpdate, setTodayUpdate] = useState<DailyUpdate | null>(null);
    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState<{ id: string; title: string; project?: { name: string } }[]>([]);
    const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
    const [showReminder, setShowReminder] = useState(false);

    const [formData, setFormData] = useState({
        yesterday: "",
        today: "",
        issues: "",
        confidence: "AMBER" as "GREEN" | "AMBER" | "RED",
    });

    const fetchTasks = useCallback(async () => {
        try {
            const res = await fetch("/api/work?assignedToMe=true&status=IN_PROGRESS");
            if (res.ok) {
                setTasks(await res.json());
            }
        } catch (e) { console.error(e) }
    }, []);

    const fetchUpdates = useCallback(async () => {
        try {
            const response = await fetch("/api/updates");
            if (response.ok) {
                const data = await response.json();
                setUpdates(data);

                const todayStr = new Date().toISOString().split("T")[0];
                const existing = data.find((u: DailyUpdate) => u.date.split("T")[0] === todayStr);

                if (existing) {
                    setTodayUpdate(existing);
                    setFormData({
                        yesterday: existing.yesterday,
                        today: existing.today,
                        issues: existing.issues || "",
                        confidence: existing.confidence,
                    });
                    setShowReminder(false);
                } else {
                    setShowReminder(true);
                }
            }
        } catch (error) {
            console.error("Error fetching updates:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUpdates();
        fetchTasks();
    }, [fetchUpdates, fetchTasks]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const method = todayUpdate ? "PATCH" : "POST";
            const url = todayUpdate ? `/api/updates/${todayUpdate.id}` : "/api/updates";

            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...formData, taskIds: selectedTaskIds }),
            });

            if (response.ok) await fetchUpdates();
        } catch (error) {
            console.error("Error saving update:", error);
        }
    };

    const toggleTask = (taskId: string) => {
        setSelectedTaskIds(prev =>
            prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                    Synchronizing Intelligence Updates...
                </div>
            </div>
        );
    }

    const confidenceMetrics = {
        GREEN: updates.filter(u => u.confidence === "GREEN").length,
        AMBER: updates.filter(u => u.confidence === "AMBER").length,
        RED: updates.filter(u => u.confidence === "RED").length,
    };

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Daily Updates" subtitle="Intelligence reports and task synchronization." />

                {showReminder && (
                    <div className="mt-12 bg-black text-white px-4 py-2 flex items-center gap-4">
                        <span className="text-[10px] uppercase font-mono tracking-widest">Awaiting Today&apos;s Update</span>
                    </div>
                )}
            </div>

            {/* Confidence Overview */}
            <div className="grid grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={confidenceMetrics.GREEN.toString()} label="Confidence: Green" subtext="Operational flow" variant="blue" />
                <MetricSummary value={confidenceMetrics.AMBER.toString()} label="Confidence: Amber" subtext="Potential friction" variant="blue" />
                <MetricSummary value={confidenceMetrics.RED.toString()} label="Confidence: Red" subtext="Impediments registered" variant="blue" />
            </div>

            <div className="space-y-32">
                {/* Submission Form */}
                <FocusArea title={todayUpdate ? "Update Existing Intelligence" : "Registry Today's Update"} variant="blue">
                    <form onSubmit={handleSubmit} className="space-y-16">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                            <div className="space-y-12">
                                <div className="space-y-4">
                                    <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Retroactive Progress (Yesterday)</Label>
                                    <Textarea
                                        value={formData.yesterday}
                                        onChange={(e) => setFormData({ ...formData, yesterday: e.target.value })}
                                        className="text-[13px] font-serif italic border-0 border-b border-black/10 rounded-none px-0 focus-visible:ring-0 focus-visible:border-black/30 transition-all duration-700 placeholder:text-black/10 min-h-[100px] resize-none leading-relaxed bg-transparent"
                                        placeholder="Retrospective overview..."
                                        required
                                    />
                                </div>
                                <div className="space-y-4">
                                    <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Forecasted Activity (Today)</Label>
                                    <Textarea
                                        value={formData.today}
                                        onChange={(e) => setFormData({ ...formData, today: e.target.value })}
                                        className="text-[13px] font-serif italic border-0 border-b border-black/10 rounded-none px-0 focus-visible:ring-0 focus-visible:border-black/30 transition-all duration-700 placeholder:text-black/10 min-h-[100px] resize-none leading-relaxed bg-transparent"
                                        placeholder="Objectives for today..."
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-12">
                                <div className="space-y-4">
                                    <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Linked Task Integration</Label>
                                    <div className="border border-black/5 p-6 max-h-[220px] overflow-y-auto space-y-4 bg-blue-50/10">
                                        {tasks.length > 0 ? tasks.map(task => (
                                            <div key={task.id} className="flex items-center gap-4 group/item cursor-pointer" onClick={() => toggleTask(task.id)}>
                                                <div className={`h-2.5 w-2.5 border border-black/20 rounded-none flex items-center justify-center transition-all ${selectedTaskIds.includes(task.id) ? 'bg-black border-black' : 'group-hover/item:border-black/40'}`}>
                                                    {selectedTaskIds.includes(task.id) && <div className="w-1 h-1 bg-white" />}
                                                </div>
                                                <span className={`text-[10px] font-mono uppercase tracking-widest transition-colors ${selectedTaskIds.includes(task.id) ? 'text-black' : 'text-black/30'}`}>
                                                    [{task.project?.name || "DIRECT REVENUE"}] {task.title}
                                                </span>
                                            </div>
                                        )) : <p className="text-[9px] font-mono text-black/20 uppercase tracking-widest">No active work items detected.</p>}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-12 pt-4">
                                    <div className="space-y-4">
                                        <Label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30">Confidence Vector</Label>
                                        <select
                                            value={formData.confidence}
                                            onChange={(e) => setFormData({ ...formData, confidence: e.target.value as "GREEN" | "AMBER" | "RED" })}
                                            className="w-full bg-transparent border-0 border-b border-black/10 focus:outline-none h-10 text-[11px] font-mono uppercase tracking-widest"
                                        >
                                            <option value="GREEN">Green (Optimal)</option>
                                            <option value="AMBER">Amber (Caution)</option>
                                            <option value="RED">Red (Impeded)</option>
                                        </select>
                                    </div>
                                    <div className="flex items-end">
                                        <Button
                                            type="submit"
                                            className="w-full rounded-none bg-black text-white hover:bg-black/90 font-serif italic h-14 transition-all duration-1000 group relative overflow-hidden text-lg"
                                        >
                                            <span className="relative z-10">{todayUpdate ? "Update Transcript" : "Commit Update"}</span>
                                            <div className="absolute inset-0 bg-blue-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-1000" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </FocusArea>

                {/* History */}
                <FocusArea title="Intelligence History" variant="blue">
                    <div className="space-y-24">
                        {updates.map((update) => (
                            <div key={update.id} className="group relative border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                                <div className="flex justify-between items-baseline mb-6">
                                    <div className="flex items-center gap-4">
                                        <span className="text-[10px] font-mono text-black/20">{new Date(update.date).toLocaleDateString()}</span>
                                        <h3 className="text-xl font-serif italic tracking-tight text-black">{update.user.name}</h3>
                                    </div>
                                    <div className={`text-[10px] font-mono uppercase tracking-widest ${update.confidence === 'RED' ? 'font-bold underline decoration-black/20' : update.confidence === 'AMBER' ? 'text-black/60' : 'text-black/20'}`}>
                                        Vector: {update.confidence}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-12">
                                    <div className="space-y-4">
                                        <span className="text-[9px] font-mono text-black/20 uppercase tracking-widest">Retrospective</span>
                                        <p className="text-[13px] font-light text-black/60 leading-relaxed italic border-l border-black/5 pl-4">
                                            {update.yesterday}
                                        </p>
                                    </div>
                                    <div className="space-y-4">
                                        <span className="text-[9px] font-mono text-black/20 uppercase tracking-widest">Forecast</span>
                                        <p className="text-[13px] font-light text-black/60 leading-relaxed italic border-l border-black/5 pl-4">
                                            {update.today}
                                        </p>
                                    </div>
                                </div>

                                {update.tasks && update.tasks.length > 0 && (
                                    <div className="mt-8 flex flex-wrap gap-2">
                                        {update.tasks.map(task => (
                                            <span key={task.id} className="text-[8px] font-mono uppercase tracking-widest px-2 py-0.5 border border-black/5 bg-black/[0.02]">
                                                {task.title}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Intelligence Continuity Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}
