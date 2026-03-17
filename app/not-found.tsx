import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
            <h2 className="text-4xl font-bold text-gray-900">404</h2>
            <p className="text-xl text-gray-600">Page Not Found</p>
            <p className="text-gray-500">Could not find requested resource</p>
            <Link href="/dashboard/overview">
                <Button>Return Home</Button>
            </Link>
        </div>
    );
}
