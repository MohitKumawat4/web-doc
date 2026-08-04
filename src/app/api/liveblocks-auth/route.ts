import { Liveblocks } from "@liveblocks/node";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { dbconnect } from "@/lib/dbconnect";
import DocumentModel from "@/models/document.model";

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

// Generate a consistent color from a user ID
function userIdToColor(userId: string): string {
  const colors = [
    "#E57373", "#F06292", "#BA68C8", "#9575CD",
    "#7986CB", "#64B5F6", "#4FC3F7", "#4DD0E1",
    "#4DB6AC", "#81C784", "#AED581", "#FFD54F",
    "#FFB74D", "#FF8A65", "#A1887F", "#90A4AE",
  ];
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export async function POST(request: Request) {
  try {

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session.user) {
      return Response.json({ message: "Unauthorized", success: false }, { status: 401 });
    }

    const user = session.user;

    const { room } = await request.json();

    const liveblocksSession = liveblocks.prepareSession(user.id, {
      userInfo: {
        name: user.name || "Anonymous",
        avatar: user.image || "",
        color: userIdToColor(user.id),
      },
    });

    if (room && room.startsWith("document::")) {
      const documentId = room.replace("document::", "");

      await dbconnect();
      const document = await DocumentModel.findById(documentId).lean();
      if (document) {
        const ownerId = document.owner.toString();
        const isOwner = ownerId === user.id;
        const collaborator = document.collaborators.find(
          (c: any) => c.user.toString() === user.id
        );

        if (isOwner || collaborator?.role === "editor") {
          liveblocksSession.allow(room, ["room:write"]);
        } else if (collaborator?.role === "viewer") {
          liveblocksSession.allow(room, ["room:read", "room:presence:write"]);
        } else {
          return new Response("Forbidden", { status: 403 });
        }
      } else {
        return new Response("Document not found", { status: 404 });
      }
    }


    const { status, body } = await liveblocksSession.authorize();
    return new Response(body, { status });
  } catch (error) {
    console.error("Liveblocks auth error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
