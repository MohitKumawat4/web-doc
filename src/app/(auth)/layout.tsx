"use client";

import { motion } from "framer-motion";
import { FileText, Users, Sparkles, Lock, PenTool } from "lucide-react";
import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col lg:flex-row overflow-hidden font-sans selection:bg-indigo-500/30">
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

      {/* Left Side - Hero Section */}
      <div className="relative z-10 w-full lg:w-[58%] xl:w-[50%] p-6 lg:p-10 xl:p-14 flex-col justify-center hidden lg:flex  bg-white/2 backdrop-blur-3xl">
        <div className="max-w-2xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center gap-3 mb-8"
          >
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <FileText className="text-white w-5 h-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white/90">
              LiveDocs
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-3xl xl:text-5xl font-bold leading-[1.1] tracking-tight mb-4 text-transparent bg-clip-text bg-linear-to-r from-white via-white/90 to-white/60">
              Collaborate.
              <br />
              Create.
              <br />
              Write Together.
            </h1>
            <p className="text-base text-zinc-400 mb-8 max-w-xl leading-relaxed">
              LiveDocs lets teams write, edit and collaborate on documents in
              real-time.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="grid grid-cols-2 gap-4 max-w-2xl"
          >
            {[
              {
                icon: "⚡",
                title: "Real-time Collaboration",
                desc: "Work together flawlessly.",
              },
              {
                icon: "🤖",
                title: "AI Assistant",
                desc: "Write faster, think bigger.",
              },
              {
                icon: "🔒",
                title: "Secure Sharing",
                desc: "Enterprise-grade security.",
              },
              {
                icon: "📄",
                title: "Rich Text Editing",
                desc: "Powerful formatting tools.",
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="group p-4 rounded-2xl bg-white/3 border border-white/5 hover:bg-white/5 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-3 group-hover:bg-indigo-500/20 transition-colors text-lg">
                  {feature.icon}
                </div>
                <h3 className="text-sm font-semibold text-zinc-200 mb-1">
                  {feature.title}
                </h3>
                <p className="text-xs text-zinc-500">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right Side - Auth Section */}
      <div className="relative z-10 w-full lg:w-[42%] xl:w-[50%] flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-white/2 backdrop-blur-3xl">

        {children}
      </div>
    </div>
  );
}
