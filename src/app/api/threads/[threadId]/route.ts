import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import { ThreadModel, CommentModel } from "@/models/comment.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function PATCH(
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
        const { isResolved } = await request.json();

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

        if (!isOwner && !isCollaborator) {
            return Response.json(
                { success: false, message: "Forbidden" },
                { status: 403 },
            );
        }

        thread.isResolved = Boolean(isResolved);
        await thread.save();

        return Response.json(
            { success: true, message: "Thread updated successfully", thread },
            { status: 200 },
        );
    } catch (error) {
        console.log("Error while updating thread: ", error);
        return Response.json(
            { success: false, message: "Error while updating thread" },
            { status: 500 },
        );
    }
}

export async function DELETE(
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
        const isThreadCreator = thread.createdBy.toString() === user.id;

        // sirf document owner ya jisne thread banayi thi wo delete kar sakta hai
        if (!isOwner && !isThreadCreator) {
            return Response.json(
                { success: false, message: "Forbidden" },
                { status: 403 },
            );
        }

        await CommentModel.deleteMany({ thread: threadId });
        await ThreadModel.deleteOne({ _id: threadId });

        return Response.json(
            { success: true, message: "Thread deleted successfully" },
            { status: 200 },
        );
    } catch (error) {
        console.log("Error while deleting thread: ", error);
        return Response.json(
            { success: false, message: "Error while deleting thread" },
            { status: 500 },
        );
    }
}