import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  await dbconnect();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const user = session?.user;

  const resolvedParams = await params;

  const documentId = resolvedParams?.id;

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



  return Response.json({}, {});
}
