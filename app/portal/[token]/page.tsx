import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { CheckCircle2, Calendar, ShieldCheck } from "lucide-react";

async function getProjectByToken(token: string) {
    return prisma.project.findUnique({
        where: { shareToken: token },
        include: {
            milestones: { orderBy: { dueDate: "asc" } },
            invoices: { where: { status: { not: "CANCELLED" } } },
            workItems: {
                where: { status: "DONE" },
                orderBy: { updatedAt: "desc" },
                take: 5
            }
        }
    });
}

interface PortalInvoice {
    id: string;
    totalAmount: number | { toNumber: () => number };
    paidAmount: number | { toNumber: () => number };
    status: string;
}

interface PortalWorkItem {
    id: string;
    title: string;
    status: string;
}

interface PortalMilestone {
    id: string;
    title: string;
    dueDate: Date | string | null;
    status: string;
}

export default async function PortalPage(props: { params: Promise<{ token: string }> }) {
    const params = await props.params;
    const project = await getProjectByToken(params.token);

    if (!project) notFound();

    const invoicedAmount = (project.invoices as unknown as PortalInvoice[] || []).reduce((sum: number, inv: PortalInvoice) => sum + Number(inv.totalAmount), 0);
    const paidAmount = (project.invoices as unknown as PortalInvoice[] || []).reduce((sum: number, inv: PortalInvoice) => sum + Number(inv.paidAmount), 0);
    const projectValue = Number(project.projectValue);
    const outstandingAmount = Math.max(0, projectValue - invoicedAmount);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: project.currency,
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-black selection:bg-black/5 flex flex-col items-center py-24 px-8 relative overflow-hidden">
            {/* Ambient Background Accents */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-lavender/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-sand/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl w-full space-y-32 relative z-10">
                {/* Header */}
                <header className="space-y-8 border-b border-black/5 pb-16">
                    <div className="flex justify-between items-start">
                        <div className="space-y-2">
                            <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-black/20">Client Environment portal</span>
                            <h1 className="text-4xl font-serif italic tracking-tight">{project.name}</h1>
                        </div>
                        <div className="px-4 py-2 border border-black/10 rounded-full flex items-center gap-2 bg-white/50 backdrop-blur-sm">
                            <ShieldCheck className="h-3 w-3 text-black/40" />
                            <span className="text-[9px] font-mono uppercase tracking-widest text-black/60">Verified Snapshot</span>
                        </div>
                    </div>
                </header>

                {/* Core Status */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-16">
                    <div className="space-y-2 p-8 bg-white/40 backdrop-blur-[2px] border border-black/[0.03] rounded-sm">
                        <span className="text-[8px] font-mono uppercase tracking-widest text-black/20">Operational Status</span>
                        <p className="text-lg font-serif italic">{project.status}</p>
                    </div>
                    <div className="space-y-2 p-8 bg-white/40 backdrop-blur-[2px] border border-black/[0.03] rounded-sm">
                        <span className="text-[8px] font-mono uppercase tracking-widest text-black/20">Contract Value</span>
                        <p className="text-lg font-mono font-bold">{formatCurrency(projectValue)}</p>
                    </div>
                    <div className="space-y-2 p-8 bg-white/40 backdrop-blur-[2px] border border-black/[0.03] rounded-sm">
                        <span className="text-[8px] font-mono uppercase tracking-widest text-black/20">Engagement Level</span>
                        <p className="text-lg font-serif italic">Active Delivery</p>
                    </div>
                </section>

                {/* Objective */}
                <section className="space-y-8">
                    <h2 className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/20">Initiative Foundation</h2>
                    <p className="text-2xl font-serif italic leading-relaxed text-black/70 decoration-lavender/30 underline-offset-8 underline decoration-2">
                        &quot;{project.objective || "Awaiting specific instantiation objective."}&quot;
                    </p>
                </section>

                {/* Recent Achievements */}
                <section className="space-y-12">
                    <div className="flex justify-between items-end">
                        <h2 className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/20">Recent achievements</h2>
                        <span className="text-[8px] font-mono text-black/10 uppercase tracking-widest">Last 5 Completed Items</span>
                    </div>
                    <div className="space-y-4">
                        {(project.workItems as unknown as PortalWorkItem[]).length > 0 ? (
                            (project.workItems as unknown as PortalWorkItem[]).map((item: PortalWorkItem) => (
                                <div key={item.id} className="flex items-center gap-6 group">
                                    <div className="h-[1px] w-8 bg-black/5 group-hover:w-12 group-hover:bg-black/20 transition-all duration-500" />
                                    <span className="text-sm font-serif italic text-black/60 group-hover:text-black transition-colors">{item.title}</span>
                                    <CheckCircle2 className="h-3 w-3 text-black/10 group-hover:text-green-500/40 transition-colors ml-auto" />
                                </div>
                            ))
                        ) : (
                            <p className="text-[10px] font-mono text-black/20 uppercase italic pb-12">
                                Baseline verification in progress...
                            </p>
                        )}
                    </div>
                </section>

                {/* Delivery Schedule */}
                <section className="space-y-12">
                    <h2 className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/20">Delivery milestones</h2>
                    <div className="border border-black/5 divide-y divide-black/5 bg-white/30 backdrop-blur-sm">
                        {(project.milestones as unknown as PortalMilestone[] || []).map((m: PortalMilestone) => (
                            <div key={m.id} className="p-8 flex justify-between items-center hover:bg-white/50 transition-colors">
                                <div className="space-y-1">
                                    <h3 className="text-lg font-serif italic text-black/80">{m.title}</h3>
                                    <div className="flex items-center gap-2 text-[10px] font-mono text-black/30">
                                        <Calendar className="h-2 w-2" />
                                        {m.dueDate ? format(new Date(m.dueDate), "dd.MM.yyyy") : "TBD"}
                                    </div>
                                </div>
                                <div className={`text-[9px] font-mono uppercase tracking-widest px-3 py-1 rounded-full border ${m.status === 'COMPLETED' ? 'bg-black text-white border-black' : 'border-black/10 text-black/40'
                                    }`}>
                                    {m.status}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Financial Summary */}
                <section className="bg-white/80 backdrop-blur-md p-16 border border-black/5 space-y-12 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-lavender/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-1000" />
                    <h2 className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/20">Financial Snapshot</h2>
                    <div className="grid grid-cols-2 gap-16 relative z-10">
                        <div className="space-y-2">
                            <span className="text-[8px] font-mono uppercase tracking-widest text-black/20">Invoiced Realized</span>
                            <p className="text-3xl font-mono text-black/80">{formatCurrency(invoicedAmount)}</p>
                            <p className="text-[9px] font-mono text-black/30 uppercase tracking-tighter">
                                {formatCurrency(paidAmount)} Liquidity collected
                            </p>
                        </div>
                        <div className="space-y-2">
                            <span className="text-[8px] font-mono uppercase tracking-widest text-black/20">Outstanding Magnitude</span>
                            <p className="text-3xl font-mono text-orange-600 font-bold">{formatCurrency(outstandingAmount)}</p>
                        </div>
                    </div>
                </section>

                <footer className="pt-32 pb-16 text-center space-y-8">
                    <div className="h-[1px] w-12 bg-black/10 mx-auto" />
                    <p className="text-[9px] font-mono uppercase tracking-[0.5em] text-black/10">
                        Institutional Intelligence // Agency OS
                    </p>
                </footer>
            </div>
        </div>
    );
}
