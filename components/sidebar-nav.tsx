"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavLink {
    href: string;
    label: string;
    variant: "sage" | "rose" | "blue" | "sand" | "lavender";
}

const variants = {
    sage: "bg-emerald-600 text-white border-emerald-700 shadow-md shadow-emerald-200",
    rose: "bg-rose-600 text-white border-rose-700 shadow-md shadow-rose-200",
    blue: "bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-200",
    sand: "bg-amber-500 text-white border-amber-600 shadow-md shadow-amber-200",
    lavender: "bg-violet-600 text-white border-violet-700 shadow-md shadow-violet-200",
};

export function SidebarNav({ links, sectionTitle }: { links: NavLink[], sectionTitle: string }) {
    const pathname = usePathname();

    return (
        <div className="space-y-1">
            <div className="font-serif italic text-[13px] text-black/30 mb-4 px-2 lowercase tracking-tight">{sectionTitle}</div>
            {links.map((link) => {
                const isActive = pathname === link.href;
                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`block px-2 py-1.5 text-[10px] font-mono uppercase tracking-[0.15em] transition-all duration-500 rounded-sm border ${isActive
                            ? `${variants[link.variant]} border-current`
                            : "text-black/40 hover:text-black hover:translate-x-1 border-transparent"
                            }`}
                    >
                        {link.label}
                    </Link>
                );
            })}
        </div>
    );
}
