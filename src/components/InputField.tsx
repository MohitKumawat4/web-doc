"use client";

import {
    FieldValues,
    Path,
    UseFormRegister,
    FieldErrors,
} from "react-hook-form";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { InputHTMLAttributes } from "react";

interface InputFieldProps<T extends FieldValues>
    extends InputHTMLAttributes<HTMLInputElement> {
    name: Path<T>;
    label?: string;
    register: UseFormRegister<T>;
    errors: FieldErrors<T>;
    leftIcon?: LucideIcon;
    className?: string;
}

export default function InputField<T extends FieldValues>({
    name,
    label,
    register,
    errors,
    leftIcon: Icon,
    className,
    ...props
}: InputFieldProps<T>) {
    const error = errors[name];

    return (
        <div className="space-y-1.5">
            {label && (
                <label className="ml-1 text-xs font-medium text-zinc-400">
                    {label}
                </label>
            )}

            <div className="relative group">
                {Icon && (
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Icon className="h-4 w-4 group-focus-within:text-indigo-400 transition-colors" />
                    </div>
                )}

                <input
                    {...register(name)}
                    {...props}
                    className={cn(
                        "w-full py-3 pr-4 rounded-xl bg-white/3 border text-sm text-zinc-200 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50",
                        Icon ? "pl-10" : "pl-4",
                        error &&
                        "focus:border-red-500 focus:ring-red-500/30",
                        className
                    )}
                />
            </div>

            {error && (
                <p className="ml-1 text-xs text-red-400">
                    {String(error.message)}
                </p>
            )}
        </div>
    );
}