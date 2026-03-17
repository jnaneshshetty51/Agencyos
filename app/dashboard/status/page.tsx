import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import fs from "fs/promises";
import path from "path";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

async function getSystemStatus() {
    const start = Date.now();
    let dbStatus = "Unknown";
    let latency = 0;

    try {
        await prisma.$queryRaw`SELECT 1`;
        dbStatus = "Connected";
        latency = Date.now() - start;
    } catch {
        dbStatus = "Error";
    }

    // Read package.json for version
    let version = "0.0.0";
    try {
        const packageJsonPath = path.join(process.cwd(), "package.json");
        const fileContent = await fs.readFile(packageJsonPath, "utf-8");
        const packageJson = JSON.parse(fileContent);
        version = packageJson.version || "0.0.0";
    } catch {
        console.error("Failed to read package.json");
    }

    return {
        dbStatus,
        latency,
        version,
        env: process.env.NODE_ENV || "development",
        scannedAt: new Date(),
    };
}

export default async function StatusPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");

    const status = await getSystemStatus();

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Systemic Parameters" subtitle="Environment specifications and infrastructure heartbeat." />
            </div>

            {/* Core Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value={status.version} label="Build Version" subtext="Platform revision" />
                <MetricSummary value={status.dbStatus.toUpperCase()} label="Database State" subtext={`${status.latency}ms latency`} />
                <MetricSummary value={status.env.toUpperCase()} label="Environment" subtext="Operational context" />
                <MetricSummary value={format(status.scannedAt, "HH:mm:ss")} label="Registry Sync" subtext="Last heartbeat" />
            </div>

            <div className="space-y-32">
                <FocusArea title="Infrastructure Parameters">
                    <div className="space-y-16">
                        {/* Server Parameters */}
                        <div className="group border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                            <p className="text-[10px] font-mono text-black/40 uppercase tracking-widest mb-2">Compute Context</p>
                            <h3 className="text-3xl font-serif italic text-black mb-4">Operational Excellence</h3>
                            <div className="flex items-center gap-12 text-[10px] font-mono text-black/20 uppercase tracking-widest">
                                <span>Region: Local / Edge</span>
                                <span>Status: Healthy</span>
                                <span>Cluster: 01-ALPHA</span>
                            </div>
                        </div>

                        {/* Security Parameters */}
                        <div className="group border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                            <p className="text-[10px] font-mono text-black/40 uppercase tracking-widest mb-2">Security Verification</p>
                            <h3 className="text-3xl font-serif italic text-black mb-4">Authenticated Session</h3>
                            <div className="flex items-center gap-12 text-[10px] font-mono text-black/20 uppercase tracking-widest">
                                <span>User: {session.user.email}</span>
                                <span>ACL: {session.user.role}</span>
                                <span>Session: Active</span>
                            </div>
                        </div>

                        {/* Platform Protocol */}
                        <div className="group border-l border-black/0 hover:border-black/10 hover:pl-8 transition-all duration-700">
                            <p className="text-[10px] font-mono text-black/40 uppercase tracking-widest mb-2">Systemic Protocols</p>
                            <h3 className="text-3xl font-serif italic text-black mb-4">Next.js Framework</h3>
                            <div className="flex items-center gap-12 text-[10px] font-mono text-black/20 uppercase tracking-widest">
                                <span>Runtime: Node.js</span>
                                <span>Rendering: Hybrid Isomorphic</span>
                                <span>Auth: NextAuth Core</span>
                            </div>
                        </div>
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Infrastructure Registry // Agency OS // {format(new Date(), "yyyy")}
                </p>
            </footer>
        </div>
    );
}
