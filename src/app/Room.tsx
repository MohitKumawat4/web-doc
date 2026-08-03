"use client";

import { ReactNode } from "react";
import {
    LiveblocksProvider,
    RoomProvider,
    ClientSideSuspense,
} from "@liveblocks/react/suspense";
import { Loader } from "@/components/ui/loader";

export function Room({ children, roomId }: { children: ReactNode; roomId: string }) {
    return (
        <LiveblocksProvider
            authEndpoint="/api/liveblocks-auth"
            resolveUsers={async ({ userIds }) => {
                const response = await fetch(
                    `/api/users/info?ids=${userIds.join(",")}`
                );
                if (!response.ok) return [];
                return await response.json();
            }}
            resolveMentionSuggestions={async ({ text }) => {
                // Fetch matching users for @mention suggestions
                const response = await fetch(
                    `/api/users/search?q=${encodeURIComponent(text || "")}`
                );
                if (!response.ok) return [];
                const data = await response.json();
                // Return user IDs (better-auth uses _id field)
                return data.user?.map((u: any) => u._id) || [];
            }}
        >
            <RoomProvider id={roomId}>
                <ClientSideSuspense fallback={<Loader />}>
                    {children}
                </ClientSideSuspense>
            </RoomProvider>
        </LiveblocksProvider>
    );
}