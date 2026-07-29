import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import InvitationModel from "@/models/invite.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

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
    const invitationId = resolvedParams?.Id;

    const invitation = await InvitationModel.findById(invitationId);

    if (!invitation) {
      return Response.json(
        {
          success: false,
          message: "Invite doesn't found",
        },
        {
          status: 404,
        },
      );
    }

    if (invitation.receiver.toString() !== user.id) {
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

    if (invitation.status !== "pending") {
      return Response.json(
        {
          success: false,
          message: `This invite is already ${invitation.status}`,
        },
        {
          status: 400,
        },
      );
    }

    const document = await DocumentModel.findById(invitation.document);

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

    const alreadyCollaborator = document.collaborators.some(
      (collaborator : any) => collaborator.user.toString() === user.id,
    );

    if (!alreadyCollaborator) {
      document.collaborators.push({
        user: invitation.receiver,
        role: invitation.role,
      });

      await document.save();
    }

    invitation.status = "accepted";
    await invitation.save();

    return Response.json(
      {
        success: true,
        message: "Invite accepted successfully",
        invitation,
        document,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log("Error while accepting invite : ", error);

    return Response.json(
      {
        success: false,
        message: "Error while accepting invite",
      },
      {
        status: 500,
      },
    );
  }
}
