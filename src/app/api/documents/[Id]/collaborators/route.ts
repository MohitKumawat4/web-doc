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

    const { Id: documentId } = await params;

    const document = await DocumentModel.findById(documentId)
      .populate("collaborators.user", "name email image")
      .populate("owner", "name email image");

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

    if (document.owner._id.toString() !== user.id) {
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

    const pendingInvites = await InvitationModel.find({ document: documentId, status: "pending" });

    return Response.json(
      {
        success: true,
        message: "Collaborators fetched",
        collaborators: document.collaborators,
        pendingInvites,
      },
      {
        status: 200,
      },
    );
  } catch (error) {


    return Response.json(
      {
        success: false,
        message: "Error occured while fetching collaborators",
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
        { success: false, message: "Unauthorized access" },
        { status: 401 },
      );
    }

    const { Id: documentId } = await params;
    const { userId, role } = await request.json();

    if (!userId || !role) {
      return Response.json(
        { success: false, message: "userId and role are required" },
        { status: 400 },
      );
    }

    if (!["viewer", "editor"].includes(role)) {
      return Response.json(
        { success: false, message: "Role must be 'viewer' or 'editor'" },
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

    if (document.owner.toString() !== session.user.id) {
      return Response.json(
        { success: false, message: "Only the owner can update collaborator roles" },
        { status: 403 },
      );
    }

    const collaborator = document.collaborators.find(
      (c) => c.user.toString() === userId,
    );

    if (!collaborator) {
      return Response.json(
        { success: false, message: "Collaborator not found in this document" },
        { status: 404 },
      );
    }
    if (collaborator.role === role) {
      return Response.json(
        {
          success: false,
          message: "Collaborator already has this role"
        },
        {
          status: 409
        }
      )
    }

    collaborator.role = role;
    await document.save();

    await liveblocks.broadcastEvent(`document::${documentId}`, {
      type: "PERMISSIONS_UPDATED",
      userId,
      newRole: role,
    });

    return Response.json(
      {
        success: true,
        message: "Collaborator role updated successfully",
        document,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error while updating collaborator role:", error);

    return Response.json(
      { success: false, message: "Error while updating collaborator role" },
      { status: 500 },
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

    if (!session || !session.user) {
      return Response.json(
        { success: false, message: "Unauthorized access" },
        { status: 401 },
      );
    }

    const { Id: documentId } = await params;
    const { userId } = await request.json();

    if (!userId) {
      return Response.json(
        { success: false, message: "userId is required" },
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

    const isOwner = document.owner.toString() === session.user.id;
    const isSelf = userId === session.user.id;

    // owner can remove anyone, collaborator can only remove themselves
    if (!isOwner && !isSelf) {
      return Response.json(
        { success: false, message: "You can only remove yourself or be the owner to remove others" },
        { status: 403 },
      );
    }

    const collaboratorIndex = document.collaborators.findIndex(
      (c) => c.user.toString() === userId,
    );

    if (collaboratorIndex === -1) {
      return Response.json(
        { success: false, message: "Collaborator not found in this document" },
        { status: 404 },
      );
    }

    document.collaborators.splice(collaboratorIndex, 1);
    await document.save();

    return Response.json(
      {
        success: true,
        message: "Collaborator removed successfully",
        document,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error while removing collaborator:", error);

    return Response.json(
      { success: false, message: "Error while removing collaborator" },
      { status: 500 },
    );
  }
}
