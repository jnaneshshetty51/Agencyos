import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { ShieldAlert } from "lucide-react";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

async function getActivityLogs() {
    return prisma.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
            actor: {
                select: { name: true, email: true }
            }
        }
    });
}

function getActionStyle(action: string) {
    if (action.includes("CREATE")) return "text-black";
    if (action.includes("DELETE")) return "text-black/40 italic";
    return "text-black/60";
}

export default async function ActivityPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");

    // Role Gate: Admin Only
    if (session.user.role !== "ADMIN" && session.user.role !== "MANAGER") {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-12">
                <ShieldAlert className="h-4 w-4 text-black/20 mb-4" />
                <h1 className="text-xl font-serif italic text-black/40">Access Restricted</h1>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-black/20 mt-2">Insufficient Administrative Clearance</p>
            </div>
        );
    }

    const logs = await getActivityLogs();

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Activity Registry" subtitle="Historical audit trail of systemic state transitions." />
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={logs.length.toString()} label="Logged Events" subtext="Registry depth" />
                <MetricSummary value={new Set(logs.map(l => l.actor.email)).size.toString()} label="Unique Actors" subtext="System contributors" />
                <MetricSummary value={format(new Date(), "MMM d, HH:mm")} label="Registry Sync" subtext="Last audit pull" />
            </div>

            <div className="space-y-32">
                <FocusArea title="Systemic Audit Trail">
                    <div className="space-y-12">
                        {logs.length > 0 ? (
                            logs.map((log) => (
                                <div key={log.id} className="group flex justify-between items-start border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-4">
                                            <span className={`text-[10px] font-mono uppercase tracking-widest ${getActionStyle(log.action)}`}>
                                                {log.action.replace(/_/g, " ")}
                                            </span>
                                            <span className="text-[10px] font-mono text-black/10 tracking-widest uppercase truncate max-w-[120px]">
                                                {log.entityType} — {log.entityId.substring(0, 8)}
                                            </span>
                                        </div>
                                        <h4 className="text-xl font-serif italic text-black">
                                            Action initiated by {log.actor.name}
                                        </h4>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[9px] font-mono text-black/40 uppercase tracking-[0.1em]">{log.actor.email}</span>
                                            <span className="text-[9px] font-mono text-black/20">—</span>
                                            <span className="text-[9px] font-mono text-black/40 uppercase tracking-[0.1em]">{format(new Date(log.createdAt), "MMM d, HH:mm:ss")}</span>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <div className="text-[8px] font-mono text-black/10 uppercase tracking-widest mb-1">Payload Registry</div>
                                        <div className="text-[10px] font-mono bg-black/[0.02] px-2 py-1 border border-black/5 text-black/30 max-w-[200px] truncate italic group-hover:bg-black/5 group-hover:text-black/60 transition-all">
                                            {log.details ? JSON.stringify(log.details) : "EMPTY"}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm font-serif italic text-black/20 text-center py-20">Registry empty. No systemic activity recorded.</p>
                        )}
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Audit Continuity Registry // Agency OS
                </p>
            </footer>
        </div>
    );
}
