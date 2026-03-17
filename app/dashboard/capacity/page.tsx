import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ExecutiveHeader } from "@/components/executive/header";
import { MetricSummary } from "@/components/executive/metric-summary";
import { TimesheetRegistry } from "@/components/capacity/timesheet-registry";
import { startOfWeek, endOfWeek } from "date-fns";

async function getCapacityData() {
    const today = new Date();
    const start = startOfWeek(today);
    const end = endOfWeek(today);

    const [projects, users, timeLogs] = await Promise.all([
        prisma.project.findMany({ where: { status: "ACTIVE" }, select: { id: true, name: true } }),
        prisma.user.findMany({ where: { active: true }, select: { id: true, name: true } }),
        prisma.timeLog.findMany({
            where: {
                date: { gte: start, lte: end }
            }
        })
    ]);

    const totalHours = timeLogs.reduce((sum, log) => sum + log.duration, 0);
    const activeResources = new Set(timeLogs.map((log) => log.userId)).size;
    const capacityEstimate = users.length * 40; // Assuming 40h/week
    const utilization = capacityEstimate > 0 ? (totalHours / capacityEstimate) * 100 : 0;

    return { projects, users, stats: { totalHours, activeResources, utilization } };
}

export default async function CapacityPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");

    const { projects, users, stats } = await getCapacityData();

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader
                    title="Capacity"
                    subtitle="Human capital allocation and temporal streams."
                />
            </div>

            {/* Capacity Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary
                    value={`${stats.totalHours.toFixed(1)}h`}
                    label="Temporal Volume"
                    subtext="Log summary (Weekly)"
                    variant="lavender"
                />
                <MetricSummary
                    value={`${stats.utilization.toFixed(0)}%`}
                    label="Utilization"
                    subtext="Available bandwidth"
                    variant="lavender"
                />
                <MetricSummary
                    value={stats.activeResources.toString()}
                    label="Contributors"
                    subtext="Active streaming"
                    variant="lavender"
                />
                <MetricSummary
                    value={projects.length.toString()}
                    label="Infrastructure"
                    subtext="Active contexts"
                    variant="lavender"
                />
            </div>

            <div className="space-y-24">
                <TimesheetRegistry projects={projects} users={users} />
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Human Capital Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}
