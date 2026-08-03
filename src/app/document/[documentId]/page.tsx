"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";

import Editor from "@/components/editor/Editor";
import DocumentHeader from "@/components/document/DocumentHeader";
import { Loader } from "lucide-react";


interface Document {
    _id: string;
    title: string;
}

export default function DocumentPage() {
    const { documentId } = useParams<{ documentId: string }>();

    const [document, setDocument] = useState<Document | null>(null);

    const [initialContent, setInitialContent] = useState<string>("");

    useEffect(() => {
        const getDocument = async () => {
            try {
                const res = await axios.get(`/api/documents/${documentId}`);
                setDocument(res.data.document);
                setInitialContent(res.data.document.content)
                console.log(res.data.document.content)
            } catch (error) {
                console.error(error);
            }
        };

        if (documentId) {
            getDocument();
        }
    }, [documentId]);

    if (!document) {
        return <div className="flex justify-center items-center animate-spin h-screen overflow-hidden"><Loader size={32} /></div>;
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-background">
            <DocumentHeader
                documentId={documentId}
                initialTitle={document.title}
            />

            <div className="flex flex-1 overflow-hidden relative">
                <div className="flex-1 overflow-hidden relative">
                    <Editor documentId={documentId} initialContent={initialContent} />
                </div>
            </div>
        </div>
    );
}