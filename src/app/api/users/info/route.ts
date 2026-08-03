import { dbconnect } from "@/lib/dbconnect";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import UserModel from "@/models/user.model";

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

export async function GET(request: Request): Promise<Response> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session.user) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbconnect();

    const { searchParams } = new URL(request.url);
    const ids = searchParams.get("ids");

    if (!ids) {
      return Response.json(
        { success: false, message: "Missing ids parameter" },
        { status: 400 }
      );
    }

    const userIds = ids.split(",");

    const users = await UserModel.find({
      _id: { $in: userIds },
    }).lean();

    // Return users in the same order as requested IDs
    const userMap = new Map(
      users.map((u: any) => [u._id.toString(), u])
    );

    const result = userIds.map((id) => {
      const user = userMap.get(id);
      if (user) {
        return {
          name: user.name || "Anonymous",
          avatar: user.image || "",
          color: userIdToColor(id),
        };
      }
      return {
        name: "Unknown User",
        avatar: "",
        color: userIdToColor(id),
      };
    });

    return Response.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching user info:", error);
    return Response.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
