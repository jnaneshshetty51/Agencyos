import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Ban } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function AccountDisabled() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md border-muted shadow-lg">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                        <Ban className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Account Disabled</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-muted-foreground">
                    <p className="mb-4">
                        Your account has been deactivated by an administrator.
                        You are no longer able to access the Agency OS workspace.
                    </p>
                    <p className="text-sm">
                        Please contact support if you need assistance.
                    </p>
                </CardContent>
                <CardFooter className="flex flex-col gap-2 pb-8">
                    <Button asChild variant="outline" className="w-full">
                        <Link href="/login">
                            Back to Login
                        </Link>
                    </Button>
                    <div className="text-xs text-muted-foreground mt-4">
                        Reference: ACCOUNT_INACTIVE
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
