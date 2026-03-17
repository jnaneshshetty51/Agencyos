import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { prisma } from "@/lib/prisma";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";

// Fetch Data
async function getProjects() {
    const projects = await prisma.project.findMany({
        include: {
            department: true,
            owner: true,
            sourceOpportunity: true,
            _count: {
                select: { workItems: true },
            },
        },
        orderBy: {
            updatedAt: "desc",
        },
    });
    return projects;
}

export default async function ProjectsPage() {
    const projects = await getProjects();

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "ACTIVE":
                return "text-black font-medium";
            case "PLANNED":
                return "text-black/50 italic";
            case "COMPLETED":
                return "text-black/30 line-through";
            case "ON_HOLD":
                return "text-black/60 font-mono";
            default:
                return "text-black/40";
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Projects" />
                <div className="mt-12">
                    <Button asChild variant="outline" className="rounded-sm border-black/10 font-serif italic hover:bg-black/5 transition-all duration-500">
                        <Link href="/dashboard/projects/new">
                            <Plus className="mr-2 h-3 w-3" /> Create Project
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="space-y-24">
                <FocusArea title="Active Initiatives" variant="lavender">
                    <div className="space-y-12">
                        {projects.length === 0 ? (
                            <p className="text-xl font-serif italic text-black/30 py-12 border-t border-black/5">
                                No active projects found. Initiate a new project above.
                            </p>
                        ) : (
                            projects.map((project, idx) => (
                                <div key={project.id} className="group relative border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                                    <Link href={`/dashboard/projects/${project.id}`} className="block space-y-3">
                                        <div className="flex justify-between items-baseline">
                                            <div className="flex items-center gap-4">
                                                <span className="text-[10px] font-mono text-black/20 group-hover:text-black/40 transition-colors">
                                                    0{idx + 1}
                                                </span>
                                                <h3 className="text-2xl font-serif italic tracking-tight text-black group-hover:text-black/70 transition-colors">
                                                    {project.name}
                                                </h3>
                                            </div>
                                            <span className={`text-[10px] font-mono uppercase tracking-[0.2em] ${getStatusStyle(project.status)}`}>
                                                {project.status}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                                            <div className="lg:col-span-8 flex flex-wrap gap-8 items-center text-[11px] uppercase tracking-wider text-black/40">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-[8px] font-mono text-black/20">Department</span>
                                                    <span>{project.department.name}</span>
                                                </div>
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-[8px] font-mono text-black/20">Ownership</span>
                                                    <span>{project.owner?.name || "System"}</span>
                                                </div>
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-[8px] font-mono text-black/20">Timeline</span>
                                                    <span>
                                                        {project.targetDate ? format(new Date(project.targetDate), "dd.MM.yy") : "Open Ended"}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="lg:col-span-4 text-right">
                                                <div className="inline-flex items-center gap-2 group-hover:gap-4 transition-all duration-700">
                                                    <span className="text-[10px] font-mono text-black/30">
                                                        {project._count.workItems} active streams
                                                    </span>
                                                    <span className="h-[1px] w-8 bg-black/10" />
                                                </div>
                                            </div>
                                        </div>
                                    </Link>

                                    {project.sourceOpportunity && (
                                        <div className="mt-4 inline-block text-[9px] font-mono text-black/20 border border-black/5 px-2 py-0.5 rounded-sm">
                                            Origin: Opportunity Source
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Portfolio Integrity Flow // Agency OS
                </p>
            </footer>
        </div>
    );
}
