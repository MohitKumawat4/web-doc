"use client"

import DocumentCard from '@/components/dashboard/DocumentCard'
import { authClient } from '@/lib/auth-client';
import { Plus, LayoutGrid, Loader, Search, FileText } from 'lucide-react'
import axios from "axios"
import { toast } from '@/components/ui/toast';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence, Variants } from 'framer-motion';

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
    const [isFetchingDocument, setIsFetchingDocument] = useState(true)
    const [documents, setDocuments] = useState<DocumentData[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const router = useRouter()

    const greeting = useMemo(() => {
        const hour = new Date().getHours()
        if (hour < 12) return 'Good Morning'
        if (hour < 18) return 'Good Afternoon'
        return 'Good Evening'
    }, [])

    const filteredDocuments = useMemo(() => {
        if (!searchQuery.trim()) return documents
        return documents.filter(doc => 
            doc.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
    }, [documents, searchQuery])

    const createDocument = async () => {
        setIsCreatingDocument(true)
        try {
            const response = await axios.post('/api/createDocument');
            toast.add({
                type: "success",
                description: response.data.message
            })
            router.push(`/document/${response.data.document._id}`)
        } catch (error: any) {
            console.error('Error creating document:', error);
            toast.add({
                type: "error",
                description: error.response?.data?.message || "Failed to create document"
            })
        } finally {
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
            } finally {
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
                    doc._id === id ? { ...doc, title } : doc
                )
            );
            toast.add({ type: "success", description: response.data.message })
        } catch (error: any) {
            toast.add({
                type: "error",
                description: error.response?.data?.message || error.message
            })
        }
    }

    const deleteDocument = async (id: string) => {
        try {
            const response = await axios.delete(`/api/documents/${id}`);
            setDocuments((prev) => prev.filter((doc) => doc._id !== id));
            toast.add({ type: "success", description: response.data.message });
        } catch (error: any) {
            toast.add({
                type: "error",
                description: error.response?.data?.message || error.message,
            });
        };
    }

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    }

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#050508] selection:bg-indigo-500/30 relative overflow-hidden">
            {/* Background effects */}
            {/* Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_0%,#000_20%,transparent_100%)] pointer-events-none" />
            
            {/* Animated Orbs */}
            <motion.div 
                animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3],
                    x: [0, 250, -100, 0],
                    y: [0, 150, -150, 0]
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-10%] left-[-10%] w-[50%] h-[40%] rounded-full bg-indigo-600 blur-[100px] pointer-events-none" 
            />
            <motion.div 
                animate={{ 
                    scale: [1, 1.5, 1],
                    opacity: [0.2, 0.5, 0.2],
                    x: [0, -300, 150, 0],
                    y: [0, 250, -100, 0]
                }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                className="absolute top-[10%] right-[-10%] w-[40%] h-[50%] rounded-full bg-violet-600 blur-[100px] pointer-events-none" 
            />
            <motion.div 
                animate={{ 
                    scale: [1, 1.3, 1],
                    opacity: [0.2, 0.5, 0.2],
                    x: [0, 350, -250, 0],
                    y: [0, -250, 150, 0]
                }}
                transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-blue-600 blur-[100px] pointer-events-none" 
            />

            {/* Vignette effect */}
            <div className="absolute inset-0 bg-[#050508] [mask-image:radial-gradient(circle_at_center,transparent_30%,black_150%)] pointer-events-none opacity-50" />

            <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pb-20 pt-28 sm:pt-32 relative z-10">
                
                {/* Header Section */}
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6"
                >
                    <div>
                        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400 tracking-tight mb-3">
                            {greeting}, {session?.user?.name ? session.user.name.split(' ')[0] : 'Guest'}
                        </h1>
                        <p className="text-[17px] text-zinc-400 max-w-xl leading-relaxed">
                            Ready to capture some ideas? Jump back into your recent work or start something entirely new.
                        </p>
                    </div>

                    <button
                        onClick={createDocument}
                        disabled={isCreatingDocument}
                        className="group relative flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-indigo-500 to-violet-600 px-6 py-3.5 text-[15px] font-semibold text-white hover:from-indigo-400 hover:to-violet-500 transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_-10px_rgba(99,102,241,0.5)] overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-white/20 translate-y-[-100%] group-hover:translate-y-[100%] transition-transform duration-700 ease-in-out" />
                        {isCreatingDocument ? (
                            <Loader className='animate-spin' size={20} />
                        ) : (
                            <div className='flex gap-2 items-center'>
                                <Plus className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90" />
                                <span>New Document</span>
                            </div>
                        )}
                    </button>
                </motion.div>

                {/* Toolbar */}
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4 bg-zinc-900/30 p-2 sm:p-3 rounded-2xl border border-white/5 backdrop-blur-md"
                >
                    <div className="flex items-center gap-2 text-zinc-400 px-2 w-full sm:w-auto justify-between sm:justify-start">
                        <div className="flex items-center gap-2">
                            <LayoutGrid className="h-4 w-4" />
                            <span className="text-sm font-medium">Recent Documents</span>
                        </div>
                        <span className="text-xs bg-zinc-800/80 px-2 py-1 rounded-full text-zinc-300">
                            {documents.length}
                        </span>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                        <input 
                            type="text" 
                            placeholder="Search documents..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-zinc-950/50 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-zinc-600" 
                        />
                    </div>
                </motion.div>

                {/* Documents Grid */}
                <div className="min-h-[400px]">
                    {isFetchingDocument ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="flex flex-col rounded-[24px] border border-white/5 bg-zinc-950/40 p-5 overflow-hidden backdrop-blur-md animate-pulse">
                                    <div className="flex items-center gap-4">
                                        <Skeleton className="h-12 w-12 shrink-0 rounded-2xl bg-zinc-800/50" />
                                        <div className="flex flex-col gap-2.5 w-full">
                                            <Skeleton className="h-4 w-3/4 bg-zinc-800/50 rounded" />
                                            <Skeleton className="h-3 w-1/2 bg-zinc-800/50 rounded" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredDocuments.length > 0 ? (
                        <motion.div 
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
                        >
                            <AnimatePresence mode="popLayout">
                                {filteredDocuments.map((doc) => (
                                    <motion.div
                                        key={doc._id}
                                        variants={itemVariants}
                                        layout
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                                    >
                                        <DocumentCard
                                            id={doc._id}
                                            title={doc.title}
                                            createdAt={doc.createdAt}
                                            updatedAt={doc.updatedAt}
                                            collaborators={doc.collaborators}
                                            onRename={renameDocument}
                                            onDelete={deleteDocument}
                                        />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </motion.div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center justify-center text-center py-20 px-4 rounded-[32px] border border-dashed border-white/10 bg-zinc-950/20 backdrop-blur-sm"
                        >
                            <div className="h-20 w-20 rounded-full bg-zinc-900/80 flex items-center justify-center mb-6 border border-white/5 shadow-inner">
                                <FileText className="h-10 w-10 text-zinc-500" />
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">
                                {searchQuery ? "No matching documents" : "No documents yet"}
                            </h3>
                            <p className="text-zinc-400 max-w-sm mb-8 text-[15px]">
                                {searchQuery 
                                    ? `We couldn't find any documents matching "${searchQuery}". Try adjusting your search.`
                                    : "Create your first document and start collaborating with your team in real-time."
                                }
                            </p>
                            {!searchQuery && (
                                <button
                                    onClick={createDocument}
                                    className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                                >
                                    <Plus className="h-4 w-4" />
                                    Create a blank document
                                </button>
                            )}
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    )
}