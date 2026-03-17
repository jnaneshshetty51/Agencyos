import React from "react";

interface FocusAreaProps {
    title: string;
    children: React.ReactNode;
    variant?: "default" | "sage" | "rose" | "blue" | "sand" | "lavender";
}

const variants = {
    default: "bg-transparent",
    sage: "bg-emerald-50",
    rose: "bg-rose-50",
    blue: "bg-blue-50",
    sand: "bg-amber-50",
    lavender: "bg-violet-50",
};

export function FocusArea({ title, children, variant = "default" }: FocusAreaProps) {
    return (
        <section className={`space-y-8 py-12 px-8 -mx-8 animate-in fade-in fill-mode-both duration-1000 delay-300 transition-colors duration-1000 ${variants[variant]}`}>
            <h2 className="text-xl font-serif italic text-black/80 border-b border-black/5 pb-4">
                {title}
            </h2>
            <div className="space-y-6">
                {children}
            </div>
        </section>
    );
}
