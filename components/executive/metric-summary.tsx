import React from "react";

interface MetricSummaryProps {
    label: string;
    value: string | number;
    subtext?: string;
    delay?: string;
    variant?: "default" | "sage" | "rose" | "blue" | "sand" | "lavender";
}

const underlines = {
    default: "bg-black",
    sage: "bg-emerald-500",
    rose: "bg-rose-500",
    blue: "bg-blue-500",
    sand: "bg-amber-500",
    lavender: "bg-violet-500",
};

export function MetricSummary({ label, value, subtext, delay = "0ms", variant = "default" }: MetricSummaryProps) {
    return (
        <div
            className="group flex flex-col gap-1 transition-all duration-700 ease-out hover:translate-x-1"
            style={{ animationDelay: delay }}
        >
            <span className="text-[11px] font-bold uppercase tracking-wider text-black/40">
                {label}
            </span>
            <div className="flex items-baseline gap-2">
                <span className="text-4xl font-light tracking-tighter text-black transition-colors duration-500 group-hover:text-black/80">
                    {value}
                </span>
                {subtext && (
                    <span className="text-[10px] font-mono text-black/30">
                        {subtext}
                    </span>
                )}
            </div>
            <div className={`h-[3px] transition-all duration-1000 w-12 group-hover:w-full ${underlines[variant]}`} />
        </div>
    );
}
