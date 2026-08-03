import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import { ThreadModel, CommentModel } from "@/models/comment.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import "@/models/user.model";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ threadId: string }> },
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

        const { threadId } = await params;
        const { content } = await request.json();

        if (!content || !content.trim()) {
            return Response.json(
                { success: false, message: "Comment content is required" },
                { status: 400 },
            );
        }

        const thread = await ThreadModel.findById(threadId);
        if (!thread) {
            return Response.json(
                { success: false, message: "Thread not found" },
                { status: 404 },
            );
        }

        const document = await DocumentModel.findById(thread.document);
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

        const comment = await CommentModel.create({
            thread: thread._id,
            document: document._id,
            author: user.id,
            content,
        });

        const populatedComment = await comment.populate("author", "name image");

        return Response.json(
            {
                success: true,
                message: "Reply added successfully",
                comment: populatedComment,
            },
            { status: 201 },
        );
    } catch (error) {
        console.log("Error while adding reply: ", error);
        return Response.json(
            { success: false, message: "Error while adding reply" },
            { status: 500 },
        );
    }
}