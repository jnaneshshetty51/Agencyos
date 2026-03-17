"use client";

import { useEffect, useState, useCallback } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { ExecutiveHeader } from "@/components/executive/header";
import { format } from "date-fns";

type Message = {
    id: string;
    content: string;
    createdAt: string;
    sender: {
        id: string;
        name: string;
    };
};

type Department = {
    id: string;
    name: string;
};

type Project = {
    id: string;
    name: string;
};

export default function MessagesPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    const [activeContext, setActiveContext] = useState<{
        type: "COMPANY" | "DEPARTMENT" | "PROJECT";
        id: string | null;
        name: string;
    }>({ type: "COMPANY", id: null, name: "Agency Global" });

    const [newMessage, setNewMessage] = useState("");

    const fetchContexts = useCallback(async () => {
        try {
            const [deptsRes, projectsRes] = await Promise.all([
                fetch("/api/departments"),
                fetch("/api/projects"),
            ]);

            if (deptsRes.ok) setDepartments(await deptsRes.json());
            if (projectsRes.ok) setProjects(await projectsRes.json());
        } catch (error) {
            console.error("Error fetching contexts:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchMessages = useCallback(async () => {
        try {
            const params = new URLSearchParams({
                contextType: activeContext.type,
            });
            if (activeContext.id) {
                params.append("contextId", activeContext.id);
            }

            const response = await fetch(`/api/messages?${params.toString()}`);
            if (response.ok) {
                const data = await response.json();
                setMessages(data);
            }
        } catch (error) {
            console.error("Error fetching messages:", error);
        }
    }, [activeContext]);

    useEffect(() => {
        fetchContexts();
    }, [fetchContexts]);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newMessage.trim()) return;

        try {
            const response = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: newMessage,
                    contextType: activeContext.type,
                    contextId: activeContext.id,
                }),
            });

            if (response.ok) {
                setNewMessage("");
                await fetchMessages();
            }
        } catch (error) {
            console.error("Error sending message:", error);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-12">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] animate-pulse text-black/20">Establishing Communication Link...</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto flex h-screen bg-white">
            {/* Context Sidebar */}
            <div className="w-80 border-r border-black/5 flex flex-col p-8 bg-black/[0.01]">
                <div className="mb-16">
                    <h2 className="text-[10px] font-mono uppercase tracking-[0.3em] text-black/20 mb-8 px-2 italic">Registry Contexts</h2>
                    <nav className="space-y-12">
                        {/* Company Level */}
                        <div className="space-y-4">
                            <button
                                onClick={() => setActiveContext({ type: "COMPANY", id: null, name: "Agency Global" })}
                                className={`w-full text-left px-4 py-2 text-sm font-serif italic transition-all border-l-2 ${activeContext.type === "COMPANY" ? "border-black text-black pl-6" : "border-transparent text-black/30 hover:text-black hover:pl-6"
                                    }`}
                            >
                                / global intelligence
                            </button>
                        </div>

                        {/* Departments */}
                        <div className="space-y-4">
                            <h3 className="text-[9px] font-mono uppercase tracking-widest text-black/10 px-4">Departments</h3>
                            {departments.map(dept => (
                                <button
                                    key={dept.id}
                                    onClick={() => setActiveContext({ type: "DEPARTMENT", id: dept.id, name: dept.name })}
                                    className={`w-full text-left px-4 py-1.5 text-[11px] font-mono uppercase tracking-widest transition-all border-l-2 ${activeContext.id === dept.id ? "border-black text-black pl-6" : "border-transparent text-black/20 hover:text-black hover:pl-6"
                                        }`}
                                >
                                    {dept.name}
                                </button>
                            ))}
                        </div>

                        {/* Projects */}
                        <div className="space-y-4">
                            <h3 className="text-[9px] font-mono uppercase tracking-widest text-black/10 px-4">Projects</h3>
                            {projects.map(proj => (
                                <button
                                    key={proj.id}
                                    onClick={() => setActiveContext({ type: "PROJECT", id: proj.id, name: proj.name })}
                                    className={`w-full text-left px-4 py-1.5 text-[11px] font-mono uppercase tracking-widest transition-all border-l-2 ${activeContext.id === proj.id ? "border-black text-black pl-6" : "border-transparent text-black/20 hover:text-black hover:pl-6"
                                        }`}
                                >
                                    {proj.name}
                                </button>
                            ))}
                        </div>
                    </nav>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white">
                {/* Header */}
                <div className="p-12 border-b border-black/5 flex justify-between items-end">
                    <ExecutiveHeader title={activeContext.name} subtitle={`Internal technical registry for ${activeContext.type.toLowerCase()} communication.`} />
                    <div className="text-right">
                        <p className="text-[9px] font-mono text-black/20 uppercase tracking-[0.2em]">Registry Depth</p>
                        <p className="text-xl font-serif italic text-black">{messages.length} Entries</p>
                    </div>
                </div>

                {/* Messages registry */}
                <ScrollArea className="flex-1 p-12">
                    <div className="max-w-3xl mx-auto space-y-16 py-12">
                        {messages.length > 0 ? (
                            messages.map((message) => (
                                <div key={message.id} className="group flex justify-between items-start border-l border-black/0 hover:border-black/5 hover:pl-8 transition-all duration-700">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-4">
                                            <span className="text-[10px] font-mono text-black uppercase tracking-widest bg-black/[0.02] px-2 py-0.5 border border-black/5">
                                                {message.sender.name}
                                            </span>
                                            <span className="text-[9px] font-mono text-black/20 uppercase tracking-widest">
                                                {format(new Date(message.createdAt), "HH:mm:ss")}
                                            </span>
                                        </div>
                                        <p className="text-xl font-serif italic text-black/80 leading-relaxed group-hover:text-black transition-colors">
                                            {message.content}
                                        </p>
                                        <p className="text-[8px] font-mono text-black/10 uppercase tracking-[0.5em]">
                                            ENTRY_ID_{message.id.substring(0, 8)}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-32 space-y-4">
                                <p className="text-sm font-serif italic text-black/20 italic">Communication registry empty.</p>
                                <p className="text-[9px] font-mono text-black/10 uppercase tracking-[0.2em]">Initiate first entry to established context.</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                {/* Input Area */}
                <div className="p-12 border-t border-black/5 bg-black/[0.01]">
                    <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto flex items-end gap-6">
                        <div className="flex-1 space-y-2">
                            <label className="text-[9px] font-mono uppercase tracking-[0.3em] text-black/30 px-2 italic">Registry Input</label>
                            <textarea
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Transmit thoughts to the collective registry..."
                                className="w-full bg-transparent border-none focus:ring-0 p-2 text-2xl font-serif italic text-black placeholder:text-black/10 resize-none h-12"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendMessage(e as unknown as React.FormEvent);
                                    }
                                }}
                            />
                        </div>
                        <Button type="submit" variant="ghost" size="icon" className="h-12 w-12 text-black/20 hover:text-black hover:bg-transparent transition-all">
                            <ArrowRight className="h-5 w-5" />
                        </Button>
                    </form>
                    <div className="max-w-3xl mx-auto mt-6">
                        <p className="text-[8px] font-mono text-black/10 uppercase tracking-[0.5em] text-center">
                            Acknowledge: Systemic communication is permanently logged for audit preservation.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
