"use client";

import { useActivityTracker } from "@/hooks/use-activity-tracker";

export function ActivityTrackerWrapper() {
    useActivityTracker();
    return null;
}
