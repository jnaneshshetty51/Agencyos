"use client";

import { useState } from "react";
import { Share2, Copy, Trash2, ExternalLink, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { FocusArea } from "@/components/executive/focus-area";

interface ShareProjectProps {
    projectId: string;
    initialToken: string | null;
}

export function ShareProject({ projectId, initialToken }: ShareProjectProps) {
    const { toast } = useToast();
    const [token, setToken] = useState<string | null>(initialToken);
    const [loading, setLoading] = useState(false);

    const generateLink = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/projects/${projectId}/share`, { method: "POST" });
            if (res.ok) {
                const data = await res.json();
                setToken(data.shareToken);
                toast({ title: "Portal Activated", description: "Secure snapshot link generated." });
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to activate portal." });
        } finally {
            setLoading(false);
        }
    };

    const revokeLink = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/projects/${projectId}/share`, { method: "DELETE" });
            if (res.ok) {
                setToken(null);
                toast({ title: "Portal Deactivated", description: "Public access has been revoked." });
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to revoke access." });
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        if (!token) return;
        const url = `${window.location.origin}/portal/${token}`;
        navigator.clipboard.writeText(url);
        toast({ title: "Copied", description: "Transparency link copied to clipboard." });
    };

    if (!token) {
        return (
            <FocusArea title="Client Transparency" variant="lavender">
                <div className="flex flex-col items-center py-8 space-y-4">
                    <p className="text-[10px] font-mono text-black/30 uppercase tracking-widest text-center">
                        External Snapshot Portals are currently dormant.
                    </p>
                    <Button
                        variant="outline"
                        className="rounded-none border-black/10 font-mono text-[10px] uppercase tracking-widest hover:bg-black hover:text-white transition-all duration-500"
                        onClick={generateLink}
                        disabled={loading}
                    >
                        <Share2 className="mr-2 h-3 w-3" /> Activate Portal
                    </Button>
                </div>
            </FocusArea>
        );
    }

    return (
        <FocusArea title="Client Transparency" variant="lavender">
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="h-3 w-3 text-green-600" />
                        <span className="text-[10px] font-mono uppercase tracking-widest text-green-600">Active Snapshot Link</span>
                    </div>
                </div>

                <div className="bg-black/[0.02] p-4 border border-black/5 flex items-center justify-between group">
                    <code className="text-[10px] font-mono text-black/40 truncate mr-4">
                        /portal/{token.substring(0, 8)}...
                    </code>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-black/20 hover:text-black"
                            onClick={copyToClipboard}
                        >
                            <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-black/20 hover:text-black"
                            asChild
                        >
                            <a href={`/portal/${token}`} target="_blank" rel="noreferrer">
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-black/20 hover:text-red-600"
                            onClick={revokeLink}
                            disabled={loading}
                        >
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                </div>

                <p className="text-[9px] font-mono text-black/20 italic">
                    Providing this link to clients allows secure, read-only viewing of delivery progress and financial status.
                </p>
            </div>
        </FocusArea>
    );
}
