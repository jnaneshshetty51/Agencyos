"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

import Image from "next/image";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (result?.error) {
                if (result.error === "AccountDisabled" || result.error.includes("AccountDisabled")) {
                    router.push("/account-disabled");
                } else {
                    setError("Invalid email or password");
                }
            } else {
                router.push("/dashboard/overview");
                router.refresh();
            }
        } catch {
            setError("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center flex flex-col items-center">
                    <div className="mb-6 rounded-2xl bg-white p-4 shadow-xl dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                        <Image
                            src="/logo.png"
                            alt="Brnd Monk Logo"
                            width={100}
                            height={100}
                            priority
                            className="rounded-xl"
                        />
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-2 text-primary">Brnd Monk</h1>
                    <p className="text-muted-foreground">Manage your agency with precision.</p>
                </div>

                <Card className="border-border/40 shadow-xl dark:shadow-none bg-card/80 backdrop-blur-sm">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
                        <CardDescription>
                            Enter your credentials to access your workspace
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@agency.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={loading}
                                    className="bg-background/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>

                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={loading}
                                    className="bg-background/50"
                                />
                            </div>
                            {error && (
                                <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                                    {error}
                                </div>
                            )}
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Signing in...
                                    </>
                                ) : (
                                    "Sign In"
                                )}
                            </Button>

                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-muted" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-background px-2 text-muted-foreground font-medium">
                                        Quick Access
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    variant="outline"
                                    type="button"
                                    className="h-auto py-3 flex flex-col items-center gap-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all text-xs"
                                    disabled={loading}
                                    onClick={() => {
                                        setEmail("admin@agencyos.com");
                                        setPassword("admin123");
                                    }}
                                >
                                    <span className="font-semibold text-sm">Admin</span>
                                    <span>admin@agencyos.com</span>
                                </Button>
                                <Button
                                    variant="outline"
                                    type="button"
                                    className="h-auto py-3 flex flex-col items-center gap-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all text-xs"
                                    disabled={loading}
                                    onClick={() => {
                                        setEmail("member@agencyos.com");
                                        setPassword("member123");
                                    }}
                                >
                                    <span className="font-semibold text-sm">Member</span>
                                    <span>member@agencyos.com</span>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
                <p className="text-center text-xs text-muted-foreground w-full">
                    Protected by Agency OS Identity
                </p>
            </div>
        </div>
    );
}
