import { useEffect, useState, useCallback } from 'react';
import { X, Users, Mail, Loader } from 'lucide-react';
import axios from 'axios';
import SearchedUser from './SearchedUser';
import Collaborators from './Collaborators';
import { toast } from '@/components/ui/toast';

interface InviteProps {
    documentId: string;
    isOpen: boolean;
    onClose: () => void;
}

export default function InviteUsers({ documentId, isOpen, onClose }: InviteProps) {
    const [email, setEmail] = useState('');
    const [searchedUser, setSearchedUser] = useState<any>(null);
    const [isInviting, setIsInviting] = useState(false);
    const [searching, setSearching] = useState(false);
    const [collaborators, setCollaborators] = useState<any[]>([]);
    const [pendingInvites, setPendingInvites] = useState<any[]>([]);
    const [loadingCollaborators, setLoadingCollaborators] = useState(true);

    const fetchCollaborators = useCallback(async () => {
        setLoadingCollaborators(true);
        try {
            const response = await axios.get(`/api/documents/${documentId}/collaborators`);
            setCollaborators(response.data.collaborators);
            setPendingInvites(response.data.pendingInvites || []);
        } catch (error: any) {
            toast.add({
                type: "error",
                description: error.response?.data?.message || "Failed to load collaborators",
            });
        } finally {
            setLoadingCollaborators(false);
        }
    }, [documentId]);

    useEffect(() => {
        if (isOpen) {
            fetchCollaborators();
        }
    }, [isOpen, fetchCollaborators]);

    const searchUser = async () => {
        setSearching(true);
        try {
            const response = await axios.get(`/api/users/search?q=${email}`);
            setSearchedUser(response.data?.user?.[0]);
        } catch (error: any) {
            toast.add({
                type: "error",
                description: error.response?.data?.message || "User not found",
            });
            setSearchedUser(null);
        } finally {
            setSearching(false);
        }
    };

    const handleInvite = async (role: "viewer" | "editor") => {
        if (!searchedUser) return;

        setIsInviting(true);
        try {
            const res = await axios.post(`/api/documents/${documentId}/invite`, {
                email: searchedUser.email,
                role,
            });
            toast.add({ type: "success", description: res.data.message });
            setSearchedUser(null);
            setEmail('');
            fetchCollaborators();
        } catch (error: any) {
            toast.add({
                type: "error",
                description: error.response?.data?.message || "Failed to send invite",
            });
        } finally {
            setIsInviting(false);
        }
    };

    if (!isOpen) return null;

    const isAlreadyInvited = searchedUser 
        ? collaborators.some(c => c.user._id === searchedUser._id) || 
          pendingInvites.some(i => i.receiver === searchedUser._id)
        : false;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#0f111a] border border-white/10 rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-[#050508]">
                    <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-indigo-400" />
                        <h2 className="text-lg font-semibold text-zinc-100">Invite People</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-zinc-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-5 space-y-6">
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                            <Mail className="h-4 w-4 text-zinc-500" />
                            Email address
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="colleague@example.com"
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
                            />
                        </div>
                        <button
                            onClick={searchUser}
                            disabled={searching || !email}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {searching ? <Loader className="h-4 w-4 animate-spin" /> : "Search"}
                        </button>
                    </div>

                    {searchedUser && (
                        <SearchedUser
                            user={searchedUser}
                            isInviting={isInviting}
                            onInvite={handleInvite}
                            isAlreadyInvited={isAlreadyInvited}
                        />
                    )}

                    <div className="h-px bg-white/10 w-full" />

                    <Collaborators
                        documentId={documentId}
                        collaborators={collaborators}
                        setCollaborators={setCollaborators}
                        loading={loadingCollaborators}
                    />
                </div>
            </div>
        </div>
    );
}