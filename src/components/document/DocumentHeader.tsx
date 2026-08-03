"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { MessageSquare, Users, ChevronLeft, Loader } from "lucide-react";
import axios from "axios";
import { toast } from "@/components/ui/toast";
import Logo from "../Logo";
import CommentSidebar from "./CommentSidebar";
import InviteUsers from "./InviteUsers";

export default function DocumentHeader({ documentId, initialTitle, isOwner }: { documentId: string, initialTitle: string, isOwner: boolean }) {
  const { data: session } = authClient.useSession();
  const [title, setTitle] = useState(initialTitle);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false); ``
  const [isInviteOpen, setIsInviteOpen] = useState(false);


  const [comments, setComments] = useState<{ id: string, text: string, user: string }[]>([]);
  const [newComment, setNewComment] = useState("");

  const handleSaveTitle = async () => {
    setIsEditing(false);
    if (title.trim() === "" || title === initialTitle) {
      setTitle(initialTitle);
      return;
    }

    setIsSaving(true);
    try {
      await axios.patch(`/api/documents/${documentId}`, { title });
      toast.add({ type: "success", description: "Title updated successfully" });
    } catch (error) {
      toast.add({ type: "error", description: "Failed to update title" });
      setTitle(initialTitle);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setComments([...comments, { id: Date.now().toString(), text: newComment, user: session?.user?.name || "Anonymous" }]);
    setNewComment("");
  };

  return (
    <>
      <div className="flex items-center justify-between px-4 py-2 bg-[#050508] border-b border-white/10 shrink-0">
        {/* Left */}
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/dashboard" className="flex items-center justify-center p-2 rounded-full hover:bg-white/5 text-zinc-400 hover:text-white transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <Logo />
        </div>

        {/* Center */}
        <div className="flex items-center justify-center min-w-0 flex-1 px-4">
          {isEditing ? (
            <div className="flex items-center">
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveTitle();
                  if (e.key === "Escape") {
                    setTitle(initialTitle);
                    setIsEditing(false);
                  }
                }}
                className="bg-zinc-900 border border-indigo-500/50 rounded px-2 py-0.5 text-sm font-medium text-white outline-none w-50 sm:w-75"
              />
            </div>
          ) : (
            <div
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 cursor-text hover:bg-white/5 px-2 py-0.5 rounded transition-colors group max-w-50 sm:max-w-100"
            >
              <span className="text-sm font-medium text-zinc-200 truncate">{title}</span>
              {isSaving && <Loader className="h-3 w-3 animate-spin text-zinc-500 shrink-0" />}
            </div>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3 shrink-0">
          {isOwner && <button
            onClick={() => setIsInviteOpen(true)}
            className="hidden sm:flex items-center gap-2 rounded-lg bg-indigo-600/10 px-3 py-1.5 text-sm font-medium text-indigo-400 hover:bg-indigo-600/20 transition-colors border border-indigo-500/20"
          >
            <Users className="h-4 w-4" />
            Invite
          </button>}

          <button
            onClick={() => setIsCommentsOpen(!isCommentsOpen)}
            className={`relative p-2 rounded-full transition-colors ${isCommentsOpen ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
          >
            <MessageSquare className="h-5 w-5" />
            {comments.length > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-500 border border-[#050508]" />
            )}
          </button>

          {session?.user && (
            <div className="h-8 w-8 rounded-full border border-white/10 overflow-hidden shrink-0 ml-1 bg-zinc-800">
              {session.user.image ? (
                <img src={session.user.image} alt={session.user.name} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs font-medium text-white">
                  {session.user.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <CommentSidebar
        isOpen={isCommentsOpen}
        onClose={() => setIsCommentsOpen(false)}
        comments={comments}
        newComment={newComment}
        setNewComment={setNewComment}
        handleAddComment={handleAddComment}
      />

      <InviteUsers isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} documentId={documentId} />
    </>
  );
}
