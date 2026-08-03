"use client";

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Shield, Trash2, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/toast';

interface Collaborator {
    user: {
        _id: string;
        name: string;
        email: string;
        image?: string;
    };
    role: "viewer" | "editor";
}

interface CollaboratorsProps {
    documentId: string;
    refreshKey?: number;   // parent se badalne pe refetch trigger hoga
}

export default function Collaborators({ documentId, refreshKey }: CollaboratorsProps) {
    const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [removingId, setRemovingId] = useState<string | null>(null);

    const fetchCollaborators = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`/api/documents/${documentId}/collaborators`);
            setCollaborators(response.data.collaborators);
        } catch (error: any) {
            toast.add({
                type: "error",
                description: error.response?.data?.message || "Failed to load collaborators",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCollaborators();
    }, [documentId, refreshKey]);

    const handleRoleChange = async (userId: string, newRole: "viewer" | "editor") => {
        setUpdatingId(userId);
        try {
            await axios.patch(`/api/documents/${documentId}/collaborators`, {
                userId,
                role: newRole,
            });
            setCollaborators((prev) =>
                prev.map((c) => (c.user._id === userId ? { ...c, role: newRole } : c))
            );
            toast.add({ type: "success", description: "Role updated" });
        } catch (error: any) {
            toast.add({
                type: "error",
                description: error.response?.data?.message || "Failed to update role",
            });
        } finally {
            setUpdatingId(null);
        }
    };

    const handleRemove = async (userId: string) => {
        setRemovingId(userId);
        try {
            await axios.delete(`/api/documents/${documentId}/collaborators`, {
                data: { userId },   // axios DELETE mein body 'data' key se jaata hai
            });
            setCollaborators((prev) => prev.filter((c) => c.user._id !== userId));
            toast.add({ type: "success", description: "Collaborator removed" });
        } catch (error: any) {
            toast.add({
                type: "error",
                description: error.response?.data?.message || "Failed to remove collaborator",
            });
        } finally {
            setRemovingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-zinc-500" />
            </div>
        );
    }

    if (collaborators.length === 0) {
        return (
            <div className="text-center py-4 text-sm text-zinc-500">
                No collaborators yet.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                Already invited ({collaborators.length})
            </h3>
            <div className="space-y-3 max-h-52 overflow-y-auto pr-2 custom-scrollbar">
                {collaborators.map((collaborator) => (
                    <div key={collaborator.user._id} className="flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                            {collaborator.user.image ? (
                                <img
                                    src={collaborator.user.image}
                                    alt={collaborator.user.name}
                                    width={32}
                                    height={32}
                                    className="rounded-full object-cover border border-white/10"
                                />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-linear-to-br from-indigo-500/20 to-purple-500/20 text-indigo-400 flex items-center justify-center font-semibold text-xs border border-indigo-500/30">
                                    {collaborator.user.name?.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-zinc-200">{collaborator.user.name}</span>
                                <span className="text-xs text-zinc-500">{collaborator.user.email}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {updatingId === collaborator.user._id || removingId === collaborator.user._id ? (
                                <Loader2 className="h-4 w-4 animate-spin text-zinc-400 mr-2" />
                            ) : (
                                <>
                                    <div className="relative">
                                        <Shield className="h-3 w-3 absolute left-2 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                                        <select
                                            value={collaborator.role}
                                            onChange={(e) =>
                                                handleRoleChange(collaborator.user._id, e.target.value as "viewer" | "editor")
                                            }
                                            className="text-xs pl-6 pr-2 py-1.5 rounded-lg bg-zinc-800/50 text-zinc-300 border border-zinc-700/50 capitalize focus:outline-none appearance-none cursor-pointer hover:bg-zinc-700/50 transition-colors"
                                        >
                                            <option value="viewer">Viewer</option>
                                            <option value="editor">Editor</option>
                                        </select>
                                    </div>
                                    <button
                                        onClick={() => handleRemove(collaborator.user._id)}
                                        className="text-zinc-500 hover:text-red-400 p-1.5 rounded-md hover:bg-red-400/10 transition-colors opacity-0 group-hover:opacity-100"
                                        title="Remove collaborator"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}