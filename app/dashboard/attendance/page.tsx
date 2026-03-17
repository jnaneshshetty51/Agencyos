import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { format, startOfDay } from "date-fns";
import { User, Clock, MapPin, Calendar, ShieldCheck } from "lucide-react";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";

async function getAttendanceData(userId?: string) {
    const where = userId ? { userId } : {
        date: {
            gte: startOfDay(new Date())
        }
    };

    return prisma.attendance.findMany({
        where,
        include: {
            user: true
        },
        orderBy: {
            clockIn: "desc"
        }
    });
}

export default async function AttendancePage() {
    const session = await auth();
    if (!session) {
        redirect("/login");
    }

    const isAdmin = session.user.role === "ADMIN";
    const attendance = await getAttendanceData(isAdmin ? undefined : session.user.id);

    const formatDuration = (start: Date, end: Date | null) => {
        if (!end) return "Active Shift";
        const diff = end.getTime() - start.getTime();
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        return `${h}h ${m}m`;
    };

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen">
            <ExecutiveHeader
                title="Workforce Presence"
                subtitle={`Attendance Ledger // ${format(new Date(), "EEEE, dd MMMM yyyy")}`}
            />

            <div className="mt-16 space-y-16">
                <FocusArea title="Daily Roster" variant="sand">
                    <div className="border border-black/5 divide-y divide-black/5">
                        {attendance.length > 0 ? (
                            attendance.map((record) => (
                                <div key={record.id} className="p-8 flex items-center justify-between hover:bg-black/[0.01] transition-colors group">
                                    <div className="flex items-center gap-6">
                                        <div className="h-12 w-12 rounded-sm bg-black/5 flex items-center justify-center">
                                            <User className="h-5 w-5 text-black/20" />
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="text-lg font-serif italic text-black/80">{record.user.name}</h3>
                                            <div className="flex items-center gap-4 text-[10px] font-mono text-black/30">
                                                <div className="flex items-center gap-1.5">
                                                    <MapPin className="h-2 w-2" />
                                                    {record.location}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="h-2 w-2" />
                                                    In: {format(new Date(record.clockIn), "HH:mm")}
                                                    {record.clockOut && ` // Out: ${format(new Date(record.clockOut), "HH:mm")}`}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`text-[9px] font-mono px-3 py-1 rounded-full border ${!record.clockOut ? 'bg-green-500 text-white border-green-500' : 'border-black/10 text-black/40'
                                            }`}>
                                            {!record.clockOut ? 'ON-DUTY' : 'SHIFT ENDED'}
                                        </span>
                                        <span className="text-[10px] font-mono text-black/30 italic">
                                            {formatDuration(new Date(record.clockIn), record.clockOut ? new Date(record.clockOut) : null)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-16 text-center space-y-4">
                                <Calendar className="h-8 w-8 text-black/5 mx-auto" />
                                <p className="text-[10px] font-mono text-black/20 uppercase tracking-widest italic">
                                    No attendance records instantiated for today.
                                </p>
                            </div>
                        )}
                    </div>
                </FocusArea>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <FocusArea title="Presence Dynamics" variant="lavender">
                        <div className="space-y-8">
                            <div className="flex justify-between items-end border-b border-black/5 pb-4">
                                <span className="text-[10px] font-mono text-black/20 uppercase">Total Present</span>
                                <span className="text-2xl font-mono font-bold">{attendance.length}</span>
                            </div>
                            <div className="flex justify-between items-end border-b border-black/5 pb-4">
                                <span className="text-[10px] font-mono text-black/20 uppercase">Currently On-Duty</span>
                                <span className="text-2xl font-mono font-bold text-green-600">
                                    {attendance.filter((r) => !r.clockOut).length}
                                </span>
                            </div>
                        </div>
                    </FocusArea>

                    <div className="p-12 border border-black/5 bg-black/[0.02] flex flex-col justify-center items-center text-center space-y-4">
                        <ShieldCheck className="h-6 w-6 text-black/10" />
                        <p className="text-[10px] font-mono text-black/30 uppercase tracking-[0.2em] leading-relaxed">
                            Verified Operational Pulse // Workforce Management Module
                        </p>
                    </div>
                </div>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Institutional Intelligence // Agency OS
                </p>
            </footer>
        </div>
    );
}
