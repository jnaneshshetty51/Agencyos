"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

type Department = {
    id: string;
    name: string;
    _count: {
        users: number;
        projects: number;
    };
};

type Project = {
    id: string;
    name: string;
    status: "ACTIVE" | "CLOSED";
    departmentId: string;
    department: {
        id: string;
        name: string;
    };
    _count: {
        workItems: number;
        issues: number;
    };
};

export default function StructurePage() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    // Department dialog
    const [deptDialogOpen, setDeptDialogOpen] = useState(false);
    const [editingDept, setEditingDept] = useState<Department | null>(null);
    const [deptName, setDeptName] = useState("");

    // Project dialog
    const [projDialogOpen, setProjDialogOpen] = useState(false);
    const [editingProj, setEditingProj] = useState<Project | null>(null);
    const [projFormData, setProjFormData] = useState({
        name: "",
        departmentId: "",
        status: "ACTIVE" as "ACTIVE" | "CLOSED",
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [deptsRes, projsRes] = await Promise.all([
                fetch("/api/departments"),
                fetch("/api/projects"),
            ]);

            if (deptsRes.ok) {
                const deptsData = await deptsRes.json();
                setDepartments(deptsData);
            }

            if (projsRes.ok) {
                const projsData = await projsRes.json();
                setProjects(projsData);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    // Department handlers
    const handleOpenDeptDialog = (dept?: Department) => {
        if (dept) {
            setEditingDept(dept);
            setDeptName(dept.name);
        } else {
            setEditingDept(null);
            setDeptName("");
        }
        setDeptDialogOpen(true);
    };

    const handleSaveDept = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (editingDept) {
                const response = await fetch(`/api/departments/${editingDept.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: deptName }),
                });

                if (response.ok) {
                    await fetchData();
                    setDeptDialogOpen(false);
                }
            } else {
                const response = await fetch("/api/departments", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: deptName }),
                });

                if (response.ok) {
                    await fetchData();
                    setDeptDialogOpen(false);
                }
            }
        } catch (error) {
            console.error("Error saving department:", error);
        }
    };

    const handleDeleteDept = async (id: string) => {
        if (!confirm("Are you sure you want to delete this department?")) return;

        try {
            const response = await fetch(`/api/departments/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                await fetchData();
            } else {
                const error = await response.json();
                alert(error.error || "Failed to delete department");
            }
        } catch (error) {
            console.error("Error deleting department:", error);
        }
    };

    // Project handlers
    const handleOpenProjDialog = (proj?: Project) => {
        if (proj) {
            setEditingProj(proj);
            setProjFormData({
                name: proj.name,
                departmentId: proj.departmentId,
                status: proj.status,
            });
        } else {
            setEditingProj(null);
            setProjFormData({
                name: "",
                departmentId: departments[0]?.id || "",
                status: "ACTIVE",
            });
        }
        setProjDialogOpen(true);
    };

    const handleSaveProj = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (editingProj) {
                const response = await fetch(`/api/projects/${editingProj.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(projFormData),
                });

                if (response.ok) {
                    await fetchData();
                    setProjDialogOpen(false);
                }
            } else {
                const response = await fetch("/api/projects", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(projFormData),
                });

                if (response.ok) {
                    await fetchData();
                    setProjDialogOpen(false);
                }
            }
        } catch (error) {
            console.error("Error saving project:", error);
        }
    };

    const handleDeleteProj = async (id: string) => {
        if (!confirm("Are you sure you want to delete this project?")) return;

        try {
            const response = await fetch(`/api/projects/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                await fetchData();
            }
        } catch (error) {
            console.error("Error deleting project:", error);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-12">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] animate-pulse text-black/20">Synthesizing Taxonomy...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Organizational Taxonomy" subtitle="Define the hierarchical structure of departments and projects." />
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={departments.length.toString()} label="Departments" subtext="Operational units" />
                <MetricSummary value={projects.length.toString()} label="Active Projects" subtext="In-flight initiatives" />
                <MetricSummary value={projects.filter(p => p.status === "ACTIVE").length.toString()} label="Utilization" subtext="Active state registry" />
            </div>

            <div className="space-y-48">
                {/* Departments Section */}
                <FocusArea title="Department Registry">
                    <div className="mb-12">
                        <Button onClick={() => handleOpenDeptDialog()} variant="outline" className="text-[10px] font-mono uppercase tracking-widest border-black/10 hover:bg-black hover:text-white transition-all h-8">
                            <Plus className="mr-2 h-3 w-3" />
                            Initialize Department
                        </Button>
                    </div>

                    <div className="space-y-12">
                        {departments.map((dept) => (
                            <div key={dept.id} className="group flex justify-between items-center border-l border-black/0 hover:border-black/5 hover:pl-8 transition-all duration-700">
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-serif italic text-black group-hover:text-black transition-colors">{dept.name}</h3>
                                    <div className="flex items-center gap-6 text-[9px] font-mono text-black/30 uppercase tracking-widest">
                                        <span>{dept._count.users} Users Attached</span>
                                        <span>{dept._count.projects} Projects Mapped</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500">
                                    <Button variant="ghost" size="icon" onClick={() => handleOpenDeptDialog(dept)} className="h-8 w-8 text-black/20 hover:text-black">
                                        <Pencil className="h-3 w-3" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDeleteDept(dept.id)} className="h-8 w-8 text-black/10 hover:text-black">
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {departments.length === 0 && (
                        <p className="text-sm font-serif italic text-black/20 py-12 border-t border-black/5">No taxonomic units detected.</p>
                    )}
                </FocusArea>

                {/* Projects Section */}
                <FocusArea title="Project Matrix">
                    <div className="mb-12">
                        <Button
                            onClick={() => handleOpenProjDialog()}
                            variant="outline"
                            className="text-[10px] font-mono uppercase tracking-widest border-black/10 hover:bg-black hover:text-white transition-all h-8"
                            disabled={departments.length === 0}
                        >
                            <Plus className="mr-2 h-3 w-3" />
                            Initialize Project
                        </Button>
                    </div>

                    <div className="space-y-12">
                        {projects.map((proj) => (
                            <div key={proj.id} className="group flex justify-between items-center border-l border-black/0 hover:border-black/5 hover:pl-8 transition-all duration-700">
                                <div className="space-y-1">
                                    <div className="flex items-baseline gap-4">
                                        <h3 className="text-2xl font-serif italic text-black group-hover:text-black transition-colors">{proj.name}</h3>
                                        <span className={`text-[8px] font-mono uppercase tracking-[0.2em] px-1.5 py-0.5 border ${proj.status === "ACTIVE" ? "border-black text-black" : "border-black/10 text-black/20 italic"}`}>
                                            {proj.status}
                                        </span>
                                    </div>
                                    <p className="text-[9px] font-mono text-black/30 uppercase tracking-widest">
                                        Mapped to {proj.department.name}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500">
                                    <Button variant="ghost" size="icon" onClick={() => handleOpenProjDialog(proj)} className="h-8 w-8 text-black/20 hover:text-black">
                                        <Pencil className="h-3 w-3" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDeleteProj(proj.id)} className="h-8 w-8 text-black/10 hover:text-black">
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {projects.length === 0 && (
                        <p className="text-sm font-serif italic text-black/20 py-12 border-t border-black/5">
                            {departments.length === 0
                                ? "Initialize a department to enable project mapping."
                                : "Matrix empty. No projects initialized."}
                        </p>
                    )}
                </FocusArea>
            </div>

            {/* Dialogs */}
            <Dialog open={deptDialogOpen} onOpenChange={setDeptDialogOpen}>
                <DialogContent className="sm:max-w-[425px] bg-white border-black/10 rounded-none shadow-none">
                    <DialogHeader>
                        <DialogTitle className="font-serif italic text-2xl">
                            {editingDept ? "Adjust Department" : "Initialize Department"}
                        </DialogTitle>
                        <DialogDescription className="text-[10px] font-mono uppercase tracking-[0.1em] text-black/40">
                            Set parameters for the organizational unit.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveDept} className="space-y-8 py-6">
                        <div className="space-y-2">
                            <Label htmlFor="dept-name" className="text-[9px] font-mono uppercase tracking-widest text-black/40 px-1">Unit Identity</Label>
                            <Input
                                id="dept-name"
                                value={deptName}
                                onChange={(e) => setDeptName(e.target.value)}
                                placeholder="e.g., Tactical Design"
                                required
                                className="rounded-none border-black/5 focus:border-black transition-all bg-black/[0.01] font-serif italic"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="w-full rounded-none bg-black text-white hover:bg-black/90 font-mono text-[10px] uppercase tracking-[0.2em] h-10 transition-all">
                                {editingDept ? "Commit Adjustment" : "Finalize Initialization"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={projDialogOpen} onOpenChange={setProjDialogOpen}>
                <DialogContent className="sm:max-w-[425px] bg-white border-black/10 rounded-none shadow-none">
                    <DialogHeader>
                        <DialogTitle className="font-serif italic text-2xl">
                            {editingProj ? "Adjust Project" : "Initialize Project"}
                        </DialogTitle>
                        <DialogDescription className="text-[10px] font-mono uppercase tracking-[0.1em] text-black/40">
                            Set systemic parameters for the initiative.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveProj} className="space-y-8 py-6">
                        <div className="space-y-2">
                            <Label htmlFor="proj-name" className="text-[9px] font-mono uppercase tracking-widest text-black/40 px-1">Initiative Identity</Label>
                            <Input
                                id="proj-name"
                                value={projFormData.name}
                                onChange={(e) =>
                                    setProjFormData({
                                        ...projFormData,
                                        name: e.target.value,
                                    })
                                }
                                required
                                className="rounded-none border-black/5 focus:border-black transition-all bg-black/[0.01] font-serif italic"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[9px] font-mono uppercase tracking-widest text-black/40 px-1">Taxonomic Mapping</Label>
                            <div className="grid grid-cols-1 gap-1">
                                {departments.map((dept) => (
                                    <button
                                        key={dept.id}
                                        type="button"
                                        onClick={() => setProjFormData({ ...projFormData, departmentId: dept.id })}
                                        className={`text-left px-4 py-2 border text-[10px] font-mono uppercase tracking-widest transition-all ${projFormData.departmentId === dept.id
                                            ? "bg-black text-white border-black"
                                            : "bg-transparent border-black/5 text-black/30 hover:border-black/20"
                                            }`}
                                    >
                                        {dept.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[9px] font-mono uppercase tracking-widest text-black/40 px-1">Operational Status</Label>
                            <div className="flex gap-2">
                                {["ACTIVE", "CLOSED"].map((status) => (
                                    <button
                                        key={status}
                                        type="button"
                                        onClick={() => setProjFormData({ ...projFormData, status: status as "ACTIVE" | "CLOSED" })}
                                        className={`flex-1 px-4 py-2 border text-[10px] font-mono uppercase tracking-widest transition-all ${projFormData.status === status
                                            ? "bg-black text-white border-black"
                                            : "bg-transparent border-black/5 text-black/30 hover:border-black/20"
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="w-full rounded-none bg-black text-white hover:bg-black/90 font-mono text-[10px] uppercase tracking-[0.2em] h-10 transition-all">
                                {editingProj ? "Commit Adjustment" : "Finalize Initialization"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Taxonomic Registry // Agency OS // {new Date().getFullYear()}
                </p>
            </footer>
        </div>
    );
}
