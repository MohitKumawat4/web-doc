"use client";

import { motion, px } from "framer-motion";
import { Mail, LockKeyhole, ArrowRight, FileText, Users, User, Loader } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  signUpSchema,
  type SignUpSchema,
} from "@/schemas/auth";
import InputField from "@/components/InputField";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

export default function SignUp() {
  const [isHovered, setIsHovered] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();


  const form = useForm<SignUpSchema>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: ""
    }
  })

  const onSubmit = async (info: SignUpSchema) => {

    setIsSubmitting(true)
    console.log("Sunbmit")
    try {
      const { data, error } = await authClient.signUp.email({
        name: info.name,
        email: info.email,
        password: info.password,
      });

      console.log(data)

      if (error) {
        console.log(error.message);
        return;
      }

      toast.add({
        type: "success",
        description: "User Registered",
      }
      )
      router.replace("/dashboard");

    } catch (error) {
      console.error(error);
    }
    finally {
      setIsSubmitting(false)
    }

  }

  const handleGoogleAuth = async () => {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
      className="w-full max-w-120"
    >
      {/* Mobile Logo - Only visible on small screens */}
      <div className="md:hidden flex items-center gap-3 mb-10 justify-center">
        <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <FileText className="text-white w-5 h-5" />
        </div>
        <span className="text-2xl font-bold tracking-tight text-white/90">LiveDocs</span>
      </div>

      <div className="bg-zinc-900/50 backdrop-blur-2xl border border-white/8 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-black/50 relative overflow-hidden">
        {/* Subtle inner glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-linear-to-r from-transparent via-indigo-500/50 to-transparent" />

        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold mb-2 text-zinc-100">
            Create an account
          </h2>
          <p className="text-zinc-400 text-sm">
            Enter your details to get started with LiveDocs
          </p>
        </div>

        <div className="flex flex-col gap-4 mb-8">
          <button
            onClick={handleGoogleAuth}
            className="flex w-full items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/3 border border-white/5 hover:bg-white/8 transition-all text-sm font-medium hover:border-white/10 active:scale-[0.98] text-zinc-200">
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>
        </div>

        <div className="relative flex items-center py-2 mb-8">
          <div className="grow border-t border-white/8"></div>
          <span className="shrink-0 mx-4 text-xs text-zinc-500 uppercase tracking-wider">
            Or continue with email
          </span>
          <div className="grow border-t border-white/8"></div>
        </div>

        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-1.5">
            <InputField
              name="name"
              label="Full Name"
              type="text"
              placeholder="Rohan Sharma"
              leftIcon={User}
              register={form.register}
              errors={form.formState.errors}
            />
          </div>

          <div className="space-y-1.5">
            <InputField
              name="email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              leftIcon={Mail}
              register={form.register}
              errors={form.formState.errors}
            />
          </div>

          <div className="space-y-1.5">
            <InputField
              name="password"
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={LockKeyhole}
              register={form.register}
              errors={form.formState.errors}
            />
          </div>

          <motion.button
            disabled={isSubmitting}
            type="submit"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className={`w-full mt-6 py-3 px-4 bg-linear-to-r
               from-indigo-500 to-violet-600 
               hover:from-indigo-400 hover:to-violet-500 
               text-white rounded-xl font-medium text-sm flex 
               items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 
               transition-all `}
          >
            Create Account
            <motion.div
              animate={{ x: isHovered ? 4 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ArrowRight className="w-4 h-4" />
            </motion.div>
            {isSubmitting && <Loader width={19} height={19} className="animate-spin" />}
          </motion.button>
        </form>

        <div className="mt-8 text-center text-sm text-zinc-500">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="text-white hover:text-indigo-400 font-medium transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-6 text-xs text-zinc-600">
        <Link href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</Link>
        <Link href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</Link>
        <Link href="#" className="hover:text-zinc-300 transition-colors">Contact Support</Link>
      </div>
    </motion.div >
  );
}