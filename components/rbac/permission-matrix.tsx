"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface Permission {
    id: string;
    action: string;
    description: string | null;
}

interface Role {
    id: string;
    name: string;
    permissions: Permission[];
}

interface Props {
    roleId?: string; // If provided, edit specific role
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function PermissionMatrix({ roleId, onOpenChange }: Props) {
    const { toast } = useToast();
    const [roles, setRoles] = useState<Role[]>([]);
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [selectedRole, setSelectedRole] = useState<string | null>(roleId || null);
    const [selectedPerms, setSelectedPerms] = useState<Set<string>>(new Set());

    useEffect(() => {
        Promise.all([
            fetch("/api/roles").then(r => r.json()),
            fetch("/api/permissions").then(r => r.json())
        ]).then(([rolesData, permsData]) => {
            setRoles(rolesData);
            setPermissions(permsData);
            setLoading(false);
        });
    }, []);

    // When role selected, load its permissions
    useEffect(() => {
        if (selectedRole && roles.length) {
            const role = roles.find(r => r.id === selectedRole);
            if (role) {
                setSelectedPerms(new Set(role.permissions.map(p => p.id)));
            }
        }
    }, [selectedRole, roles]);

    const handleSave = async () => {
        if (!selectedRole) return;
        setSaving(true);
        try {
            const res = await fetch("/api/roles", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    roleId: selectedRole,
                    permissionIds: Array.from(selectedPerms)
                })
            });

            if (res.ok) {
                toast({ title: "Permissions Updated", description: "Role permissions have been saved." });
                if (onOpenChange) onOpenChange(false);
                // Refresh roles to update local state logic if needed
                const updatedRole = await res.json();
                setRoles(prev => prev.map(p => p.id === updatedRole.id ? updatedRole : p));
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
        const next = new Set(selectedPerms);
        if (checked) next.add(permId);
        else next.delete(permId);
        setSelectedPerms(next);
    };

    if (loading) return <div className="p-4"><Loader2 className="animate-spin" /></div>;

    // Group permissions by module (prefix)
    const groups: Record<string, Permission[]> = {};
    permissions.forEach(p => {
        const moduleName = p.action.split('.')[0] || "General";
        if (!groups[moduleName]) groups[moduleName] = [];
        groups[moduleName].push(p);
    });

    return (
        <div className="space-y-6">
            {!roleId && (
                <div className="flex gap-2 mb-4">
                    {roles.map(r => (
                        <Button
                            key={r.id}
                            variant={selectedRole === r.id ? "default" : "outline"}
                            onClick={() => setSelectedRole(r.id)}
                        >
                            {r.name}
                        </Button>
                    ))}
                </div>
            )}

            {selectedRole && (
                <div className="border rounded-md p-4 max-h-[60vh] overflow-y-auto space-y-6">
                    {Object.entries(groups).map(([module, perms]) => (
                        <div key={module}>
                            <h3 className="font-semibold capitalize mb-2 border-b pb-1">{module}</h3>
                            <div className="grid grid-cols-2 gap-2">
                                {perms.map(p => (
                                    <div key={p.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={p.id}
                                            checked={selectedPerms.has(p.id)}
                                            onCheckedChange={(c) => togglePerm(p.id, c as boolean)}
                                        />
                                        <label htmlFor={p.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                            {p.action}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex justify-end pt-4">
                <Button onClick={handleSave} disabled={saving || !selectedRole}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Permissions
                </Button>
            </div>
        </div>
    );
}
