import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { BillingActions } from "@/components/projects/billing-actions";
import { MilestoneList } from "@/components/projects/milestone-list";
import { RiskDependencyManager } from "@/components/projects/risk-dependency-manager";
import { ScopeChangeManager } from "@/components/projects/scope-change-manager";
import { TemplateSelector } from "@/components/projects/template-selector";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";
import { ShareProject } from "@/components/projects/share-project";

// Data Fetching Functions
async function getProjectWithRelations(id: string) {
    return prisma.project.findUnique({
        where: { id },
        include: {
            department: true,
            owner: true,
            sourceOpportunity: true,
            milestones: { orderBy: { dueDate: "asc" } },
        },
    });
}

async function getBillingStats(projectId: string) {
    const invoices = await prisma.invoice.findMany({
        where: { projectId, status: { not: "CANCELLED" } },
    });

    const expenses = await prisma.expense.findMany({
        where: { projectId },
    });

    const invoicedAmount = invoices.reduce((sum: number, inv) => sum + Number(inv.totalAmount), 0);
    const paidAmount = invoices.reduce((sum: number, inv) => sum + Number(inv.paidAmount), 0);
    const totalExpenses = expenses.reduce((sum: number, exp) => sum + Number(exp.amount), 0);

    return { invoicedAmount, paidAmount, totalExpenses };
}

