"use client"

import DocumentCard from '@/components/dashboard/DocumentCard'
import { authClient } from '@/lib/auth-client';
import { Plus, LayoutGrid, Loader } from 'lucide-react'
import axios from "axios"
import { toast } from '@/components/ui/toast';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export interface DocumentData {
    _id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
    collaborators: {
        role: string;
        user: {
            _id: string;
            name: string;
            image?: string;
        };
    }[];
}

export default function DashboardPage() {


    const { data: session, isPending } = authClient.useSession()

    const [isCreatingDocument, setIsCreatingDocument] = useState(false)

    const [isFeatchingDocument, setIsFetchingDocument] = useState(false)

    const [documents, setDocuments] = useState<DocumentData[]>([])

    const router = useRouter()

    const createDocument = async () => {
        setIsCreatingDocument(true)
        try {
            const response = await axios.post('/api/createDocument');

            toast.add(
                {
                    type: "success",
                    description: response.data.message
                }
            )

            router.push(`/document/${response.data.document._id}`)

        } catch (error: any) {

            console.error('Error creating document:', error);
            toast.add({
                type: "error",
                description: error.response?.data?.message || "Failed to create document"
            })

        }
        finally {
            setIsCreatingDocument(false)
        }
    };

    useEffect(() => {

        const fetchAllDocuments = async () => {
            setIsFetchingDocument(true)
            try {

                const response = await axios.get("/api/getAllDocuments")

                setDocuments(response.data.documents)

            } catch (error: any) {
                console.error('Error fetching document:', error.response?.data?.message);
                toast.add({
                    type: "error",
                    description: error.response?.data?.message || "Failed to fetch all document"
                })

            }
            finally {
                setIsFetchingDocument(false)
            }
        }

        fetchAllDocuments()

    }, [])

    const renameDocument = async (title: string, id: string) => {
        try {
            const response = await axios.patch(`/api/documents/${id}`, { title })

            setDocuments((prev) =>
                prev.map((doc) =>
                    doc._id === id
                        ? { ...doc, title }
                        : doc
                )
            );

            toast.add(
                {
                    type: "success",
                    description: response.data.message
                }
            )
        } catch (error: any) {
            console.log(error)

            toast.add({
                type: "error",
                description: error.response?.data?.message || error.message
            })
        }
    }

    const deleteDocument = async (id: string) => {
        try {
            const response = await axios.delete(`/api/documents/${id}`);

            setDocuments((prev) =>
                prev.filter((doc) => doc._id !== id)
            );

            toast.add({
                type: "success",
                description: response.data.message,
            });

        } catch (error: any) {
            console.error(error);

            toast.add({
                type: "error",
                description:
                    error.response?.data?.message || error.message,
            });

        };
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#050508] selection:bg-indigo-500/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-size-[32px_32px] mask-[radial-gradient(ellipse_80%_80%_at_50%_0%,#000_20%,transparent_100%)] pointer-events-none" />

            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[40%] rounded-full bg-indigo-600/15 blur-[120px] pointer-events-none" />
            <div className="absolute top-[10%] right-[-5%] w-[40%] h-[50%] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
            <div className="absolute top-[20%] left-[40%] w-[30%] h-[30%] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />

            <div className="absolute inset-0 bg-[#050508] mask-[radial-gradient(circle_at_center,transparent_40%,black_150%)] pointer-events-none opacity-80" />

            <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pb-20 pt-10 sm:pt-16 relative z-10">
                <div className="mb-16">
                    <h1 className="text-4xl sm:text-5xl font-semibold text-white tracking-tight mb-3">
                        Good Evening, {session?.user.name}
                    </h1>
                    <p className="text-[17px] text-zinc-400 max-w-2xl">
                        Ready to capture some ideas? Jump back into your recent work or start something entirely new.
                    </p>

                    <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
                        <button
                            onClick={createDocument}
                            className="group flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-white px-6 py-3.5 text-[15px] font-medium text-black hover:bg-zinc-200 transition-all active:scale-[0.98] shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]">
                            {isCreatingDocument ? <Loader className='animate-spin' size={20} /> :
                                <div className='flex gap-1'>
                                    <Plus className="h-5 w-5 transition-transform group-hover:rotate-90" />New Document
                                </div>
                            }
                        </button>
                    </div>
                </div>
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2 text-zinc-400">
                            <LayoutGrid className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-6">
                        {isFeatchingDocument ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="flex flex-col rounded-[24px] border border-white/8 bg-zinc-950/40 p-5 overflow-hidden backdrop-blur-md">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-4 w-full">
                                            <Skeleton className="h-12 w-12 shrink-0 rounded-2xl bg-zinc-800/50" />
                                            <div className="flex flex-col gap-2.5 w-full">
                                                <Skeleton className="h-4 w-3/4 bg-zinc-800/50" />
                                                <Skeleton className="h-3 w-1/2 bg-zinc-800/50" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : documents.map((doc) => (
                            <DocumentCard
                                key={doc._id}
                                id={doc._id}
                                title={doc.title}
                                createdAt={doc.createdAt}
                                updatedAt={doc.updatedAt}
                                collaborators={doc.collaborators}
                                onRename={renameDocument}
                                onDelete={deleteDocument}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}