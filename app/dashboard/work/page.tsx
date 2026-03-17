export const dynamic = 'force-dynamic';
export const revalidate = 0;
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Calendar } from "lucide-react";
import { format, isPast, isToday } from "date-fns";
interface WorkItem {
    id: string;
    title: string;
    description: string | null;
    status: string;
    dueDate: Date | string | null;
    projectId: string | null;
    assigneeId: string | null;
    statusChangedAt: Date | string | null;
    project: { id: string; name: string } | null;
    assignee: { id: string; name: string } | null;
}

import { WorkDialog } from "@/components/work/work-dialog";
import { WorkItemActions } from "@/components/work/work-item-actions";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";

// Helper to calculate status color - updated for monochrome/minimal
function getStatusStyle(status: string) {
    switch (status) {
        case "DONE": return "text-black/30 line-through font-light";
        case "IN_PROGRESS": return "text-black font-medium";
        case "REVIEW": return "text-black italic";
        default: return "text-black/50";
    }
}

// Fetch Data
async function getData(userId: string) {
    const [workItems, projects, users] = await Promise.all([
        prisma.work.findMany({
            where: {
                assigneeId: userId,
            },
            include: {
                project: true,
                assignee: true,
            },
            orderBy: {
                dueDate: 'asc',
            },
        }),
        prisma.project.findMany({
            where: { status: "ACTIVE" },
            select: { id: true, name: true }
        }),
        prisma.user.findMany({
            where: { active: true },
            select: { id: true, name: true }
        })
    ]);

    return { workItems, projects, users };
}

export default async function WorkPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");

    const { workItems, projects, users } = await getData(session.user.id);

    // Group by Project
    type WorkGroup = {
        project: { id: string; name: string } | null;
        items: WorkItem[];
    };

    const groupedWork = workItems.reduce<Record<string, WorkGroup>>((acc, item) => {
        const projectId = item.projectId || "unassigned";
        if (!acc[projectId]) {
            acc[projectId] = {
                project: item.project,
                items: []
            };
        }
        acc[projectId].items.push(item);
        return acc;
    }, {});

    const groups = Object.values(groupedWork);

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <div className="flex justify-between items-start mb-8">
                <ExecutiveHeader title="Work" />
                <div className="mt-12">
                    <WorkDialog
                        projects={projects}
                        users={users}
                        trigger={
                            <Button variant="outline" className="rounded-sm border-black/10 font-serif italic hover:bg-black/5 transition-all duration-500">
                                <Plus className="mr-2 h-3 w-3" /> Add Task
                            </Button>
                        }
                    />
                </div>
            </div>

            {groups.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 border-t border-black/5">
                    <p className="text-xl font-serif italic text-black/30 mb-8">No active assignments found.</p>
                    <WorkDialog
                        projects={projects}
                        users={users}
                        trigger={
                            <Button variant="ghost" className="text-sm font-mono tracking-widest uppercase hover:bg-black/5">
                                [ Initiate Task ]
                            </Button>
                        }
                    />
                </div>
            ) : (
                <div className="space-y-24">
                    {groups.map((group: WorkGroup) => (
                        <FocusArea key={group.project?.id || "unassigned"} title={group.project?.name || "Independent Strategy"} variant="lavender">
                            <div className="space-y-8 pl-4 border-l border-black/[0.03]">
                                {group.items.map((work, idx) => {
                                    const isOverdue = work.dueDate && isPast(new Date(work.dueDate)) && !isToday(new Date(work.dueDate)) && work.status !== "DONE";

                                    return (
                                        <div key={work.id} className="group flex flex-col lg:flex-row lg:items-baseline gap-4 hover:pl-4 transition-all duration-700 border-l border-transparent hover:border-black/10">
                                            <div className="text-[10px] font-mono text-black/20 w-12 group-hover:text-black/50 transition-colors">
                                                {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                                            </div>

                                            <div className="flex-1 flex flex-col gap-1">
                                                <div className="flex items-baseline gap-3">
                                                    <span className={`text-lg transition-all duration-500 ${getStatusStyle(work.status)}`}>
                                                        {work.title}
                                                    </span>
                                                    {isOverdue && (
                                                        <span className="text-[9px] font-mono uppercase tracking-tighter text-black bg-black/5 px-2 py-0.5 rounded-full border border-black/10">
                                                            Past Due
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-4 text-[10px] font-mono text-black/30 tracking-tight">
                                                    {work.dueDate && (
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="h-2 w-2" />
                                                            {format(new Date(work.dueDate), "dd.MM.yy")}
                                                        </span>
                                                    )}
                                                    <span className="uppercase">{work.status.replace("_", " ")}</span>

                                                    {work.status === "IN_PROGRESS" && work.statusChangedAt && (
                                                        (() => {
                                                            const days = Math.floor((new Date().getTime() - new Date(work.statusChangedAt).getTime()) / (1000 * 3600 * 24));
                                                            return days > 3 ? (
                                                                <span className="text-black font-bold tracking-widest underline decoration-black/10 underline-offset-4 decoration-2">
                                                                    AGED: {days}D
                                                                </span>
                                                            ) : null;
                                                        })()
                                                    )}
                                                </div>
                                            </div>

                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-700 flex items-center gap-2">
                                                <WorkItemActions work={work as WorkItem} projects={projects} users={users} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </FocusArea>
                    ))}
                </div>
            )}

            <footer className="py-24 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.4em] uppercase">
                    Workstream Continuity // Agency OS
                </p>
            </footer>
        </div>
    );
}
