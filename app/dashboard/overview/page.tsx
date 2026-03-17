"use client";

import { useEffect, useState } from "react";
import { ExecutiveHeader } from "@/components/executive/header";
import { MetricSummary } from "@/components/executive/metric-summary";
import { FocusArea } from "@/components/executive/focus-area";
import { Loader2 } from "lucide-react";

type OverviewData = {
    metrics: {
        totalUsers: number | null;
        totalProjects: number;
        totalWork: number;
        openIssues: number;
    };
    recentUpdates: Array<{
        id: string;
        yesterday: string;
        today: string;
        confidence: string;
        date: string;
        user: {
            id: string;
            name: string;
        };
    }>;
    myWork: Array<{
        id: string;
        title: string;
        status: string;
        dueDate: string | null;
        project: {
            id: string;
            name: string;
        } | null;
    }>;
    criticalIssues: Array<{
        id: string;
        title: string;
        severity: string;
        reporter: {
            id: string;
            name: string;
        };
        project: {
            id: string;
            name: string;
        } | null;
    }>;
};

export default function OverviewPage() {
    const [data, setData] = useState<OverviewData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOverview();
    }, []);

    const fetchOverview = async () => {
        try {
            const response = await fetch("/api/overview");
            if (response.ok) {
                const result = await response.json();
                setData(result);
            }
        } catch (error) {
            console.error("Error fetching overview:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-4 w-4 animate-spin text-black/20" />
            </div>
        );
    }

    if (!data) {
        return <div className="p-8 text-black/40 font-serif italic text-sm">Failed to load system intelligence.</div>;
    }

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <ExecutiveHeader title="Overview" />

            <div className="space-y-24">
                {/* Metrics Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 animate-in fade-in slide-in-from-bottom-2 duration-1000 delay-200">
                    <MetricSummary
                        label="Active Projects"
                        value={data.metrics.totalProjects}
                        subtext="LTS"
                        variant="sage"
                        delay="100ms"
                    />
                    <MetricSummary
                        label="Work Items"
                        value={data.metrics.totalWork}
                        subtext="System-wide"
                        variant="lavender"
                        delay="200ms"
                    />
                    <MetricSummary
                        label="Open Issues"
                        value={data.metrics.openIssues}
                        subtext="Active"
                        variant="rose"
                        delay="300ms"
                    />
                    {data.metrics.totalUsers !== null && (
                        <MetricSummary
                            label="Active Talent"
                            value={data.metrics.totalUsers}
                            subtext="FTE"
                            variant="blue"
                            delay="400ms"
                        />
                    )}
                </div>

                {/* Primary Content Flow */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    <div className="lg:col-span-12 space-y-16">
                        <FocusArea title="My Active Work" variant="lavender">
                            <div className="space-y-10">
                                {data.myWork.length > 0 ? (
                                    data.myWork.map((work, idx) => (
                                        <div key={work.id} className="group grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline border-l border-black/0 hover:border-black/10 hover:pl-6 transition-all duration-700">
                                            <div className="lg:col-span-2 text-[10px] font-mono text-black/30 pt-1 group-hover:text-black/60 transition-colors">
                                                0{idx + 1} / {work.status}
                                            </div>
                                            <div className="lg:col-span-7">
                                                <h3 className="text-lg font-medium tracking-tight text-black group-hover:text-black/70 transition-colors">
                                                    {work.title}
                                                </h3>
                                                <p className="text-[11px] uppercase tracking-wide text-black/40 mt-1">
                                                    {work.project?.name || "Independent"}
                                                </p>
                                            </div>
                                            <div className="lg:col-span-3 text-right">
                                                <span className="text-[10px] font-mono text-black/40">
                                                    {work.dueDate ? new Date(work.dueDate).toLocaleDateString() : "No Deadline"}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm font-serif italic text-black/30">Stable - No active work assigned.</p>
                                )}
                            </div>
                        </FocusArea>

                        <FocusArea title="System Activity" variant="sage">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                <div className="space-y-6">
                                    <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-black/30 border-b border-black/5 pb-2">
                                        Recent Velocity
                                    </h4>
                                    <div className="space-y-6">
                                        {data.recentUpdates.map((update) => (
                                            <div key={update.id} className="flex flex-col gap-1 transition-all duration-500 hover:pl-2">
                                                <span className="text-xs font-medium text-black">{update.user.name}</span>
                                                <div className="flex justify-between items-center text-[10px] font-mono text-black/40">
                                                    <span>{new Date(update.date).toLocaleDateString()}</span>
                                                    <span className={update.confidence === "RED" ? "text-black font-bold" : ""}>
                                                        Conf: {update.confidence}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-black/30 border-b border-black/5 pb-2">
                                        High Severity Issues
                                    </h4>
                                    <div className="space-y-6">
                                        {data.criticalIssues.length > 0 ? (
                                            data.criticalIssues.map((issue) => (
                                                <div key={issue.id} className="group bg-black/5 p-4 rounded-sm border border-black/5 transition-all hover:bg-black/10">
                                                    <h5 className="text-sm font-medium tracking-tight text-black group-hover:text-black/80 transition-colors">
                                                        {issue.title}
                                                    </h5>
                                                    <div className="flex justify-between mt-2 text-[10px] font-mono text-black/40">
                                                        <span>{issue.project?.name || "Global"}</span>
                                                        <span>By {issue.reporter.name}</span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-[11px] font-serif italic text-black/30 pt-4">Nominal - No critical issues reported.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </FocusArea>
                    </div>
                </div>

                <footer className="py-24 border-t border-black/5 text-center space-y-4">
                    <p className="text-[10px] font-mono text-black/20 tracking-widest uppercase">
                        End of Intelligence Flow // Agency OS
                    </p>
                </footer>
            </div>
        </div>
    );
}
