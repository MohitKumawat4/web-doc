import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import { ThreadModel, CommentModel } from "@/models/comment.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import "@/models/user.model";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ Id: string }> },
): Promise<Response> {
    try {
        await dbconnect();

        const session = await auth.api.getSession({ headers: await headers() });
        const user = session?.user;

        if (!session || !user) {
            return Response.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 },
            );
        }

        const { Id: documentId } = await params;

        const document = await DocumentModel.findById(documentId);
        if (!document) {
            return Response.json(
                { success: false, message: "Document not found" },
                { status: 404 },
            );
        }

        const isOwner = document.owner.toString() === user.id;
        const isCollaborator = document.collaborators.some(
            (c) => c.user.toString() === user.id,
        );

        if (!document.isPublic && !isOwner && !isCollaborator) {
            return Response.json(
                { success: false, message: "Forbidden" },
                { status: 403 },
            );
        }

        // saari threads laao, sorted oldest -> newest
        const threads = await ThreadModel.find({ document: documentId })
            .populate("createdBy", "name image")
            .sort({ createdAt: 1 });

        // har thread ke comments alag se fetch karo aur attach karo
        const threadIds = threads.map((t) => t._id);
        const comments = await CommentModel.find({ thread: { $in: threadIds } })
            .populate("author", "name image")
            .sort({ createdAt: 1 });

        const threadsWithComments = threads.map((thread) => ({
            ...thread.toObject(),
            comments: comments.filter(
                (c) => c.thread.toString() === thread._id.toString(),
            ),
        }));

        return Response.json(
            {
                success: true,
                message: "Threads fetched successfully",
                threads: threadsWithComments,
            },
            { status: 200 },
        );
    } catch (error) {
        console.log("Error while fetching threads: ", error);
        return Response.json(
            { success: false, message: "Error while fetching threads" },
            { status: 500 },
        );
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ Id: string }> },
): Promise<Response> {
    try {
        await dbconnect();

        const session = await auth.api.getSession({ headers: await headers() });
        const user = session?.user;

        if (!session || !user) {
            return Response.json(
                { success: false, message: "Unauthorized access" },
                { status: 401 },
            );
        }

        const { Id: documentId } = await params;
        const { content, anchorId, quotedText } = await request.json();

        if (!content || !content.trim()) {
            return Response.json(
                { success: false, message: "Comment content is required" },
                { status: 400 },
            );
        }

        const document = await DocumentModel.findById(documentId);
        if (!document) {
            return Response.json(
                { success: false, message: "Document not found" },
                { status: 404 },
            );
        }

        const isOwner = document.owner.toString() === user.id;
        const isCollaborator = document.collaborators.some(
            (c) => c.user.toString() === user.id,
        );

        // viewers bhi comment kar sakte hain, sirf editors nahi — access hi zaroori hai
        if (!document.isPublic && !isOwner && !isCollaborator) {
            return Response.json(
                { success: false, message: "Forbidden" },
                { status: 403 },
            );
        }

        // agar anchorId diya hai, toh check karo ki isi anchor pe thread already toh nahi bani
        let thread;
        if (anchorId) {
            thread = await ThreadModel.findOne({ document: documentId, anchorId });
        }

        if (!thread) {
            if (anchorId && !quotedText) {
                return Response.json(
                    { success: false, message: "quotedText is required with anchorId" },
                    { status: 400 },
                );
            }

            thread = await ThreadModel.create({
                document: documentId,
                anchorId: anchorId || undefined,
                quotedText: quotedText || undefined,
                createdBy: user.id,
            });
        }

        const comment = await CommentModel.create({
            thread: thread._id,
            document: documentId,
            author: user.id,
            content,
        });

        const populatedComment = await comment.populate("author", "name image");

        return Response.json(
            {
                success: true,
                message: "Comment added successfully",
                thread,
                comment: populatedComment,
            },
            { status: 201 },
        );
    } catch (error) {
        console.log("Error while creating thread/comment: ", error);
        return Response.json(
            { success: false, message: "Error while adding comment" },
            { status: 500 },
        );
    }
}