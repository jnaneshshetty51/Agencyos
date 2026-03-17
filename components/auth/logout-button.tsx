"use client";

import { signOut } from "next-auth/react";

export function LogoutButton() {
    return (
        <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="block w-full text-left px-2 py-1 text-[10px] font-mono uppercase tracking-[0.15em] text-black/20 hover:text-black transition-all duration-500"
        >
            Logout
        </button>
    );
}
