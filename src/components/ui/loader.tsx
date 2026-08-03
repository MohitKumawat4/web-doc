import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export function Loader({ text = "Loading..." }: { text?: string }) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#050508] relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_0%,#000_20%,transparent_100%)] pointer-events-none" />
            <div className="absolute top-[40%] left-[40%] w-[20%] h-[20%] rounded-full bg-indigo-600/30 blur-[120px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative z-10 flex flex-col items-center gap-6 p-8 rounded-[32px] bg-zinc-900/40 border border-white/5 backdrop-blur-xl shadow-2xl"
            >
                <div className="relative flex items-center justify-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                        className="absolute inset-[-10px] rounded-full border-t-2 border-l-2 border-indigo-500/50 blur-[4px]"
                    />
                    <Loader2 className="w-12 h-12 text-indigo-400 animate-spin" />
                </div>

                <motion.div
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="flex flex-col items-center gap-3 mt-2"
                >
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400 font-medium tracking-wide text-lg">
                        {text}
                    </span>
                    <div className="flex gap-1.5">
                        {[0, 1, 2].map((i) => (
                            <motion.div
                                key={i}
                                animate={{ y: [0, -6, 0], scale: [1, 1.2, 1] }}
                                transition={{
                                    repeat: Infinity,
                                    duration: 1,
                                    delay: i * 0.15,
                                    ease: "easeInOut"
                                }}
                                className="w-1.5 h-1.5 rounded-full bg-indigo-500"
                            />
                        ))}
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}
