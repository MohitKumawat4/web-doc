"use client";

import { authClient } from "@/lib/auth-client";
import { LogOut, Loader2, Bell, } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "../Logo";
import Invites from "./Invites";

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/sign-in");
          },
        },
      });
    } catch (error) {
      console.error("Error signing out:", error);

    }
    finally {
      setIsLoggingOut(false)
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/8 bg-zinc-950/80 backdrop-blur-2xl supports-backdrop-filter:bg-zinc-950/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-8">
        {/* Logo */}

        <Logo />

        {/* User Info & Actions */}
        <div className="flex items-center gap-4">
          <Invites />

          <div className="h-4 w-px bg-white/10 hidden sm:block"></div>

          {isPending ? (
            <div className="h-8 w-8 rounded-full bg-white/10 animate-pulse" />
          ) : session?.user ? (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 overflow-hidden rounded-full border border-white/10 bg-zinc-800 shadow-sm cursor-pointer hover:border-white/30 transition-all">
                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || "Profile"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-linear-to-tr from-indigo-500 to-purple-500 text-white font-medium text-sm">
                    {(session.user.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center justify-center h-9 w-9 rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white transition-all focus:outline-none disabled:opacity-50"
            title="Log out"
          >
            {isLoggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}