import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import InvitationModel from "@/models/invite.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Liveblocks } from "@liveblocks/node";

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ Id: string }> },
): Promise<Response> {
  try {
    await dbconnect();

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const user = session?.user;

    const { Id: documentId } = await params;

    if (!session || !user) {
      return Response.json(
        {
          success: false,
          message: "Unauthorized access",
        },
        {
          status: 401,
        },
      );
    }

    const document = await DocumentModel.findById(documentId);

    if (!document) {
      return Response.json(
        {
          success: false,
          message: "Document not found",
        },
        {
          status: 404,
        },
      );
    }

    const isOwner = document.owner.toString() === session.user.id;

    const isCollaborator = document.collaborators.some(
      (collaborator) => collaborator.user.toString() === session.user.id,
    );

    if (!document.isPublic && !isOwner && !isCollaborator) {
      return Response.json(
        {
          success: false,
          message: "Forbidden",
        },
        {
          status: 403,
        },
      );
    }

    return Response.json(
      {
        success: true,
        message: "Document featched successfully",
        document,
      },
      {
        status: 200,
      },
    );
  } catch (error) {


    return Response.json(
      {
        success: false,
        message: "Error while featching the document",
      },
      {
        status: 500,
      },
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ Id: string }> },
): Promise<Response> {
  try {
    await dbconnect();

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session.user) {
      return Response.json(
        {
          success: false,
          message: "Unauthorized access",
        },
        {
          status: 401,
        },
      );
    }

    const { Id: documentId } = await params;

    const { title } = await request.json();

    const updates: Record<string, unknown> = {};

    if (title !== undefined) {
      updates.title = title;
    }

    if (Object.keys(updates).length === 0) {
      return Response.json(
        {
          success: false,
          message: "No fields provided to update",
        },
        {
          status: 400,
        },
      );
    }

    const document = await DocumentModel.findById(documentId);

    if (!document) {
      return Response.json(
        {
          success: false,
          message: "Document not found",
        },
        {
          status: 404,
        },
      );
    }

    const canEdit =
      document.owner.toString() === session.user.id ||
      document.collaborators.some(
        (collaborator) =>
          collaborator.user.toString() === session.user.id &&
          collaborator.role === "editor",
      );

    if (!canEdit) {
      return Response.json(
        {
          success: false,
          message: "Forbidden",
        },
        {
          status: 403,
        },
      );
    }

    const updatedDocument = await DocumentModel.findByIdAndUpdate(
      documentId,
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    return Response.json(
      {
        success: true,
        message: "Document updated successfully",
        updatedDocument,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        success: false,
        message: "Unable to update the document",
      },
      {
        status: 500,
      },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ Id: string }> },
): Promise<Response> {
  try {
    await dbconnect();

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const user = session?.user;

    const { Id: documentId } = await params;



    if (!session || !user) {
      return Response.json(
        {
          success: false,
          message: "Unauthorized access",
        },
        {
          status: 401,
        },
      );
    }

    const document = await DocumentModel.findById(documentId);

    if (!document) {
      return Response.json(
        {
          success: false,
          message: "Document not found",
        },
        { status: 404 },
      );
    }

    if (document.owner.toString() !== user.id) {
      return Response.json(
        {
          success: false,
          message: "Forbidden",
        },
        { status: 403 },
      );
    }

    await DocumentModel.deleteOne({ _id: documentId });
    await InvitationModel.deleteMany({ document: documentId });

    try {
      await liveblocks.deleteRoom(`document::${documentId}`);
    } catch (liveblocksError) {
      // agar room already exist nahi karta (kabhi collaborate hi nahi hua), ye fail ho sakta hai
      // ise silently ignore karo — MongoDB delete already ho chuka hai, ye critical nahi hai
      console.log("Liveblocks room delete failed (may not exist):", liveblocksError);
    }

    return Response.json(
      {
        success: true,
        message: "Document Deleted",
      },
      {
        status: 200,
      },
    );
  } catch (error) {


    return Response.json(
      {
        success: false,
        message: "Error while deleting document",
      },
      {
        status: 500,
      },
    );
  }
}
