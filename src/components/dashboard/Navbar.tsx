"use client";

import { authClient } from "@/lib/auth-client";
import { LogOut, Loader2, Bell, } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "../Logo";
import Invites from "./Invites";
import { motion } from "framer-motion";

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
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-4 left-0 right-0 z-50 w-full px-4 sm:px-8 max-w-7xl mx-auto"
    >
      <header className="flex h-15 items-center justify-between rounded-2xl border border-white/10 bg-zinc-950/40 px-4 sm:px-6 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
        <Logo />

        <div className="flex items-center gap-3 sm:gap-4">
          <Invites />

          <div className="h-5 w-px bg-white/10 hidden sm:block"></div>

          {isPending ? (
            <div className="h-9 w-9 rounded-full bg-white/10 animate-pulse" />
          ) : session?.user ? (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 overflow-hidden rounded-full border border-white/10 bg-zinc-800 shadow-sm cursor-pointer hover:border-indigo-500/50 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.4)] transition-all duration-300">
                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || "Profile"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-medium text-sm">
                    {(session.user.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center justify-center h-9 w-9 rounded-full bg-white/5 text-zinc-400 hover:bg-red-500/15 hover:text-red-400 transition-all focus:outline-none disabled:opacity-50"
            title="Log out"
          >
            {isLoggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4 ml-0.5" />
            )}
          </button>
        </div>
      </header>
    </motion.div>
  );
}