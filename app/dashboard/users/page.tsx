"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Shield, MoreHorizontal } from "lucide-react";
import { PermissionMatrix } from "@/components/rbac/permission-matrix";
import { UserPermissionMatrix } from "@/components/rbac/user-permission-matrix";
import { formatDistanceToNow } from "date-fns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

interface User {
    id: string;
    name: string;
    email: string;
    active: boolean;
    employeeId: string | null;
    lastActiveAt: string | null;
    internalNotes?: string | null;
    role?: { id: string; name: string };
    department?: { id: string; name: string };
}

interface Role {
    id: string;
    name: string;
}

interface Department {
    id: string;
    name: string;
}

export default function UsersPage() {
    const { toast } = useToast();
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    // Create User Form State
    const [newUser, setNewUser] = useState({ name: "", email: "", password: "", roleId: "", departmentId: "" });
    const [creating, setCreating] = useState(false);

    // Edit User State
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [internalNotes, setInternalNotes] = useState("");
    const [savingNotes, setSavingNotes] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [usersRes, rolesRes, deptsRes] = await Promise.all([
                fetch("/api/users"),
                fetch("/api/roles"),
                fetch("/api/departments")
            ]);

            if (usersRes.ok && rolesRes.ok) {
                setUsers(await usersRes.json());
                setRoles(await rolesRes.json());
            }
            if (deptsRes.ok) {
                setDepartments(await deptsRes.json());
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to load management data" });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        try {
            const res = await fetch("/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newUser)
            });

            if (res.ok) {
                toast({ title: "Success", description: "User created successfully" });
                setIsCreateOpen(false);
                setNewUser({ name: "", email: "", password: "", roleId: "", departmentId: "" });
                fetchData();
            } else {
                const err = await res.json();
                throw new Error(err.error || "Failed");
            }
        } catch (e) {
            const message = e instanceof Error ? e.message : "An unknown error occurred";
            toast({ variant: "destructive", title: "Error", description: message });
        } finally {
            setCreating(false);
        }
    };

    const openEditDialog = (user: User) => {
        setEditingUser(user);
        setInternalNotes(user.internalNotes || "");
        setIsEditOpen(true);
    };

    const handleSaveNotes = async () => {
        if (!editingUser) return;
        setSavingNotes(true);
        try {
            const res = await fetch(`/api/users/${editingUser.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ internalNotes })
            });

            if (res.ok) {
                toast({ title: "Saved", description: "Internal notes updated." });
                setUsers(users.map(u => u.id === editingUser.id ? { ...u, internalNotes } : u));
            } else {
                throw new Error("Failed to save");
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Could not save notes" });
        } finally {
            setSavingNotes(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                    Synchronizing Personnel Registry...
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Personnel & Roles" subtitle="Identity management and systemic access control." />

                <div className="mt-12 flex gap-4">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="rounded-sm border-black/10 font-serif italic hover:bg-black/5 transition-all duration-500">
                                <Shield className="mr-2 h-3 w-3" /> Global Matrix
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl h-[80vh] flex flex-col rounded-none border-black/10">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-serif italic">Role & Permissions Matrix</DialogTitle>
                                <DialogDescription className="text-xs uppercase font-mono tracking-widest text-black/40">Systemic Access Hierarchy</DialogDescription>
                            </DialogHeader>
                            <div className="flex-1 overflow-hidden mt-8">
                                <PermissionMatrix />
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="rounded-sm bg-black text-white hover:bg-black/90 font-serif italic px-8 transition-all duration-500">
                                <Plus className="mr-2 h-3 w-3" /> Add Personnel
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-xl rounded-none border-black/10 p-12">
                            <DialogHeader className="mb-8">
                                <DialogTitle className="text-2xl font-serif italic">Create Identity</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleCreateUser} className="space-y-12">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Canonical Name</Label>
                                    <Input
                                        value={newUser.name}
                                        onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-serif italic py-0 h-8"
                                        placeholder="Full Name"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Identity Credential (Email)</Label>
                                    <Input
                                        value={newUser.email}
                                        onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                        placeholder="email@company.com"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-12">
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] uppercase font-mono text-black/40">Functional Role</Label>
                                        <select
                                            value={newUser.roleId}
                                            onChange={e => setNewUser({ ...newUser, roleId: e.target.value })}
                                            className="w-full bg-transparent border-0 border-b border-black/10 focus:outline-none h-8 text-[11px] font-mono uppercase tracking-widest"
                                        >
                                            <option value="">Select Role</option>
                                            {roles.map(r => (
                                                <option key={r.id} value={r.id}>{r.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] uppercase font-mono text-black/40">Departmental Context</Label>
                                        <select
                                            value={newUser.departmentId}
                                            onChange={e => setNewUser({ ...newUser, departmentId: e.target.value })}
                                            className="w-full bg-transparent border-0 border-b border-black/10 focus:outline-none h-8 text-[11px] font-mono uppercase tracking-widest"
                                        >
                                            <option value="none">None</option>
                                            {departments.map(d => (
                                                <option key={d.id} value={d.id}>{d.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-mono text-black/40">Authorization Secret (Password)</Label>
                                    <Input
                                        type="password"
                                        value={newUser.password}
                                        onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                        className="rounded-none border-0 border-b border-black/10 focus-visible:ring-0 focus-visible:border-black/30 transition-all font-mono py-0 h-8 text-xs"
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full rounded-sm bg-black text-white hover:bg-black/90 font-serif italic h-12 transition-all duration-500" disabled={creating}>
                                    {creating ? "Instantiating..." : "Create Identity Record"}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={users.length.toString()} label="Personnel Count" subtext="Total registered identities" />
                <MetricSummary value={roles.length.toString()} label="Access Tiers" subtext="Functional role registry" />
                <MetricSummary value={users.filter(u => u.active).length.toString()} label="Active Status" subtext="Systemically authorized" />
            </div>

            {/* User Registry */}
            <FocusArea title="Systemic Personnel Registry">
                <div className="space-y-16">
                    {users.map((user) => (
                        <div key={user.id} className="group relative border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-baseline gap-6">
                                    <span className="text-[10px] font-mono text-black/20 group-hover:text-black/40 transition-colors uppercase tracking-tighter">
                                        {user.employeeId || "NO-ID"}
                                    </span>
                                    <div>
                                        <h3 className="text-2xl font-serif italic tracking-tight text-black group-hover:text-black/70 transition-colors">
                                            {user.name}
                                        </h3>
                                        <div className="mt-1 flex gap-4 text-[9px] font-mono text-black/30 uppercase tracking-widest">
                                            <span>{user.email}</span>
                                            {user.lastActiveAt && (
                                                <>
                                                    <span>—</span>
                                                    <span>Active {formatDistanceToNow(new Date(user.lastActiveAt), { addSuffix: true })}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-8">
                                    <div className="text-right">
                                        <div className="text-[10px] font-mono uppercase tracking-widest text-black/40">
                                            {user.role?.name || "Tier Undefined"}
                                        </div>
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-4 w-4 text-black/10 hover:text-black">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="rounded-none border-black/10" align="end">
                                            <DropdownMenuItem onClick={() => openEditDialog(user)} className="text-[10px] font-mono uppercase">Manage Identity</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>

                            <div className="flex gap-4 items-center">
                                <div className={`h-1.5 w-1.5 rounded-full ${user.active ? "bg-black" : "bg-black/10"}`} />
                                <span className="text-[8px] font-mono uppercase tracking-[0.3em] text-black/40">
                                    {user.active ? "Systemically Authorized" : "Access Revoked"}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </FocusArea>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="max-w-3xl h-[85vh] flex flex-col rounded-none border-black/10 p-12">
                    <DialogHeader className="mb-12">
                        <DialogTitle className="text-3xl font-serif italic tracking-tight">Manage: {editingUser?.name}</DialogTitle>
                    </DialogHeader>

                    {editingUser && (
                        <Tabs defaultValue="notes" className="flex-1 overflow-hidden flex flex-col">
                            <TabsList className="bg-transparent border-b border-black/5 rounded-none p-0 h-auto gap-12 mb-12">
                                <TabsTrigger value="notes" className="rounded-none border-0 border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent text-[10px] font-mono uppercase tracking-[0.2em] px-0 py-3 text-black/20 hover:text-black transition-all">Internal Notes</TabsTrigger>
                                <TabsTrigger value="permissions" className="rounded-none border-0 border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent text-[10px] font-mono uppercase tracking-[0.2em] px-0 py-3 text-black/20 hover:text-black transition-all">Permission Matrix</TabsTrigger>
                            </TabsList>

                            <TabsContent value="notes" className="flex-1 focus-visible:ring-0">
                                <div className="space-y-8 h-full flex flex-col">
                                    <div className="space-y-4">
                                        <Label className="text-[10px] uppercase font-mono text-black/40 tracking-widest">Administrative Transcript</Label>
                                        <p className="text-[11px] font-light text-black/40 italic leading-relaxed">
                                            Private annotations regarding performance, status, and systemic conduct. Observable solely by administrative tiers.
                                        </p>
                                    </div>
                                    <Textarea
                                        value={internalNotes}
                                        onChange={(e) => setInternalNotes(e.target.value)}
                                        className="flex-1 rounded-none border-0 border-l border-black/5 bg-black/[0.01] p-6 focus-visible:ring-0 focus-visible:border-black/20 transition-all font-light text-sm italic min-h-[300px] resize-none"
                                        placeholder="Enter transcript here..."
                                    />
                                    <div className="flex justify-end">
                                        <Button
                                            onClick={handleSaveNotes}
                                            disabled={savingNotes}
                                            className="rounded-sm bg-black text-white hover:bg-black/90 font-serif italic px-12 h-12 transition-all duration-500"
                                        >
                                            {savingNotes ? "Committing..." : "Save Transcript"}
                                        </Button>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="permissions" className="flex-1 overflow-hidden focus-visible:ring-0">
                                <div className="h-full mt-4 border-t border-black/5 pt-8">
                                    <UserPermissionMatrix
                                        userId={editingUser.id}
                                        onSave={() => {
                                            setIsEditOpen(false);
                                            fetchData();
                                        }}
                                    />
                                </div>
                            </TabsContent>
                        </Tabs>
                    )}
                </DialogContent>
            </Dialog>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Identity Hierarchy // Agency OS
                </p>
            </footer>
        </div>
    );
}
