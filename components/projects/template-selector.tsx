"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LayoutTemplate, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

export function TemplateSelector({ projectId }: { projectId: string }) {
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const applyTemplate = async (type: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/projects/${projectId}/templates`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ templateType: type })
            });

            if (!res.ok) throw new Error("Failed to apply template");

            const data = await res.json();

            toast({
                title: "Template Applied",
                description: `Created ${data.count} tasks for ${type}.`
            });
            router.refresh();
        } catch {
            toast({
                title: "Error",
                description: "Failed to create tasks.",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={loading} className="gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-amber-500" />}
                    Apply Template
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Choose Template</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => applyTemplate("WEBSITE")}>
                    <LayoutTemplate className="mr-2 h-4 w-4" /> Website Project
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => applyTemplate("APP")}>
                    <LayoutTemplate className="mr-2 h-4 w-4" /> Web App / SaaS
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => applyTemplate("BRANDING")}>
                    <LayoutTemplate className="mr-2 h-4 w-4" /> Branding Package
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
