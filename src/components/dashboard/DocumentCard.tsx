"use client";

import { FileText, MoreVertical, Pencil, Trash2, Clock } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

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
  onRename?: (id: string, title: string) => Promise<void> | void;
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

  const formattedDate = new Date(updatedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  const [isEditing, setIsEditing] = useState(false);
  const [documentTitle, setDocumentTitle] = useState(title);

  const handleRename = async () => {
    const newTitle = documentTitle.trim();

    if (!newTitle) {
      setDocumentTitle(title);
      setIsEditing(false);
      return;
    }

    if (newTitle !== title) {
      await onRename?.(title = newTitle, id);
    }

    setIsEditing(false);
  };

  const handleDelete = async () => {

    console.log(id)
    onDelete?.(id)

  }

  return (
    <div className="group relative flex flex-col rounded-[24px] border border-white/8 bg-zinc-950/40 p-5 transition-all duration-300 hover:bg-zinc-900/60 hover:border-white/20 hover:shadow-2xl hover:shadow-black/40 hover:-translate-y-1 overflow-hidden backdrop-blur-md">
      {/* Subtle top glare effect */}
      <div className="absolute inset-x-0 top-0 h-px w-full bg-linear-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 border border-white/5 text-zinc-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-400/30 transition-all duration-300 shadow-inner">
            <FileText className="h-5 w-5" />
          </div>
          <div className="flex flex-col overflow-hidden">
            {isEditing ? (
              <div>
                <input
                  autoFocus
                  value={documentTitle}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  onBlur={handleRename}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleRename();
                    }

                    if (e.key === "Escape") {
                      setDocumentTitle(title);
                      setIsEditing(false);
                    }
                  }}
                  className="bg-transparent outline-none text-[15px] font-medium text-white w-full"
                />
                <button
                  onClick={handleRename}
                  className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setDocumentTitle(title);
                    setIsEditing(false);
                  }}
                  className="rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
                >
                  Cancel
                </button>
              </div>

            ) : (
              <Link href={`/document/${id}`} className="flex-1 min-w-0">
                <h3 className="truncate text-[15px] font-medium text-zinc-200">
                  {documentTitle}
                </h3>
              </Link>
            )}
            <div className="flex items-center gap-1.5 mt-1 text-[13px] text-zinc-500">
              <Clock className="h-3 w-3" />
              <span className="truncate">Edited {formattedDate}</span>
            </div>
          </div>
        </div>


        {/* Actions Dropdown */}
        <div className="ml-3 shrink-0 flex items-center">
          {/* Collaborators Avatars */}
          {collaborators && collaborators.length > 0 && (
            <div className="hidden sm:flex -space-x-2 mr-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {collaborators.slice(0, 3).map((collab, index) => (
                <div key={collab.user?._id || index} className="h-7 w-7 rounded-full border-2 border-zinc-950 bg-zinc-800 overflow-hidden flex items-center justify-center shrink-0">
                  {collab.user?.image ? (
                    <img src={collab.user.image} alt={collab.user.name || "Collaborator"} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-[10px] font-medium text-white">{collab.user?.name?.charAt(0).toUpperCase() || "?"}</span>
                  )}
                </div>
              ))}
              {collaborators.length > 3 && (
                <div className="h-7 w-7 rounded-full border-2 border-zinc-950 bg-zinc-800 flex items-center justify-center shrink-0 z-10">
                  <span className="text-[10px] font-medium text-white">+{collaborators.length - 3}</span>
                </div>
              )}
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 opacity-0 group-hover:opacity-100 hover:bg-white/10 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-white/20">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-zinc-900 border-white/10 text-zinc-200 shadow-xl shadow-black/50">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true)
                }}

                className="cursor-pointer gap-2 focus:bg-white/10 focus:text-white"
              >
                <Pencil className="h-4 w-4" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete();
                }}
                className="cursor-pointer gap-2 focus:bg-red-500/20 focus:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div >
  );
}
