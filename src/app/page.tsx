"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, Variants, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, Code, Zap, Shield, Sparkles, CheckCircle2, Layers, Users, FileText, MousePointerClick } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

// ─── Floating Particles ────────────────────────────────────────────────────────
function FloatingParticles() {
  const [particles, setParticles] = useState<
    { id: number; x: number; y: number; size: number; duration: number; delay: number; dx: number }[]
  >([]);

  useEffect(() => {
    setParticles(
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 1,
        duration: Math.random() * 20 + 15,
        delay: Math.random() * 10,
        dx: Math.random() * 40 - 20,
      }))
    );
  }, []);

  if (particles.length === 0) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-indigo-400/20"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{
            y: [0, -80, 0],
            x: [0, p.dx, 0],
            opacity: [0, 0.8, 0],
          }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

// ─── Mouse Spotlight ────────────────────────────────────────────────────────────
function MouseSpotlight() {
  const spotlightRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      ref={spotlightRef}
      className="fixed pointer-events-none z-[1] mix-blend-soft-light"
      style={{
        x: springX,
        y: springY,
        translateX: "-50%",
        translateY: "-50%",
        width: 600,
        height: 600,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
      }}
    />
  );
}

// ─── Animated Dot Grid ──────────────────────────────────────────────────────────
function AnimatedGrid() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-[0.03]">
      <svg width="100%" height="100%">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
}

// ─── Typewriter Hook ────────────────────────────────────────────────────────────
function useTypewriter(words: string[], typingSpeed = 100, deletingSpeed = 60, pauseTime = 2000) {
  const [text, setText] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = words[wordIndex];
    let timeout: NodeJS.Timeout;

    if (!isDeleting && text === currentWord) {
      timeout = setTimeout(() => setIsDeleting(true), pauseTime);
    } else if (isDeleting && text === "") {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
    } else {
      timeout = setTimeout(
        () => {
          setText(
            isDeleting
              ? currentWord.substring(0, text.length - 1)
              : currentWord.substring(0, text.length + 1)
          );
        },
        isDeleting ? deletingSpeed : typingSpeed
      );
    }

    return () => clearTimeout(timeout);
  }, [text, wordIndex, isDeleting, words, typingSpeed, deletingSpeed, pauseTime]);

  return text;
}

// ─── Interactive Feature Card with Tilt ─────────────────────────────────────────
function FeatureCard({
  icon,
  title,
  description,
  variants,
  glowColor,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  variants?: Variants;
  glowColor: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setRotateX(((y - centerY) / centerY) * -8);
    setRotateY(((x - centerX) / centerX) * 8);
    setGlowPos({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setRotateX(0);
    setRotateY(0);
    setGlowPos({ x: 50, y: 50 });
  }, []);

  return (
    <motion.div
      ref={cardRef}
      variants={variants}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transition: "transform 0.15s ease-out",
      }}
      className="p-8 rounded-3xl bg-white/[0.03] backdrop-blur-2xl border border-white/[0.06] shadow-2xl shadow-black/30 hover:border-white/15 transition-all duration-300 flex flex-col items-start text-left group relative overflow-hidden cursor-default"
    >
      {/* Mouse-tracking glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(300px circle at ${glowPos.x}% ${glowPos.y}%, ${glowColor}, transparent 70%)`,
        }}
      />
      <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
      <div className="p-4 bg-white/5 border border-white/[0.06] rounded-2xl mb-6 group-hover:scale-110 transition-all duration-300 relative z-10">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3 text-zinc-100 relative z-10">{title}</h3>
      <p className="text-zinc-400 leading-relaxed relative z-10">{description}</p>
    </motion.div>
  );
}

// ─── Animated Tech Badge ────────────────────────────────────────────────────────
function TechBadge({ name, delay = 0 }: { name: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ scale: 1.08, y: -4 }}
      whileTap={{ scale: 0.95 }}
      className="group relative px-6 py-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-zinc-300 font-medium cursor-default flex items-center gap-2.5 overflow-hidden"
    >
      {/* Animated border glow on hover */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-linear-to-r from-indigo-500/20 via-violet-500/20 to-cyan-500/20" />
      <div className="absolute inset-px rounded-[15px] bg-[#0e0e12] z-[1]" />
      <Layers className="w-4 h-4 text-indigo-400 relative z-[2] group-hover:text-indigo-300 transition-colors" />
      <span className="relative z-[2] group-hover:text-white transition-colors">{name}</span>
    </motion.div>
  );
}

