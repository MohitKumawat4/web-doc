"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { Bell, Check, X, Loader2 } from "lucide-react";
import { toast } from "@/components/ui/toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Invite {
  _id: string;
  document: {
    _id: string;
    title: string;
  };
  sender: {
    _id: string;
    name: string;
    email: string;
    image?: string;
  };
  role: "viewer" | "editor";
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

export default function Invites() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const fetchInvites = async () => {
    try {
      const res = await axios.get("/api/getAllInvities?status=pending");
      if (res.data.success) {
        setInvites(res.data.invites || []);
      }
    } catch (error) {
      console.error("Failed to fetch invites", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchInvites();
    }
  }, [isOpen]);

  // Initial fetch
  useEffect(() => {
    fetchInvites();
  }, []);

  const handleAction = async (inviteId: string, action: "accept" | "reject") => {
    setProcessingId(inviteId);
    try {
      const res = await axios.post(`/api/invites/${inviteId}/${action}`);
      if (res.data.success) {
        toast.add({
          type: "success",
          description: `Invitation ${action}ed successfully.`,
        });
        // Remove from list
        setInvites((prev) => prev.filter((inv) => inv._id !== inviteId));
      }
    } catch (error: any) {
      toast.add({
        type: "error",
        description: error.response?.data?.message || `Failed to ${action} invitation.`,
      });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger
        render={
          <button className="relative flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-zinc-100 transition-colors focus:outline-none">
            <Bell className="h-4 w-4" />
            {invites.length > 0 && (
              <span className="absolute top-2 right-2.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500 border border-zinc-950"></span>
              </span>
            )}
          </button>
        }
      />
      <DropdownMenuContent align="end" className="w-80 p-0 border-white/10 bg-[#0f111a] overflow-hidden rounded-xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#050508]">
          <h3 className="font-semibold text-zinc-100">Invitations</h3>
          <span className="text-xs font-medium bg-white/10 text-zinc-300 px-2 py-0.5 rounded-full">
            {invites.length}
          </span>
        </div>
        <div className="max-h-[320px] overflow-y-auto p-1">
          {loading ? (
            <div className="flex items-center justify-center p-6">
              <Loader2 className="h-5 w-5 animate-spin text-zinc-500" />
            </div>
          ) : invites.length === 0 ? (
            <div className="p-6 text-center text-sm text-zinc-500 flex flex-col items-center gap-2">
              <Bell className="h-6 w-6 text-zinc-700 mb-1" />
              No pending invitations
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {invites.map((invite) => (
                <div
                  key={invite._id}
                  className="p-3 rounded-lg border border-transparent hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 overflow-hidden rounded-full border border-white/10 bg-zinc-800 shrink-0">
                      {invite.sender?.image ? (
                        <img
                          src={invite.sender.image}
                          alt={invite.sender.name || "User"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-linear-to-tr from-indigo-500 to-purple-500 text-white font-medium text-xs">
                          {(invite.sender?.name || "U").charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-300 leading-tight">
                        <span className="font-medium text-zinc-100">
                          {invite.sender?.name || "Someone"}
                        </span>{" "}
                        invited you to edit{" "}
                        <span className="font-medium text-zinc-100">
                          {invite.document?.title || "a document"}
                        </span>
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1 capitalize font-medium">
                        Role: {invite.role}
                      </p>

                      <div className="flex items-center gap-2 mt-3">
                        <button
                          disabled={processingId === invite._id}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAction(invite._id, "accept");
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium py-1.5 px-3 rounded-md transition-colors"
                        >
                          {processingId === invite._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          Accept
                        </button>
                        <button
                          disabled={processingId === invite._id}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAction(invite._id, "reject");
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 disabled:opacity-50 text-zinc-300 hover:text-white text-xs font-medium py-1.5 px-3 rounded-md transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
