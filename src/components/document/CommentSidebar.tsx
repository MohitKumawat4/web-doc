import { MessageSquare } from "lucide-react";
import React from "react";
import { useThreads } from "@liveblocks/react/suspense";
import { Thread, Composer } from "@liveblocks/react-ui";

interface CommentSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommentSidebar({
  isOpen,
  onClose,
}: CommentSidebarProps) {
  const { threads } = useThreads();

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-14 bottom-0 w-80 lg:w-96 bg-zinc-950/95 backdrop-blur-xl border-l border-white/10 shadow-2xl flex flex-col z-50 transform transition-transform lb-root lb-dark">
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-zinc-900/50 shrink-0">
        <h3 className="text-sm font-medium text-white flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-indigo-400" />
          Comments
        </h3>
        <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10">
          ✕
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {threads.length === 0 ? (
          <div className="text-center flex flex-col items-center justify-center h-full text-zinc-500">
            <MessageSquare className="h-8 w-8 mb-3 opacity-20" />
            <p className="text-sm">No comments yet.</p>
            <p className="text-xs mt-1">Be the first to share your thoughts!</p>
          </div>
        ) : (
          threads.map((thread) => (
            <Thread
              key={thread.id}
              thread={thread}
              className="mb-4 bg-white/5 border border-white/5 rounded-lg shadow-sm overflow-hidden"
            />
          ))
        )}
      </div>

      <div className="p-4 border-t border-white/10 bg-zinc-900/80 shrink-0">
        <Composer className="bg-black/50 border border-white/10 rounded-lg text-sm text-white focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all overflow-hidden" />
      </div>
    </div>
  );
}
