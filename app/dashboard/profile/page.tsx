import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Shield, Building2, Calendar, Lock } from "lucide-react";
import { format } from "date-fns";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

export default async function ProfilePage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            role: true,
            department: true,
        },
    });

    if (!user) {
        redirect("/login");
    }

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Personal Profile" subtitle="Identity registry and systemic authorization details." />
            </div>

            {/* Metrics / Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={user.role.name} label="Authorization Tier" subtext="Access level registry" />
                <MetricSummary value={user.department?.name || "UNASSIGNED"} label="Department" subtext="Operational allocation" />
                <MetricSummary value={format(new Date(user.createdAt), "MMM d, yyyy")} label="Onboarded" subtext="Identity instantiation" />
            </div>

            <div className="space-y-32">
                {/* Identity Focus */}
                <FocusArea title="Canonical Identity">
                    <div className="space-y-16">
                        <div className="flex items-center gap-12">
                            <div className="h-32 w-32 rounded-none border border-black/5 bg-black/[0.02] flex items-center justify-center">
                                <span className="text-4xl font-serif italic text-black/20">
                                    {user.name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2)}
                                </span>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-4xl font-serif italic tracking-tighter">{user.name}</h3>
                                <p className="text-sm font-mono text-black/40 uppercase tracking-widest">{user.email}</p>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-black/5 grid grid-cols-2 gap-16">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Employee Identifier</Label>
                                <div className="text-sm font-mono tracking-widest">
                                    {user.employeeId || user.id.split("-")[0].toUpperCase()}
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] uppercase font-mono text-black/40">Status Vector</Label>
                                <div className="flex items-center gap-2">
                                    <div className={`h-1.5 w-1.5 rounded-full ${user.active ? "bg-black" : "bg-black/10"}`} />
                                    <span className="text-[10px] font-mono uppercase tracking-widest">
                                        {user.active ? "Authorized" : "Revoked"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* System Access Details */}
                <FocusArea title="Systemic Access Registry">
                    <div className="space-y-12">
                        <div className="flex justify-between items-baseline border-b border-black/5 pb-4">
                            <div className="flex items-center gap-4">
                                <Shield className="h-3 w-3 text-black/20" />
                                <span className="text-[11px] font-mono uppercase tracking-widest text-black/60">Authorization Role</span>
                            </div>
                            <span className="text-sm font-serif italic">{user.role.name}</span>
                        </div>
                        <div className="flex justify-between items-baseline border-b border-black/5 pb-4">
                            <div className="flex items-center gap-4">
                                <Building2 className="h-3 w-3 text-black/20" />
                                <span className="text-[11px] font-mono uppercase tracking-widest text-black/60">Departmental Context</span>
                            </div>
                            <span className="text-sm font-serif italic">{user.department?.name || "General Resources"}</span>
                        </div>
                        <div className="flex justify-between items-baseline border-b border-black/5 pb-4">
                            <div className="flex items-center gap-4">
                                <Calendar className="h-3 w-3 text-black/20" />
                                <span className="text-[11px] font-mono uppercase tracking-widest text-black/60">Registry Date</span>
                            </div>
                            <span className="text-sm font-serif italic">{format(new Date(user.createdAt), "MMMM do, yyyy")}</span>
                        </div>
                        <div className="flex justify-between items-baseline border-b border-black/5 pb-4">
                            <div className="flex items-center gap-4">
                                <Lock className="h-3 w-3 text-black/20" />
                                <span className="text-[11px] font-mono uppercase tracking-widest text-black/60">Authentication Protocol</span>
                            </div>
                            <span className="text-[10px] font-mono tracking-[0.5em] text-black/20">••••••••••••</span>
                        </div>
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Identity Persistence Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}

// Minimal Label mock for server component
function Label({ children, className }: { children: React.ReactNode, className?: string }) {
    return <span className={className}>{children}</span>;
}
