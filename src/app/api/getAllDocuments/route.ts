import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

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

    const documents = await DocumentModel.find({
      $or : [
        {
          owner: user?.id
        },
        {
          "collaborators.user" : user?.id
        }
       
      ]
    })
      .select("-content")
      .sort({
        updatedAt: -1,
      });

    if (documents.length === 0) {
      return Response.json(
        {
          success: true,
          message: "No document found",
          documents
        },
        {
          status: 200,
        },
      );
    }

    return Response.json(
      {
        success: true,
        message: "All documents fetched successfully",
        documents,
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
        message: "error occured while featching documents",
      },
      {
        status: 500,
      },
    );
  }
}
