"use client";

import { useState, useEffect } from "react";
import { LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { differenceInSeconds } from "date-fns";

interface Attendance {
    id: string;
    clockIn: string;
    clockOut: string | null;
    location: string | null;
}

export function AttendanceWidget() {
    const { toast } = useToast();
    const [status, setStatus] = useState<Attendance | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());

    const fetchStatus = async () => {
        try {
            const res = await fetch("/api/attendance");
            if (res.ok) {
                const data = await res.json();
                setStatus(data);
            }
        } catch {
            console.error("Failed to fetch attendance status");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const handleClockIn = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/attendance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ location: "Remote" })
            });

            if (res.ok) {
                const data = await res.json();
                setStatus(data);
                toast({ title: "Clocked In", description: "Your day has officially started." });
            } else {
                const errorData = await res.json().catch(() => ({}));
                toast({
                    variant: "destructive",
                    title: "Clock-In Failed",
                    description: errorData.error || `Server responded with ${res.status}`
                });
            }
        } catch {
            toast({ variant: "destructive", title: "Network Error", description: "Could not reach the server." });
        } finally {
            setLoading(false);
        }
    };

    const handleClockOut = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/attendance", { method: "PATCH" });
            if (res.ok) {
                const data = await res.json();
                setStatus(data);
                toast({ title: "Clocked Out", description: "Shift ended. Have a great evening!" });
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Failed to clock out." });
        } finally {
            setLoading(false);
        }
    };

    if (loading && !status) return <div className="h-20 animate-pulse bg-black/5 rounded-sm" />;

    const isClockedIn = status && !status.clockOut;
    const isFinished = status && status.clockOut;

    const getDuration = () => {
        if (!status?.clockIn) return "00:00:00";
        const start = new Date(status.clockIn);
        const end = status.clockOut ? new Date(status.clockOut) : currentTime;
        const totalSeconds = Math.max(0, differenceInSeconds(end, start));

        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;

        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="p-4 border-t border-black/5 space-y-4">
            <div className="flex flex-col gap-1">
                <span className="text-[8px] font-mono text-black/20 uppercase tracking-widest">Shift Intelligence</span>
                <div className="flex justify-between items-end">
                    <span className="text-lg font-mono font-bold tracking-tighter tabular-nums">
                        {getDuration()}
                    </span>
                    <span className={`text-[8px] font-mono px-2 py-0.5 rounded-full border ${isClockedIn ? 'bg-green-500 text-white border-green-500' :
                        isFinished ? 'bg-black/5 text-black/40 border-black/5' :
                            'bg-orange-500/10 text-orange-600 border-orange-500/20'
                        }`}>
                        {isClockedIn ? 'ACTIVE' : isFinished ? 'COMPLETE' : 'OFF-DUTY'}
                    </span>
                </div>
            </div>

            {!status || (!isClockedIn && !isFinished) ? (
                <Button
                    onClick={handleClockIn}
                    disabled={loading}
                    variant="outline"
                    className="w-full h-10 rounded-none border-black/10 hover:bg-black hover:text-white transition-all duration-500 font-mono text-[10px] uppercase tracking-widest group"
                >
                    <LogIn className="w-3 h-3 mr-2 group-hover:translate-x-1 transition-transform" />
                    Clock In
                </Button>
            ) : isClockedIn ? (
                <Button
                    onClick={handleClockOut}
                    disabled={loading}
                    variant="outline"
                    className="w-full h-10 rounded-none border-red-500/20 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-500 font-mono text-[10px] uppercase tracking-widest group"
                >
                    <LogOut className="w-3 h-3 mr-2 group-hover:translate-x-1 transition-transform" />
                    Clock Out
                </Button>
            ) : (
                <div className="text-[9px] font-mono text-black/20 uppercase italic pt-2 text-center">
                    Daily Presence Verified
                </div>
            )}
        </div>
    );
}