async function getWorkStats(projectId: string) {
    const workItems = await prisma.work.findMany({
        where: { projectId },
        select: { status: true }
    });

    const total = workItems.length;
    const done = workItems.filter(w => w.status === "DONE").length;
    const inProgress = workItems.filter(w => w.status === "IN_PROGRESS").length;
    const todo = workItems.filter(w => w.status === "TODO").length;

    return { total, done, inProgress, todo, items: workItems };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const [project, billingStats, workStats] = await Promise.all([
        getProjectWithRelations(id),
        getBillingStats(id),
        getWorkStats(id),
    ]);

    if (!project) notFound();

    const projectValue = Number(project.projectValue);
    const invoicedAmount = billingStats.invoicedAmount;
    const paidAmount = billingStats.paidAmount;
    const outstandingAmount = Math.max(0, projectValue - invoicedAmount);
    const progressPercent = projectValue > 0 ? (invoicedAmount / projectValue) * 100 : 0;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: project.currency,
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <div>
                    <Button
                        variant="ghost"
                        className="p-0 h-auto hover:bg-transparent text-black/20 hover:text-black transition-colors mb-8 group"
                        asChild
                    >
                        <Link href="/dashboard/projects">
                            <ArrowLeft className="mr-2 h-3 w-3 group-hover:-translate-x-1 transition-transform" />
                            <span className="text-[10px] uppercase font-mono tracking-widest">Return to Portfolio</span>
                        </Link>
                    </Button>
                    <ExecutiveHeader
                        title={project.name}
                        subtitle={`${project.department.name} // Status: ${project.status}`}
                    />
                </div>
            </div>

            {/* Core Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary
                    value={formatCurrency(projectValue)}
                    label="Contractual Value"
                    subtext="Gross Magnitude"
                    variant="lavender"
                />
                <MetricSummary
                    value={formatCurrency(invoicedAmount)}
                    label="Fluidity Realized"
                    subtext={`${progressPercent.toFixed(0)}% Invoiced`}
                    variant="lavender"
                />
                <MetricSummary
                    value={workStats.total}
                    label="Operational Streams"
                    subtext={`${workStats.done} complete`}
                    variant="lavender"
                />
                <MetricSummary
                    value={project.status}
                    label="Portfolio Status"
                    subtext="Current Phase"
                    variant="lavender"
                />
            </div>

            <div className="space-y-32">
                {/* Intent & Objective */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-32">
                    <FocusArea title="Initiative Foundation" variant="lavender">
                        <div className="space-y-12">
                            <div className="flex flex-col gap-2">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Ownership Context</span>
                                <h3 className="text-xl font-serif italic tracking-tight underline decoration-black/10">
                                    PM: {project.owner?.name || "System Managed"}
                                </h3>
                            </div>
                            <div className="flex flex-col gap-2">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Core Objective</span>
                                <p className="text-[13px] font-serif italic text-black/60 leading-relaxed max-w-sm">
                                    &quot;{project.objective || "Awaiting specific instantiation objective."}&quot;
                                </p>
                            </div>
                        </div>
                    </FocusArea>

                    <FocusArea title="Linked Intelligence" variant="lavender">
                        {project.sourceOpportunity ? (
                            <div className="space-y-8">
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Identity</span>
                                    <span className="text-[12px] font-serif italic text-black">{project.sourceOpportunity.name}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Business Context</span>
                                    <p className="text-[11px] font-mono text-black/40 leading-relaxed">
                                        {project.sourceOpportunity.businessContext || "No granular context provided."}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-[10px] font-mono text-black/20 uppercase italic pt-12">
                                Independent Initiative Record
                            </p>
                        )}
                    </FocusArea>
                </div>

                {/* Delivery Scope */}
                <FocusArea title="Scope Architecture" variant="lavender">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                        <div className="lg:col-span-8 space-y-12">
                            <div className="space-y-4">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Summary</span>
                                <p className="text-[14px] font-serif italic text-black/80 leading-relaxed whitespace-pre-wrap">
                                    {project.scopeSummary || "Documentation pending."}
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-12">
                                <div className="space-y-4">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest text-[#ef4444]/40">Exclusion Zone</span>
                                    <p className="text-[11px] font-mono text-black/40 leading-relaxed">
                                        {project.outOfScope || "None explicitly documented."}
                                    </p>
                                </div>
                                <div className="space-y-4">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest text-[#eab308]/40">Structural Dependencies</span>
                                    <p className="text-[11px] font-mono text-black/40 leading-relaxed">
                                        {project.dependencies || "Clean stream execution."}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="lg:col-span-4">
                            <ScopeChangeManager projectId={project.id} />
                        </div>
                    </div>
                </FocusArea>

                {/* Operations & Work */}
                <FocusArea title="Operational Tiers" variant="lavender">
                    <div className="flex justify-between items-center bg-black/[0.02] p-8 border border-black/5 hover:bg-black/[0.04] transition-colors group">
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] font-mono text-black/20">Streams</span>
                                <h3 className="text-xl font-serif italic tracking-tight">Interactive Board</h3>
                            </div>
                            <p className="text-[10px] font-mono text-black/30 uppercase tracking-widest">
                                {workStats.done} Completed // {workStats.inProgress} In Production // {workStats.todo} Planned
                            </p>
                        </div>
                        <div className="flex items-center gap-6">
                            <TemplateSelector projectId={id} />
                            <Button variant="ghost" className="h-12 w-12 rounded-full border border-black/5 p-0 hover:bg-black hover:text-white transition-all duration-700" asChild>
                                <Link href={`/dashboard/work?projectId=${id}`}>
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </FocusArea>

                {/* Risk & Environment */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-32">
                    <FocusArea title="Risk Posture" variant="lavender">
                        <RiskDependencyManager
                            projectId={project.id}
                            initialRisk={project.riskLevel}
                            initialDependency={project.clientDependency}
                            initialDependencyDue={project.clientDependencyDue}
                        />
                    </FocusArea>

                    <FocusArea title="Temporal Constraints" variant="lavender">
                        <div className="space-y-12">
                            <div className="flex gap-16">
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Inception</span>
                                    <span className="text-[12px] font-mono text-black">
                                        {project.startDate ? format(new Date(project.startDate), "dd.MM.yy") : "TBD"}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Target</span>
                                    <span className="text-[12px] font-mono text-black font-bold">
                                        {project.targetDate ? format(new Date(project.targetDate), "dd.MM.yy") : "TBD"}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Registry Schedule</span>
                                <div className="border border-black/5 divide-y divide-black/5">
                                    {project.milestones.length > 0 ? (
                                        project.milestones.slice(0, 3).map((m) => (
                                            <div key={m.id} className="p-4 flex justify-between items-center group/item hover:bg-black/[0.01] transition-colors">
                                                <span className="text-[11px] font-serif italic text-black/60 group-hover/item:text-black transition-colors">{m.title}</span>
                                                <span className="text-[10px] font-mono text-black/20">
                                                    {m.dueDate ? format(new Date(m.dueDate), "MMM dd") : "TBD"}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-8 text-center text-[10px] font-mono text-black/20 uppercase italic">
                                            No milestones instantiated
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </FocusArea>
                </div>

                {/* Billing Registry */}
                <div className="space-y-12">
                    <ShareProject projectId={id} initialToken={project.shareToken} />
                    <FocusArea title="Financial Magnitude" variant="lavender">
                        <div className="space-y-12">
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 border-b border-black/5 pb-12">
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Outstanding Magnitude</span>
                                    <span className="text-xl font-mono text-orange-600 font-bold">{formatCurrency(outstandingAmount)}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Invoiced Volume</span>
                                    <span className="text-xl font-mono text-black/80">{formatCurrency(invoicedAmount)}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Project Expenses</span>
                                    <span className="text-xl font-mono text-black/80">{formatCurrency(billingStats.totalExpenses)}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Net Profitability</span>
                                    <span className={`text-xl font-mono font-bold ${paidAmount - billingStats.totalExpenses >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {formatCurrency(paidAmount - billingStats.totalExpenses)}
                                    </span>
                                </div>
                            </div>
                            <BillingActions
                                projectId={id}
                                project={{
                                    id: project.id,
                                    name: project.name,
                                    currency: project.currency,
                                    company: project.company ?? undefined,
                                    address: project.address ?? undefined,
                                    state: project.state ?? undefined,
                                    gstin: project.gstin ?? undefined,
                                    sourceOpportunity: project.sourceOpportunity ? {
                                        id: project.sourceOpportunity.id,
                                        name: project.sourceOpportunity.name,
                                        email: project.sourceOpportunity.email ?? undefined,
                                        company: project.sourceOpportunity.company ?? undefined,
                                        address: project.sourceOpportunity.address ?? undefined,
                                        state: project.sourceOpportunity.state ?? undefined,
                                        gstin: project.sourceOpportunity.gstin ?? undefined,
                                    } : undefined
                                }}
                            />
                            <div className="pt-8 border-t border-black/5">
                                <h4 className="text-[9px] font-mono text-black/20 uppercase tracking-[0.3em] mb-8">Schedule Registry</h4>
                                <MilestoneList
                                    milestones={project.milestones.map(m => ({
                                        ...m,
                                        amount: Number(m.amount),
                                        dueDate: m.dueDate ?? undefined
                                    }))}
                                    currency={project.currency}
                                    project={{
                                        id: project.id,
                                        name: project.name,
                                        currency: project.currency,
                                        company: project.company ?? undefined,
                                        address: project.address ?? undefined,
                                        state: project.state ?? undefined,
                                        gstin: project.gstin ?? undefined,
                                        sourceOpportunity: project.sourceOpportunity ? {
                                            id: project.sourceOpportunity.id,
                                            name: project.sourceOpportunity.name,
                                            email: project.sourceOpportunity.email ?? undefined,
                                            company: project.sourceOpportunity.company ?? undefined,
                                            address: project.sourceOpportunity.address ?? undefined,
                                            state: project.sourceOpportunity.state ?? undefined,
                                            gstin: project.sourceOpportunity.gstin ?? undefined,
                                        } : undefined
                                    }}
                                />
                            </div>
                        </div>
                    </FocusArea>
                </div>

                <footer className="py-32 border-t border-black/5 text-center mt-32">
                    <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                        Initiative Lifecycle // Agency OS
                    </p>
                </footer>
            </div>
        </div>
    );
}
