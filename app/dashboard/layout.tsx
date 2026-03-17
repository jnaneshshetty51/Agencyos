import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

import { ActivityTrackerWrapper } from "@/components/activity-tracker-wrapper";
import { LogoutButton } from "@/components/auth/logout-button";
import { SidebarNav } from "@/components/sidebar-nav";
import { AttendanceWidget } from "@/components/attendance/attendance-widget";

import Image from "next/image";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session) {
        redirect("/login");
    }

    return (
        <div className="flex min-h-screen">
            <ActivityTrackerWrapper />
            <aside className="w-64 border-r border-black/5 bg-white flex flex-col h-screen sticky top-0 overflow-y-auto no-scrollbar">
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-8 group transition-all duration-700">
                        <div className="relative h-10 w-10 overflow-hidden rounded-sm transition-all duration-1000">
                            <Image
                                src="/logo.png"
                                alt="Brnd Monk Logo"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div className="flex flex-col">
                            <h2 className="text-xl font-serif italic tracking-tight text-black leading-none">Brnd Monk</h2>
                            <span className="text-[8px] font-mono uppercase tracking-[0.3em] text-black/30 mt-1">Intelligence OS</span>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-6 space-y-12">
                    <SidebarNav
                        sectionTitle="primary flow"
                        links={[
                            { href: "/dashboard/overview", label: "Overview", variant: "sage" },
                            { href: "/dashboard/work", label: "Work", variant: "lavender" },
                            { href: "/dashboard/updates", label: "Updates", variant: "sand" },
                        ]}
                    />

                    <SidebarNav
                        sectionTitle="operations"
                        links={[
                            { href: "/dashboard/issues", label: "Issues", variant: "rose" },
                            { href: "/dashboard/messages", label: "Messages", variant: "blue" },
                            { href: "/dashboard/intake", label: "Intake", variant: "sage" },
                            { href: "/dashboard/projects", label: "Projects", variant: "lavender" },
                            { href: "/dashboard/capacity", label: "Capacity", variant: "lavender" },
                            { href: "/dashboard/attendance", label: "Attendance", variant: "sage" },
                            { href: "/dashboard/billing", label: "Billing", variant: "sand" },
                        ]}
                    />

                    {session.user.role === "ADMIN" && (
                        <SidebarNav
                            sectionTitle="system"
                            links={[
                                { href: "/dashboard/health", label: "Health", variant: "rose" },
                                { href: "/dashboard/structure", label: "Structure", variant: "blue" },
                                { href: "/dashboard/users", label: "Users", variant: "lavender" },
                            ]}
                        />
                    )}
                </nav>

                <div className="p-6 border-t border-black/5 mt-auto">
                    <AttendanceWidget />
                    <a
                        href="/dashboard/settings"
                        className="block px-2 py-1 mt-4 text-[10px] font-mono uppercase tracking-[0.15em] text-black/30 hover:text-black transition-all duration-500"
                    >
                        Settings
                    </a>
                    <LogoutButton />
                    <div className="mt-4 px-2">
                        <p className="text-[9px] font-mono text-black/20 uppercase tracking-[0.05em] truncate italic">
                            {session.user.email}
                        </p>
                    </div>
                </div>
            </aside>
            <main className="flex-1 bg-white">{children}</main>
        </div >
    );
}
