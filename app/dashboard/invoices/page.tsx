"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function InvoicesPage() {
    const router = useRouter();
    useEffect(() => {
        router.replace("/dashboard/billing");
    }, [router]);

    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-[10px] font-mono uppercase tracking-[0.5em] animate-pulse">
                Redirecting to Registry...
            </div>
        </div>
    );
}
