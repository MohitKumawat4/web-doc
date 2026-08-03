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

        const { searchParams } = new URL(request.url)

        const query = searchParams.get("q")

        if (!query) {

            return Response.json(
                {
                    success: false,
                    messaage: "no query found"
                },
                {
                    status: 400
                }
            )
        }

        const user = await UserModel.find({
            email: { $regex: query, $options: "i" }
        })


        if (!user) {
            return Response.json({
                success: false,
                message: "User not found"
            },
                {
                    status: 404
                }
            )
        }

        return Response.json({
            success: true,
            message: "user fetched",
            user
        },
            {
                status: 200
            }
        )
    } catch (error) {
        return Response.json({
            success: true,
            message: "user fetched"
        },
            {
                status: 200
            }
        )
    }

}