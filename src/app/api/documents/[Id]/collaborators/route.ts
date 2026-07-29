import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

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

    const resolvedParams = await params;

    const documentId = resolvedParams?.Id;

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

    const document = await DocumentModel.findById(documentId).populate("collaborators.user", "name email image").populate("owner", "name email image");;

    if (document?.owner.toString() !== user.id) {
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

    document?.collaborators;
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

    return Response.json(
      {
        success: true,
        message: "collaborators fetched",
        collaborators: document?.collaborators,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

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
