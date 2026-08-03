import { MessageSquare } from "lucide-react";
import React from "react";

export interface Comment {
  id: string;
  text: string;
  user: string;
}

interface CommentSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  comments: Comment[];
  newComment: string;
  setNewComment: (val: string) => void;
  handleAddComment: (e: React.FormEvent) => void;
}

export default function CommentSidebar({
  isOpen,
  onClose,
  comments,
  newComment,
  setNewComment,
  handleAddComment,
}: CommentSidebarProps) {
  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-14 bottom-0 w-80 bg-zinc-950/95 backdrop-blur-xl border-l border-white/10 shadow-2xl flex flex-col z-50 transform transition-transform">
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-zinc-900/50">
        <h3 className="text-sm font-medium text-white flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-indigo-400" />
          Comments
        </h3>
        <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10">
          ✕
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {comments.length === 0 ? (
          <div className="text-center flex flex-col items-center justify-center h-full text-zinc-500">
            <MessageSquare className="h-8 w-8 mb-3 opacity-20" />
            <p className="text-sm">No comments yet.</p>
            <p className="text-xs mt-1">Be the first to share your thoughts!</p>
          </div>
        ) : (
          comments.map(c => (
            <div key={c.id} className="bg-white/5 border border-white/5 rounded-lg p-3 shadow-sm">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="h-5 w-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px] font-bold text-indigo-300">
                  {c.user.charAt(0).toUpperCase()}
                </div>
                <div className="text-xs font-medium text-zinc-300">{c.user}</div>
              </div>
              <div className="text-sm text-zinc-100 pl-7">{c.text}</div>
            </div>
          ))
        )}
      </div>
      <div className="p-4 border-t border-white/10 bg-zinc-900/80">
        <form onSubmit={handleAddComment} className="flex gap-2 relative">
          <input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 bg-black/50 border border-white/10 rounded-full pl-4 pr-12 py-2 text-sm text-white outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
          />
          <button
            type="submit"
            disabled={!newComment.trim()}
            className="absolute right-1 top-1 bottom-1 bg-indigo-600 text-white rounded-full px-3 text-xs font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
          >
            Post
          </button>
        </form>
      </div>
    </div>
  );
}
