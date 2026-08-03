import Link from "next/link";

export default function Logo() {
    return (
        <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500 text-white font-bold text-lg shadow-[0_0_15px_-3px_rgba(99,102,241,0.5)] transition-transform group-hover:scale-105">
                L
            </div>
            <span className="text-[16px] font-semibold tracking-tight text-zinc-100 hidden sm:block transition-colors group-hover:text-white">
                LiveDocs
            </span>
        </Link>
    );
}
