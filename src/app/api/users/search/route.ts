import UserModel from "@/models/user.model";
import { dbconnect } from "@/lib/dbconnect";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET(request: Request): Promise<Response> {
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

        const { searchParams } = new URL(request.url);
        const query = searchParams.get("q");

        // If no query or empty string, return all users (needed for @mention popup)
        let users;
        if (!query || query.trim() === "") {
            users = await UserModel.find({}).select("_id name email image").lean();
        } else {
            users = await UserModel.find({
                $or: [
                    { email: { $regex: query, $options: "i" } },
                    { name: { $regex: query, $options: "i" } },
                ],
            }).select("_id name email image").lean();
        }

        return Response.json(
            {
                success: true,
                message: "Users fetched",
                user: users,
            },
            {
                status: 200,
            },
        );
    } catch (error) {
        console.error("User search error:", error);
        return Response.json(
            {
                success: false,
                message: "Internal Server Error",
            },
            {
                status: 500,
            },
        );
    }
}