"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import Editor from "@/components/editor/Editor";
import DocumentHeader from "@/components/document/DocumentHeader";
import { authClient } from "@/lib/auth-client";
import { Loader } from "lucide-react";

interface Collaborator {
    user: string | { _id: string };   // populate hua ho ya na ho, dono handle karo
    role: "viewer" | "editor";
}

interface Document {
    _id: string;
    title: string;
    owner: string | { _id: string };
    collaborators: Collaborator[];
}

export default function DocumentPage() {
    const { documentId } = useParams<{ documentId: string }>();
    const { data: session } = authClient.useSession();

    const [document, setDocument] = useState<Document | null>(null);
    const [initialContent, setInitialContent] = useState<string>("");
    const [refetchTrigger, setRefetchTrigger] = useState(0);

    useEffect(() => {
        const getDocument = async () => {
            try {
                const res = await axios.get(`/api/documents/${documentId}`);
                setDocument(res.data.document);
                setInitialContent(res.data.document.content);
            } catch (error) {
                console.error(error);
            }
        };

        if (documentId) {
            getDocument();
        }
    }, [documentId]);

    if (!document || !session?.user) {
        return (
            <div className="flex justify-center items-center animate-spin h-dvh overflow-hidden">
                <Loader size={32} />
            </div>
        );
    }

    // owner id nikaalo — chahe populate hua ho (object) ya na hua ho (plain string)
    const ownerId =
        typeof document.owner === "string" ? document.owner : document.owner._id;

    const isOwner = ownerId === session.user.id;

    const currentCollaborator = document.collaborators.find((c) => {
        const collaboratorUserId = typeof c.user === "string" ? c.user : c.user._id;
        return collaboratorUserId === session.user.id;
    });

    const userRole: "owner" | "editor" | "viewer" = isOwner
        ? "owner"
        : currentCollaborator?.role ?? "viewer";

    const isReadOnly = userRole === "viewer";

    return (
        <div className="flex flex-col h-dvh overflow-hidden bg-background">
            <DocumentHeader
                documentId={documentId}
                initialTitle={document.title}
                isOwner={isOwner}
            />

            <div className="flex flex-1 overflow-hidden relative">
                <div className="flex-1 overflow-hidden relative">
                    <Editor
                        documentId={documentId}
                        initialContent={initialContent}
                        isReadOnly={isReadOnly}
                        onThreadCreated={() => setRefetchTrigger((v) => v + 1)}
                    />
                </div>
            </div>
        </div>
    );
}