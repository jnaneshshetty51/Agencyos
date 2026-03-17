import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { redirect } from "next/navigation";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

async function getNotificationsData(userId: string, role: string) {
    const isAdmin = role === "ADMIN" || role === "MANAGER";

    const myWork = await prisma.work.findMany({
        where: {
            assigneeId: userId,
            status: { not: "DONE" },
        },
        orderBy: { dueDate: "asc" },
        take: 5,
        include: { project: { select: { name: true } } }
    });

    let overdueInvoices: { id: string, invoiceNumber: string | null, totalAmount: number | { toNumber: () => number }, dueDate: Date, project: { name: string } | null }[] = [];
    let missingUpdates: { id: string, name: string, email: string }[] = [];
    let criticalIssues: { id: string, title: string, project: { name: string } | null, reporter: { name: string } }[] = [];

    if (isAdmin) {
        overdueInvoices = await prisma.invoice.findMany({
            where: {
                status: { notIn: ["PAID", "CANCELLED", "DRAFT"] },
                dueDate: { lt: new Date() },
            },
            select: {
                id: true,
                invoiceNumber: true,
                totalAmount: true,
                dueDate: true,
                project: { select: { name: true } }
            },
            take: 5,
        });

        const yesterday = subDays(new Date(), 1);
        const usersWithUpdates = await prisma.dailyUpdate.findMany({
            where: {
                date: {
                    gte: startOfDay(yesterday),
                    lte: endOfDay(yesterday),
                }
            },
            select: { userId: true }
        });

        const submittedUserIds = usersWithUpdates.map(u => u.userId);

        missingUpdates = await prisma.user.findMany({
            where: {
                active: true,
                id: { notIn: submittedUserIds },
                role: { name: { not: "CLIENT" } }
            },
            select: { id: true, name: true, email: true },
            take: 10
        });

        criticalIssues = await prisma.issue.findMany({
            where: {
                severity: "HIGH",
                status: "OPEN",
            },
            select: {
                id: true,
                title: true,
                project: { select: { name: true } },
                reporter: { select: { name: true } }
            },
            take: 5
        });
    }

    return { myWork, overdueInvoices, missingUpdates, criticalIssues, isAdmin };
}

export default async function NotificationsPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");

    const { myWork, overdueInvoices, missingUpdates, criticalIssues, isAdmin } = await getNotificationsData(session.user.id, session.user.role);

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Alert Registry" subtitle="Actionable items and systemic friction alerts." />
            </div>

            {/* Overview Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={criticalIssues.length.toString()} label="Critical Blockers" subtext="Reguired immediate resolution" />
                <MetricSummary value={overdueInvoices.length.toString()} label="Overdue Liquidity" subtext="Invoices past maturity" />
                <MetricSummary value={myWork.length.toString()} label="Assigned Tasks" subtext="Personal active registry" />
            </div>

            <div className="space-y-32">
                {isAdmin && (
                    <>
                        {/* Critical Impediments */}
                        <FocusArea title="Critical Impediments (Admin Only)">
                            <div className="space-y-8">
                                {criticalIssues.length > 0 ? (
                                    criticalIssues.map(issue => (
                                        <div key={issue.id} className="group flex justify-between items-center border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                                            <div>
                                                <h4 className="text-xl font-serif italic text-black">{issue.title}</h4>
                                                <p className="text-[10px] font-mono text-black/40 uppercase tracking-widest mt-1">
                                                    Context: {issue.project?.name || "General"} — Reported by {issue.reporter.name}
                                                </p>
                                            </div>
                                            <Button variant="ghost" className="p-0 h-auto hover:bg-transparent group-hover:translate-x-2 transition-transform" asChild>
                                                <Link href="/dashboard/issues">
                                                    <ArrowRight className="h-4 w-4 text-black/20" />
                                                </Link>
                                            </Button>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm font-serif italic text-black/20">System operational. No critical impediments found.</p>
                                )}
                            </div>
                        </FocusArea>

                        {/* Financial Maturity Alerts */}
                        <FocusArea title="Financial Maturity Alerts">
                            <div className="space-y-8">
                                {overdueInvoices.length > 0 ? (
                                    overdueInvoices.map(inv => (
                                        <div key={inv.id} className="group flex justify-between items-center border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                                            <div>
                                                <h4 className="text-xl font-serif italic text-black">{inv.invoiceNumber || "Record Draft"}</h4>
                                                <p className="text-[10px] font-mono text-black/40 uppercase tracking-widest mt-1">
                                                    Project: {inv.project?.name} — Matured: {format(new Date(inv.dueDate), 'MMM d, yyyy')}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm font-mono font-bold">
                                                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(inv.totalAmount))}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm font-serif italic text-black/20">Liquidity flow within expected horizons.</p>
                                )}
                            </div>
                        </FocusArea>

                        {/* Intelligence Continuity */}
                        <FocusArea title="Intelligence Continuity (Missing Updates)">
                            <div className="flex flex-wrap gap-4">
                                {missingUpdates.length > 0 ? (
                                    missingUpdates.map(user => (
                                        <span key={user.id} className="text-[9px] font-mono uppercase tracking-[0.2em] px-3 py-1 border border-black/5 bg-black/[0.02]">
                                            {user.name}
                                        </span>
                                    ))
                                ) : (
                                    <p className="text-sm font-serif italic text-black/20 text-center w-full">All personnel updates submitted for the previous cycle.</p>
                                )}
                            </div>
                        </FocusArea>
                    </>
                )}

                {/* Personal Registry */}
                <FocusArea title="Personal Work Registry">
                    <div className="space-y-12">
                        {myWork.length > 0 ? (
                            myWork.map(work => (
                                <div key={work.id} className="group flex justify-between items-center border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                                    <div>
                                        <h4 className="text-xl font-serif italic text-black">{work.title}</h4>
                                        <div className="flex gap-4 mt-2">
                                            <span className="text-[8px] font-mono uppercase tracking-widest text-black/40">{work.status.replace("_", " ")}</span>
                                            <span className="text-[8px] font-mono uppercase tracking-widest text-black/20">—</span>
                                            <span className="text-[8px] font-mono uppercase tracking-widest text-black/40">{work.project?.name || "General"}</span>
                                        </div>
                                    </div>
                                    {work.dueDate && (
                                        <span className="text-[10px] font-mono text-black/40 uppercase tracking-[0.2em]">
                                            Due {format(new Date(work.dueDate), "MMM d")}
                                        </span>
                                    )}
                                </div>
                            ))
                        ) : (
                            <p className="text-sm font-serif italic text-black/20">Personal registry clear. No assigned items found.</p>
                        )}
                        <Button variant="ghost" className="w-full border border-black/5 rounded-none font-serif italic text-black/40 hover:text-black hover:bg-black/5 transition-all mt-8" asChild>
                            <Link href="/dashboard/work">Navigate to Operational Registry</Link>
                        </Button>
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Alert Continuity Registry // Agency OS
                </p>
            </footer>
        </div>
    );
}
