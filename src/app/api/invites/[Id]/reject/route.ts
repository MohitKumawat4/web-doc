import { dbconnect } from "@/lib/dbconnect";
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

    // folder is "[Id]" -> resolved param key is "Id"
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

    invitation.status = "rejected";
    await invitation.save();

    return Response.json(
      {
        success: true,
        message: "Invite rejected successfully",
        invitation,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log("Error while rejecting invite : ", error);

    return Response.json(
      {
        success: false,
        message: "Error while rejecting invite",
      },
      {
        status: 500,
      },
    );
  }
}