// ─── Animated Counter ───────────────────────────────────────────────────────────
function AnimatedStat({ label, endValue, suffix = "" }: { label: string; endValue: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          let start = 0;
          const duration = 2000;
          const step = (timestamp: number) => {
            if (!start) start = timestamp;
            const progress = Math.min((timestamp - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * endValue));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [endValue, hasAnimated]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="text-center"
    >
      <div className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-linear-to-r from-indigo-400 to-cyan-400">
        {count}{suffix}
      </div>
      <div className="text-zinc-400 mt-2 text-sm font-medium">{label}</div>
    </motion.div>
  );
}

// ─── Main Landing Page ──────────────────────────────────────────────────────────
export default function HomeLandingPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const heroWords = useTypewriter(["Collaborate.", "Create.", "Share.", "Build."], 120, 80, 1800);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white overflow-hidden flex flex-col font-sans selection:bg-indigo-500/30 relative">
      <MouseSpotlight />
      <FloatingParticles />
      <AnimatedGrid />

      {/* Background Gradient Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/15 blur-[150px]"
        />
        <motion.div
          animate={{ x: [0, -40, 0], y: [0, 50, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[20%] right-[-10%] w-[40%] h-[60%] rounded-full bg-violet-600/15 blur-[150px]"
        />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-20%] left-[20%] w-[60%] h-[50%] rounded-full bg-cyan-600/15 blur-[150px]"
        />
      </div>

      {/* Header/Nav */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10 relative"
      >
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
            transition={{ duration: 0.5 }}
            className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20"
          >
            <span className="font-bold text-white text-lg">L</span>
          </motion.div>
          <span className="font-bold text-xl tracking-tight text-white/90">LiveDocs</span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium text-zinc-400">
          <Link href="#features" className="hover:text-white transition-colors duration-300 relative group">
            Features
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-500 group-hover:w-full transition-all duration-300" />
          </Link>
          <Link href="#tech" className="hover:text-white transition-colors duration-300 relative group">
            Tech Stack
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-500 group-hover:w-full transition-all duration-300" />
          </Link>
        </nav>
        {session ? (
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
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors hidden sm:block">
              Log in
            </Link>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/sign-up" className="text-sm font-medium bg-white/5 border border-white/10 text-white px-5 py-2.5 rounded-full hover:bg-white/10 transition-all shadow-sm inline-block">
                Sign up
              </Link>
            </motion.div>
          </div>
        )}
      </motion.header>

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
            whileHover={{ scale: 1.05 }}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            <span>Welcome to the future of documentation</span>
          </motion.div>

          <motion.h1
            className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]"
            variants={itemVariants}
          >
            <span className="text-transparent bg-clip-text bg-linear-to-r from-white via-white/90 to-zinc-500">
              Real-time{" "}
            </span>
            <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-violet-400 to-cyan-400">
              {heroWords}
            </span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
              className="text-indigo-400 ml-0.5"
            >
              |
            </motion.span>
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
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center px-8 py-4 text-base rounded-full bg-linear-to-r from-indigo-500 to-violet-600 text-white font-semibold hover:from-indigo-400 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/25 group"
              >
                Get Started for Free
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="#features"
                className="inline-flex items-center justify-center px-8 py-4 text-base rounded-full bg-white/[0.03] text-white font-medium hover:bg-white/[0.08] transition-all border border-white/[0.08] backdrop-blur-md"
              >
                Explore Features
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            className="mt-16 flex items-center justify-center gap-6 sm:gap-8 text-sm text-zinc-400 font-medium flex-wrap"
            variants={itemVariants}
          >
            {["100% Free Forever", "No Hidden Costs", "Open for Everyone"].map((text, i) => (
              <motion.div
                key={text}
                className="flex items-center gap-2"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 + i * 0.2 }}
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                {text}
              </motion.div>
            ))}
          </motion.div>
        </motion.section>



        {/* Features Section */}
        <motion.section
          id="features"
          className="w-full pt-32 relative"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
        >
          {/* Animated Background for Features */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none z-0">
            <motion.div
              animate={{ rotate: [0, 180, 360], scale: [0.8, 1.1, 0.8] }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 m-auto w-[70%] h-[70%] bg-linear-to-tr from-indigo-500/8 via-transparent to-cyan-500/8 blur-[120px] rounded-full"
            />
          </div>

          <motion.div className="text-center mb-16 relative z-10" variants={itemVariants}>
            <motion.span
              className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold tracking-wider uppercase mb-6"
              whileHover={{ scale: 1.05 }}
            >
              Features
            </motion.span>
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-zinc-100">Why choose Live Docs?</h2>
            <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
              Everything you need to manage your documents effectively in one place.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            <FeatureCard
              icon={<Zap className="w-6 h-6 text-yellow-400" />}
              title="Lightning Fast"
              description="Built on modern technologies ensuring your docs load in milliseconds. No more waiting."
              variants={itemVariants}
              glowColor="rgba(250,204,21,0.08)"
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6 text-green-400" />}
              title="Secure & Private"
              description="Your data is encrypted at rest and in transit. We respect your privacy and data ownership."
              variants={itemVariants}
              glowColor="rgba(74,222,128,0.08)"
            />
            <FeatureCard
              icon={<Code className="w-6 h-6 text-cyan-400" />}
              title="Developer Friendly"
              description="Extensible architecture with rich API support for custom workflows and integrations."
              variants={itemVariants}
              glowColor="rgba(34,211,238,0.08)"
            />
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8 relative z-10">
            <FeatureCard
              icon={<Users className="w-6 h-6 text-violet-400" />}
              title="Real-time Collaboration"
              description="Work together with your team in real-time. See live cursors, comments and changes instantly."
              variants={itemVariants}
              glowColor="rgba(167,139,250,0.08)"
            />
            <FeatureCard
              icon={<FileText className="w-6 h-6 text-rose-400" />}
              title="Rich Text Editor"
              description="A powerful Lexical-based editor with formatting, lists, code blocks and markdown support."
              variants={itemVariants}
              glowColor="rgba(251,113,133,0.08)"
            />
            <FeatureCard
              icon={<MousePointerClick className="w-6 h-6 text-amber-400" />}
              title="One-Click Sharing"
              description="Invite collaborators with a single click. Manage permissions and access with ease."
              variants={itemVariants}
              glowColor="rgba(251,191,36,0.08)"
            />
          </div>
        </motion.section>

        {/* Tech Stack Section */}
        <motion.section
          id="tech"
          className="w-full pt-32 pb-12 relative"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
        >
          {/* Animated Background for Tech Stack */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none z-0 flex items-center justify-center">
            <motion.div
              animate={{ y: [0, -30, 0], opacity: [0.3, 0.7, 0.3], scale: [0.9, 1.1, 0.9] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className="w-[80%] md:w-[60%] h-[70%] bg-linear-to-b from-violet-600/10 via-fuchsia-500/5 to-transparent blur-[120px] rounded-full"
            />
          </div>

          <motion.div className="text-center mb-16 relative z-10" variants={itemVariants}>
            <motion.span
              className="inline-block px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold tracking-wider uppercase mb-6"
              whileHover={{ scale: 1.05 }}
            >
              Tech Stack
            </motion.span>
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-zinc-100">Powered by Modern Tech</h2>
            <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
              Built with the latest and greatest tools for a robust, real-time experience.
            </p>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-5 max-w-4xl mx-auto relative z-10">
            {[
              "Next.js", "React 19", "Tailwind CSS v4", "Liveblocks",
              "Lexical Editor", "Better Auth", "MongoDB", "Framer Motion",
            ].map((name, i) => (
              <TechBadge key={name} name={name} delay={i * 0.08} />
            ))}
          </div>
        </motion.section>
      </main>

      <footer className="border-t border-white/5 mt-24 relative z-10 bg-white/[0.01] backdrop-blur-lg">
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
