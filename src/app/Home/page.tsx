"use client";

import React from "react";
import { motion, Variants } from "framer-motion";
import { ArrowRight, Code, Zap, Shield, Sparkles, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function HomeLandingPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white overflow-hidden flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Background Gradient Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/20 blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -40, 0], y: [0, 50, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[20%] right-[-10%] w-[40%] h-[60%] rounded-full bg-violet-600/20 blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-20%] left-[20%] w-[60%] h-[50%] rounded-full bg-cyan-600/20 blur-[120px]"
        />
      </div>

      {/* Header/Nav */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="font-bold text-white text-lg">L</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-white/90">LiveDocs</span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium text-zinc-400">
          <Link href="#features" className="hover:text-white transition-colors">Features</Link>
          <Link href="#about" className="hover:text-white transition-colors">About</Link>
          <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
        </nav>
        {session ?
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm font-semibold bg-linear-to-r from-indigo-500 to-violet-600 text-white px-6 py-2.5 rounded-full hover:from-indigo-400 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/25 hidden sm:flex items-center justify-center">
              Dashboard
            </Link>
            <button 
              onClick={async () => {
                await authClient.signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      router.push("/");
                      router.refresh();
                    },
                  },
                });
              }} 
              className="text-sm font-medium bg-white/5 border border-white/10 text-zinc-300 px-5 py-2.5 rounded-full hover:bg-white/10 hover:text-rose-400 hover:border-rose-500/30 transition-all shadow-sm hidden sm:block"
            >
              Sign out
            </button>
          </div> :
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors hidden sm:block">
              Log in
            </Link>
            <Link href="/sign-up" className="text-sm font-medium bg-white/5 border border-white/10 text-white px-5 py-2.5 rounded-full hover:bg-white/10 transition-all shadow-sm">
              Sign up
            </Link>
          </div>

        }
      </header>

      <main className="flex-1 flex flex-col items-center justify-center max-w-7xl mx-auto px-6 sm:px-12 pt-16 pb-24 w-full relative z-10">
        {/* Hero Section */}
        <motion.section
          className="flex flex-col items-center text-center w-full max-w-4xl mx-auto"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div
            className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-500/10 text-sm font-medium mb-8 border border-indigo-500/20 text-indigo-300 backdrop-blur-md"
            variants={itemVariants}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            <span>Welcome to the future of documentation</span>
          </motion.div>

          <motion.h1
            className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1] text-transparent bg-clip-text bg-linear-to-r from-white via-white/90 to-zinc-500"
            variants={itemVariants}
          >
            Create, Collaborate, <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-400 to-cyan-400">
              Live Docs.
            </span>
          </motion.h1>

          <motion.p
            className="text-lg sm:text-xl text-zinc-400 max-w-2xl mb-12 leading-relaxed"
            variants={itemVariants}
          >
            Experience real-time collaboration with intelligent features.
            Build your documents faster and smarter than ever before with our intuitive platform.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
            variants={itemVariants}
          >
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center px-8 py-4 text-base rounded-full bg-linear-to-r from-indigo-500 to-violet-600 text-white font-semibold hover:from-indigo-400 hover:to-violet-500 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-indigo-500/25"
            >
              Get Started for Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link
              href="#features"
              className="inline-flex items-center justify-center px-8 py-4 text-base rounded-full bg-white/3 text-white font-medium hover:bg-white/8 transition-all border border-white/8 backdrop-blur-md"
            >
              Explore Features
            </Link>
          </motion.div>

          <motion.div
            className="mt-16 flex items-center justify-center gap-6 sm:gap-8 text-sm text-zinc-400 font-medium flex-wrap"
            variants={itemVariants}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              14-day free trial
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              Cancel anytime
            </div>
          </motion.div>
        </motion.section>

        {/* Features Section */}
        <motion.section
          id="features"
          className="w-full pt-32"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
        >
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-zinc-100">Why choose Live Docs?</h2>
            <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
              Everything you need to manage your documents effectively in one place.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Zap className="w-6 h-6 text-yellow-400" />}
              title="Lightning Fast"
              description="Built on modern technologies ensuring your docs load in milliseconds. No more waiting."
              variants={itemVariants}
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6 text-green-400" />}
              title="Secure & Private"
              description="Your data is encrypted at rest and in transit. We respect your privacy and data ownership."
              variants={itemVariants}
            />
            <FeatureCard
              icon={<Code className="w-6 h-6 text-cyan-400" />}
              title="Developer Friendly"
              description="Extensible architecture with rich API support for custom workflows and integrations."
              variants={itemVariants}
            />
          </div>
        </motion.section>
      </main>

      <footer className="border-t border-white/5 mt-24 relative z-10 bg-white/1 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-zinc-500">
            © {new Date().getFullYear()} LiveDocs Inc. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-zinc-500">
            <Link href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, variants }: { icon: React.ReactNode, title: string, description: string, variants?: Variants }) {
  return (
    <motion.div
      variants={variants}
      className="p-8 rounded-3xl bg-white/2 backdrop-blur-2xl border border-white/5 shadow-xl shadow-black/20 hover:bg-white/4 hover:border-indigo-500/30 transition-all duration-300 flex flex-col items-start text-left group relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-full bg-linear-to-br from-white/1 to-transparent pointer-events-none" />
      <div className="p-4 bg-white/3 border border-white/5 rounded-2xl mb-6 group-hover:scale-110 group-hover:bg-indigo-500/10 transition-all duration-300 relative z-10">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3 text-zinc-100 relative z-10">{title}</h3>
      <p className="text-zinc-400 leading-relaxed relative z-10">{description}</p>
    </motion.div>
  );
}
