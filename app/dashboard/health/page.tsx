"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

type HealthData = {
    metrics: {
        totalUsers: number;
        activeUsers: number;
        complianceRate: number;
        updatesThisWeek: number;
        workCompletedThisWeek: number;
        openIssues: number;
    };
    confidenceStats: {
        RED: number;
        AMBER: number;
        GREEN: number;
    };
    userCompliance: Array<{
        id: string;
        name: string;
        updatesThisWeek: number;
        compliant: boolean;
    }>;
};

export default function HealthPage() {
    const [data, setData] = useState<HealthData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHealth();
    }, []);

    const fetchHealth = async () => {
        try {
            const response = await fetch("/api/health");
            if (response.ok) {
                const result = await response.json();
                setData(result);
            }
        } catch (error) {
            console.error("Error fetching health:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-12">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] animate-pulse text-black/20">Polling System Vitals...</p>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-12">
                <h1 className="text-xl font-serif italic text-black/40">Fault Detected</h1>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-black/20 mt-2">Could not retrieve system metrics</p>
            </div>
        );
    }

    const totalConfidence =
        data.confidenceStats.RED +
        data.confidenceStats.AMBER +
        data.confidenceStats.GREEN;

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Operational Vitals" subtitle="Real-time assessment of system compliance and velocity." />
            </div>

            {/* Key Vital Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={`${data.metrics.complianceRate}%`} label="Compliance Rate" subtext={`${data.metrics.activeUsers} / ${data.metrics.totalUsers} users active`} />
                <MetricSummary value={data.metrics.updatesThisWeek.toString()} label="Pulse Frequency" subtext="Updates submitted" />
                <MetricSummary value={data.metrics.workCompletedThisWeek.toString()} label="Throughput" subtext={`${data.metrics.openIssues} issues open`} />
            </div>

            <div className="space-y-32">
                {/* Confidence Matrix */}
                <FocusArea title="Confidence Matrix (7 Day Window)">
                    <div className="space-y-12">
                        {[
                            { label: "High Confidence (Green)", count: data.confidenceStats.GREEN, color: "bg-black" },
                            { label: "At Risk (Amber)", count: data.confidenceStats.AMBER, color: "bg-black/40" },
                            { label: "Critical Failure (Red)", count: data.confidenceStats.RED, color: "bg-black/10" }
                        ].map((stat) => (
                            <div key={stat.label} className="group">
                                <div className="flex justify-between items-end mb-4">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-mono uppercase tracking-widest text-black/40 group-hover:text-black transition-colors">{stat.label}</p>
                                        <p className="text-2xl font-serif italic text-black">{stat.count}</p>
                                    </div>
                                    <span className="text-[10px] font-mono text-black/20 uppercase tracking-[0.3em]">
                                        {totalConfidence > 0 ? Math.round((stat.count / totalConfidence) * 100) : 0}% Distribution
                                    </span>
                                </div>
                                <div className="w-full bg-black/[0.02] h-[1px]">
                                    <div
                                        className={`${stat.color} h-[1px] transition-all duration-1000 ease-out`}
                                        style={{ width: `${totalConfidence > 0 ? (stat.count / totalConfidence) * 100 : 0}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </FocusArea>

                {/* Individual Compliance Registry */}
                <FocusArea title="Compliance Registry">
                    <div className="space-y-8">
                        {data.userCompliance.map((user) => (
                            <div key={user.id} className="flex justify-between items-center group">
                                <div className="space-y-1">
                                    <p className="text-lg font-serif italic text-black group-hover:pl-2 transition-all duration-500">{user.name}</p>
                                    <p className="text-[9px] font-mono text-black/20 uppercase tracking-widest">User ID: {user.id.substring(0, 8)}</p>
                                </div>
                                <div className="text-right space-y-2">
                                    <div className="flex items-center gap-4 justify-end">
                                        <span className="text-[10px] font-mono text-black/40 uppercase tracking-widest italic">{user.updatesThisWeek} Cycles</span>
                                        <span className={`text-[10px] font-mono uppercase tracking-[0.2em] px-2 py-0.5 border ${user.compliant ? "border-black/20 text-black" : "border-black/5 text-black/20 italic"}`}>
                                            {user.compliant ? "Compliant" : "Deficient"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Vitals Pulse Monitor // Agency OS // {format(new Date(), "yyyy")}
                </p>
            </footer>
        </div>
    );
}
