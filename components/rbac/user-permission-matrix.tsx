"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Permission {
    id: string;
    action: string;
    description: string | null;
}

interface Role {
    id: string;
    name: string;
    permissions?: Permission[];
}

interface UserPermissionMatrixProps {
    userId: string;
    onSave?: () => void;
}

export function UserPermissionMatrix({ userId, onSave }: UserPermissionMatrixProps) {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [allPermissions, setAllPermissions] = useState<Permission[]>([]);

    // Permission Sets
    const [inheritedIds, setInheritedIds] = useState<Set<string>>(new Set());
    const [explicitIds, setExplicitIds] = useState<Set<string>>(new Set());

    // User Info for context
    const [roleName, setRoleName] = useState("");


    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [permsRes, userRes] = await Promise.all([
                fetch("/api/permissions"),
                fetch(`/api/users/${userId}`)
            ]);

            if (permsRes.ok && userRes.ok) {
                const perms = await permsRes.json();
                const user = await userRes.json();

                setAllPermissions(perms);
                setRoleName(user.role?.name || "Unknown");

                if (user.role?.id) {
                    const rolesRes = await fetch("/api/roles");
                    const roles: Role[] = await rolesRes.json();
                    const userRole = roles.find((r: Role) => r.id === user.role.id);

                    if (userRole && userRole.permissions) {
                        setInheritedIds(new Set(userRole.permissions.map((p: Permission) => p.id)));
                    }
                }

                // Process Explicit (User) Permissions
                if (user.permissions) {
                    setExplicitIds(new Set(user.permissions.map((p: Permission) => p.id)));
                }
            }
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Error", description: "Failed to load permissions" });
        } finally {
            setLoading(false);
        }
    }, [userId, toast]);

    useEffect(() => {
        loadData();
    }, [userId, loadData]);


    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch(`/api/users/${userId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    permissions: Array.from(explicitIds)
                })
            });

            if (res.ok) {
                toast({ title: "Internal Permissions Updated", description: "User permission overrides saved." });
                if (onSave) onSave();
            } else {
                throw new Error("Failed");
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to save permissions" });
        } finally {
            setSaving(false);
        }
    };

    const togglePerm = (permId: string, checked: boolean) => {
        const next = new Set(explicitIds);
        if (checked) next.add(permId);
        else next.delete(permId);
        setExplicitIds(next);
    };

    if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;

    // Grouping
    const groups: Record<string, Permission[]> = {};
    allPermissions.forEach(p => {
        const moduleName = p.action.split('.')[0] || "General";
        if (!groups[moduleName]) groups[moduleName] = [];
        groups[moduleName].push(p);
    });

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="bg-muted/30 p-4 rounded-lg flex items-start gap-3 border">
                <ShieldAlert className="h-5 w-5 text-amber-500 mt-0.5" />
                <div className="space-y-1">
                    <h4 className="text-sm font-medium">Permission Diff View</h4>
                    <p className="text-xs text-muted-foreground">
                        Permissions checked in <span className="font-semibold text-foreground">Gray</span> are inherited from the
                        <Badge variant="outline" className="mx-1 h-5 text-[10px]">{roleName}</Badge>
                        role and cannot be removed here.
                        Permissions checked in <span className="font-semibold text-primary">Black</span> are specific overrides for this user.
                    </p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-6">
                {Object.entries(groups).map(([module, perms]) => (
                    <div key={module}>
                        <h3 className="font-semibold capitalize mb-3 text-sm border-b pb-2 sticky top-0 bg-background z-10">{module} Module</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {perms.map(p => {
                                const isInherited = inheritedIds.has(p.id);
                                const isExplicit = explicitIds.has(p.id);
                                const isChecked = isInherited || isExplicit;

                                return (
                                    <div key={p.id} className={`flex items-start space-x-3 p-2 rounded-md transition-colors ${isChecked ? 'bg-muted/20' : ''}`}>
                                        <Checkbox
                                            id={p.id}
                                            checked={isChecked}
                                            disabled={isInherited}
                                            onCheckedChange={(c) => togglePerm(p.id, c as boolean)}
                                            className={isInherited ? "opacity-50 data-[state=checked]:bg-muted-foreground data-[state=checked]:border-muted-foreground" : ""}
                                        />
                                        <div className="grid gap-1.5 leading-none">
                                            <label
                                                htmlFor={p.id}
                                                className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${isInherited ? "text-muted-foreground" : ""}`}
                                            >
                                                {p.action}
                                                {isExplicit && <span className="ml-2 text-[10px] text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded">OVERRIDE</span>}
                                            </label>
                                            <p className="text-[11px] text-muted-foreground">
                                                {p.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end pt-4 border-t">
                <Button onClick={handleSave} disabled={saving}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </div>
        </div>
    );
}
