import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function POST(request: Request): Promise<Response> {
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

    const document = await DocumentModel.create({
      owner: user?.id,
      collaborators: [],
      isPublic: false,
      title: "untitled",
    });


    return Response.json(
        {
           success : true,
           message : "document created",
           document
        },
        {
          status : 201
        }
    )


  } catch (error) {

    console.log(error)

    return Response.json(
      {
        success: false,
        message: "error occured while creating document",
      },
      {
        status: 500,
      },
    );
  }
}
