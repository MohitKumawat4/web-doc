"use client";

import { cn } from "@/lib/utils";

interface ToolbarButtonProps {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}

export default function ToolbarButton({
  children,
  active = false,
  onClick,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-md border border-transparent transition-colors text-muted-foreground",
        active
          ? "bg-accent text-accent-foreground border-border"
          : "hover:bg-accent hover:text-accent-foreground"
      )}
    >
      {children}
    </button>
  );
}