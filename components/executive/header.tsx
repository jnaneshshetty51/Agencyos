import React from "react";
import { format } from "date-fns";

interface HeaderProps {
    title?: string;
    subtitle?: string;
}

export function ExecutiveHeader({ title = "Executive Summary", subtitle }: HeaderProps) {
    return (
        <header className="py-12 border-b border-black/5 mb-16 animate-in fade-in slide-in-from-top-4 duration-1000">
            <div className="flex flex-col gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-black/40">
                    Proprietary & Confidential
                </span>
                <h1 className="text-5xl font-serif italic tracking-tight text-black">
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-black/30 mt-1 max-w-xl leading-relaxed">
                        {subtitle}
                    </p>
                )}
                <div className="flex items-center gap-4 mt-4">
                    <span className="h-[1px] w-8 bg-black/10" />
                    <span className="text-sm font-medium text-black/60 tracking-tight">
                        {format(new Date(), "MMMM dd, yyyy")}
                    </span>
                </div>
            </div>
        </header>
    );
}
