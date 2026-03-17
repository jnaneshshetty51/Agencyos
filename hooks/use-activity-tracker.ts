"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";

export function useActivityTracker() {
    const { status } = useSession();

    useEffect(() => {
        if (status !== "authenticated") return;

        // Ping on mount
        const ping = () => {
            navigator.sendBeacon("/api/user/activity");
        };

        ping();

        // Optional: Ping every 15 minutes if tab is active
        const interval = setInterval(ping, 15 * 60 * 1000);

        return () => clearInterval(interval);
    }, [status]);
}
