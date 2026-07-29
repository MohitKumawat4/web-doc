import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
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

    const document = await DocumentModel.findById({ documentId });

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
    console.log(error);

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
  { params }: { params: Promise<{ id: string }> },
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

    const { id: documentId } = await params;

    const { title, content } = await request.json();

    const updates: Record<string, unknown> = {};

    if (title !== undefined) {
      updates.title = title;
    }

    if (content !== undefined) {
      updates.content = content;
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
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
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
    console.log("Error while deleting document : ", error);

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
