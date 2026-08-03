import { useState } from 'react';
import { UserPlus, Shield } from 'lucide-react';

interface SearchedUserProps {
    user: {
        _id: string;
        name: string;
        email: string;
        image?: string;
    };
    onInvite: (role: "viewer" | "editor") => void;
    isInviting?: boolean;
    isAlreadyInvited?: boolean;
}

export default function SearchedUser({ user, onInvite, isInviting, isAlreadyInvited }: SearchedUserProps) {
    const [role, setRole] = useState<"viewer" | "editor">("viewer");

    return (
        <div className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300 group mt-4">
            <div className="flex items-center gap-3">
                {user.image ? (
                    <img
                        src={user.image}
                        alt={user.name}
                        width={40}
                        height={40}
                        className="rounded-full object-cover border border-white/20 shadow-sm"
                    />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-linear-to-br from-indigo-500/20 to-purple-500/20 text-indigo-400 flex items-center justify-center font-semibold border border-indigo-500/30 shadow-inner">
                        {user.name?.charAt(0).toUpperCase()}
                    </div>
                )}

                <div className="flex flex-col">
                    <span className="text-sm font-semibold text-zinc-100">{user.name || 'User'}</span>
                    <span className="text-xs text-zinc-400">{user.email}</span>
                </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                <div className="relative">
                    <Shield className="h-3 w-3 absolute left-2 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as "viewer" | "editor")}
                        disabled={isInviting || isAlreadyInvited}
                        className="text-xs pl-6 pr-2 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 border border-zinc-700 capitalize focus:outline-none appearance-none cursor-pointer hover:bg-zinc-700/50 transition-colors disabled:opacity-50"
                    >
                        <option value="viewer">Viewer</option>
                        <option value="editor">Editor</option>
                    </select>
                </div>

                <button
                    onClick={() => onInvite(role)}
                    disabled={isInviting || isAlreadyInvited}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <UserPlus className="h-3.5 w-3.5" />
                    {isAlreadyInvited ? 'Already Invited' : isInviting ? 'Inviting...' : 'Invite'}
                </button>
            </div>
        </div>
    );
}