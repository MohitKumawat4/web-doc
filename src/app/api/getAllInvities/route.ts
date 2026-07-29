import { dbconnect } from "@/lib/dbconnect";
import InvitationModel from "@/models/invite.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import mongoose from "mongoose";

export async function GET(request: Request): Promise<Response> {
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

    // ?status=pending | accepted | rejected | all  (default: pending)
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "pending";

    const filter: Record<string, unknown> = {
      receiver: user.id,
    };

    if (status !== "all") {
      filter.status = status;
    }

    const invites = await InvitationModel.find(filter)
      .populate("document", "title")
      .populate("sender", "name email image")
      .sort({ createdAt: -1 });

    if (invites.length === 0) {
      return Response.json(
        {
          success: true,
          message: "No invites found",
          invites,
        },
        {
          status: 200,
        },
      );
    }

   
    return Response.json(
      {
        success: true,
        message: "Invites fetched successfully",
        invites
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log("Error while fetching invites : ", error);

    return Response.json(
      {
        success: false,
        message: "Error while fetching invites",
      },
      {
        status: 500,
      },
    );
  }
}