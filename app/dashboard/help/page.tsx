import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { ExecutiveHeader } from "@/components/executive/header";
import { FocusArea } from "@/components/executive/focus-area";
import { MetricSummary } from "@/components/executive/metric-summary";

export default async function HelpPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");

    return (
        <div className="max-w-5xl mx-auto px-12 py-8 bg-white min-h-screen text-black selection:bg-black/5">
            {/* Header */}
            <div className="flex justify-between items-start mb-16">
                <ExecutiveHeader title="Operational Protocol" subtitle="Strategic guide to workflows and system mandates at Agency OS." />
            </div>

            {/* Metrics as sections */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 mb-32 border-b border-black/5 pb-16">
                <MetricSummary value="10:00" label="Update Deadline" subtext="Daily compliance requirement" />
                <MetricSummary value="4" label="Core Workflow Phases" subtext="Taxonomic progression" />
                <MetricSummary value="∞" label="System Uptime" subtext="Infallible registry continuity" />
            </div>

            <div className="space-y-48">
                {/* Daily Pulse Section */}
                <FocusArea title="The Daily Pulse Protocol">
                    <div className="space-y-24">
                        <div className="group border-l border-black/0 hover:border-black/5 hover:pl-8 transition-all duration-700">
                            <p className="text-[9px] font-mono text-black/40 uppercase tracking-widest mb-4 italic">Sub-Protocol 01</p>
                            <h3 className="text-3xl font-serif italic text-black mb-6 italic">Temporal Compliance</h3>
                            <p className="text-xl font-serif text-black/70 max-w-2xl leading-relaxed italic mb-8">
                                Systemic updates must be committed to the registry by <strong className="text-black">10:00 AM local time</strong>. This ensures that dependency blockers are surfaced early, preserving global velocity.
                            </p>
                            <div className="flex items-center gap-4 text-[10px] font-mono text-black/40 uppercase tracking-widest">
                                <span>Constraint: Hard Deadline</span>
                                <span>Penalty: Deficiency Flag</span>
                            </div>
                        </div>

                        <div className="group border-l border-black/0 hover:border-black/5 hover:pl-8 transition-all duration-700">
                            <p className="text-[9px] font-mono text-black/40 uppercase tracking-widest mb-4 italic">Sub-Protocol 02</p>
                            <h3 className="text-3xl font-serif italic text-black mb-6 italic">Content Registry Mandate</h3>
                            <div className="grid gap-12 mt-12">
                                {[
                                    { label: "Temporal Past", desc: "Succinct enumeration of resolved initiatives." },
                                    { label: "Temporal Present", desc: "Primary tactical focus for the current cycle." },
                                    { label: "Systemic Blockers", desc: "Explicit declaration of any dependency stalls." },
                                    { label: "Confidence Coefficient", desc: "Honest metric of deadline probability (G/A/R)." }
                                ].map((step) => (
                                    <div key={step.label} className="space-y-2">
                                        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-black italic">{step.label}</p>
                                        <p className="text-lg font-serif italic text-black/60">{step.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* Workflow Progression */}
                <FocusArea title="Initiative Life-Cycle Registry">
                    <div className="space-y-24">
                        <div className="group border-l border-black/0 hover:border-black/5 hover:pl-8 transition-all duration-700">
                            <p className="text-[9px] font-mono text-black/40 uppercase tracking-widest mb-4 italic">Standard Progression</p>
                            <h3 className="text-3xl font-serif italic text-black mb-12 italic">Taxonomic Pipeline</h3>
                            <div className="space-y-12">
                                {[
                                    { step: "01", label: "Draft State", desc: "Initiative exists solely in the administrator registry. Non-visible to external stakeholders." },
                                    { step: "02", label: "Registry Transmission", desc: "Finalized parameters exported and committed to the communication stack." },
                                    { step: "03", label: "Transaction Fulfillment", desc: "Operational value received. Marking as 'Paid' to preserve registry health." },
                                    { step: "04", label: "Overdue Latency", desc: "Automatic systemic flagging if fulfillment occurs past the temporal deadline." }
                                ].map((phase) => (
                                    <div key={phase.step} className="flex gap-12 items-start group/item">
                                        <span className="text-[10px] font-mono text-black/20 uppercase tracking-widest border border-black/5 px-2 py-0.5 group-hover/item:text-black group-hover/item:border-black transition-all">
                                            Phase {phase.step}
                                        </span>
                                        <div className="space-y-2">
                                            <p className="text-xl font-serif italic text-black group-hover/item:pl-2 transition-all">{phase.label}</p>
                                            <p className="text-sm font-serif italic text-black/40 max-w-lg leading-relaxed">{phase.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </FocusArea>

                {/* System Access */}
                <FocusArea title="Administrative Verification">
                    <div className="group border-l border-black/0 hover:border-black/5 hover:pl-8 transition-all duration-700">
                        <p className="text-[9px] font-mono text-black/40 uppercase tracking-widest mb-4 italic">Support Manifest</p>
                        <h3 className="text-3xl font-serif italic text-black mb-8 italic">Access Restoration Registry</h3>
                        <p className="text-xl font-serif text-black/70 max-w-2xl leading-relaxed italic mb-12">
                            For systemic malfunctions, role deviations, or cryptographic access issues, transmit a manual communication to the <strong className="text-black">Super Administrator</strong>.
                        </p>
                        <div className="bg-black/[0.02] p-8 border-l border-black/10">
                            <p className="text-[9px] font-mono text-black/20 uppercase tracking-widest mb-2">Transmission Coordinate</p>
                            <p className="text-2xl font-serif italic text-black">admin@agencyos.internal</p>
                        </div>
                    </div>
                </FocusArea>
            </div>

            <footer className="py-32 border-t border-black/5 text-center mt-32">
                <p className="text-[10px] font-mono text-black/10 tracking-[0.5em] uppercase">
                    Protocol Manifest // Agency OS // {format(new Date(), "yyyy")}
                </p>
            </footer>
        </div>
    );
}
