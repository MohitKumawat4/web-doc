"use client";

import { FileText, MoreVertical, Pencil, Trash2, Clock, Check, X } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState, useRef, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";

interface DocumentCardProps {
  id: string;
  title: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  collaborators?: {
    role: string;
    user: {
      _id: string;
      name: string;
      image?: string;
    }
  }[];
  onRename?: (title: string, id: string) => Promise<void> | void;
  onDelete?: (id: string) => void;
}

export default function DocumentCard({
  id,
  title,
  createdAt,
  updatedAt,
  collaborators = [],
  onRename,
  onDelete,
}: DocumentCardProps) {

  // Improved relative date formatting
  const formattedDate = formatDistanceToNow(new Date(updatedAt), { addSuffix: true });

  const [isEditing, setIsEditing] = useState(false);
  const [documentTitle, setDocumentTitle] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleRename = async () => {
    const newTitle = documentTitle.trim();
    if (!newTitle) {
      setDocumentTitle(title);
      setIsEditing(false);
      return;
    }

    if (newTitle !== title) {
      await onRename?.(newTitle, id);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleRename();
    }
    if (e.key === "Escape") {
      setDocumentTitle(title);
      setIsEditing(false);
    }
  };

  return (
    <div className="group relative flex flex-col rounded-[24px] border border-white/5 bg-zinc-950/40 p-5 transition-all duration-500 hover:bg-zinc-900/60 hover:border-white/20 hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)] hover:-translate-y-1 overflow-hidden backdrop-blur-md">
      {/* Subtle top glare effect and gradient glow on hover */}
      <div className="absolute inset-x-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-violet-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center gap-4 w-full mr-2">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 border border-white/5 text-zinc-400 group-hover:bg-gradient-to-br group-hover:from-indigo-500 group-hover:to-violet-600 group-hover:text-white group-hover:border-indigo-400/30 transition-all duration-500 shadow-inner group-hover:shadow-[0_0_20px_-5px_rgba(99,102,241,0.4)]">
            <FileText className="h-5 w-5" />
          </div>
          
          <div className="flex flex-col overflow-hidden w-full">
            {isEditing ? (
              <div className="flex items-center gap-2 w-full">
                <input
                  ref={inputRef}
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  onBlur={handleRename}
                  onKeyDown={handleKeyDown}
                  className="flex-1 bg-zinc-900 border border-indigo-500/50 rounded-lg px-2 py-1 text-[15px] font-medium text-white outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
                />
                <div className="flex items-center gap-1">
                  <button 
                    onMouseDown={(e) => { e.preventDefault(); handleRename(); }}
                    className="p-1 rounded-md bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/40 hover:text-indigo-300 transition-colors"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button 
                    onMouseDown={(e) => { 
                      e.preventDefault(); 
                      setDocumentTitle(title); 
                      setIsEditing(false); 
                    }}
                    className="p-1 rounded-md bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <Link href={`/document/${id}`} className="flex-1 min-w-0">
                <h3 className="truncate text-[16px] font-semibold text-zinc-200 group-hover:text-indigo-100 transition-colors">
                  {documentTitle}
                </h3>
              </Link>
            )}
            <div className="flex items-center gap-1.5 mt-1 text-[13px] text-zinc-500 group-hover:text-zinc-400 transition-colors">
              <Clock className="h-3 w-3" />
              <span className="truncate">Edited {formattedDate}</span>
            </div>
          </div>
        </div>

        {/* Actions Dropdown */}
        <div className="ml-2 shrink-0 flex items-center">
          {/* Collaborators Avatars */}
          {collaborators && collaborators.length > 0 && (
            <div className="hidden sm:flex -space-x-2 mr-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
              {collaborators.slice(0, 3).map((collab, index) => (
                <div key={collab.user?._id || index} className="h-7 w-7 rounded-full border-2 border-zinc-950 bg-zinc-800 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
                  {collab.user?.image ? (
                    <img src={collab.user.image} alt={collab.user.name || "Collaborator"} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-[10px] font-medium text-white">{collab.user?.name?.charAt(0).toUpperCase() || "?"}</span>
                  )}
                </div>
              ))}
              {collaborators.length > 3 && (
                <div className="h-7 w-7 rounded-full border-2 border-zinc-950 bg-zinc-800 flex items-center justify-center shrink-0 z-10 shadow-sm">
                  <span className="text-[10px] font-medium text-white">+{collaborators.length - 3}</span>
                </div>
              )}
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 opacity-0 group-hover:opacity-100 hover:bg-zinc-800 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-zinc-900 border-white/10 text-zinc-200 shadow-2xl shadow-black/80 rounded-xl">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true)
                }}
                className="cursor-pointer gap-2 focus:bg-indigo-500/10 focus:text-indigo-300 rounded-lg m-1"
              >
                <Pencil className="h-4 w-4" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/5 mx-1" />
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(id);
                }}
                className="cursor-pointer gap-2 focus:bg-red-500/10 focus:text-red-400 rounded-lg m-1"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
