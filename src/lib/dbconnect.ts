import mongoose from "mongoose";
import "@/models/user.model";
import "@/models/document.model";
import "@/models/invite.model";


type ConnectionObject = {
    isConnected?: number
}
const connection: ConnectionObject = {}

export async function dbconnect(): Promise<void> {

    if (connection.isConnected) {



        return

    }

    try {

        const db = await mongoose.connect(process.env.MONGODB_URI as string)

        connection.isConnected = db.connections[0].readyState



    }
    catch (error: any) {





        throw new Error("Failed to connect to database");
    }

}