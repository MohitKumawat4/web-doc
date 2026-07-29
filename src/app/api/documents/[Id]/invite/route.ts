import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import InvitationModel from "@/models/invite.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import mongoose from "mongoose";

export async function POST(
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

    const resolvedParams = await params;
    const documentId = resolvedParams?.Id;

    const body = await request.json().catch(() => null);
    const email = body?.email?.trim().toLowerCase();
    const role = body?.role === "editor" ? "editor" : "viewer";

    if (!email) {
      return Response.json(
        {
          success: false,
          message: "Email is required to send an invite",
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
          message: "Document doesn't found",
        },
        {
          status: 404,
        },
      );
    }

    if (document.owner.toString() !== user.id) {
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


    const db = mongoose.connection.db;

    if (!db) {
      throw new Error("Database connection not available");
    }

    const receiver = await db.collection("user").findOne({ email });

    if (!receiver) {
      return Response.json(
        {
          success: false,
          message: "No user found with this email",
        },
        {
          status: 404,
        },
      );
    }

    const receiverId = receiver._id.toString();

    if (receiverId === user.id) {
      return Response.json(
        {
          success: false,
          message: "You can't invite yourself",
        },
        {
          status: 400,
        },
      );
    }

    const alreadyCollaborator = document.collaborators.some(
      (collaborator) => collaborator.user.toString() === receiverId,
    );

    if (alreadyCollaborator) {
      return Response.json(
        {
          success: false,
          message: "This user is already a collaborator on the document",
        },
        {
          status: 409,
        },
      );
    }

    let invitation;

    try {
      invitation = await InvitationModel.create({
        document: documentId,
        sender: user.id,
        receiver: receiverId,
        role,
      });
    } catch (error: any) {
      // Duplicate key error -> a pending invite already exists
      // (enforced by the partial unique index in invite.model.ts)
      if (error?.code === 11000) {
        return Response.json(
          {
            success: false,
            message: "An invite is already pending for this user",
          },
          {
            status: 409,
          },
        );
      }

      throw error;
    }

    return Response.json(
      {
        success: true,
        message: "Invite sent successfully",
        invitation,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.log("Error while sending invite : ", error);

    return Response.json(
      {
        success: false,
        message: "Error while sending invite",
      },
      {
        status: 500,
      },
    );
  }
}
