// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
    try {

        const response = await fetch(new URL("/api/auth/get-session", request.url), {
            headers: {

                cookie: request.headers.get("cookie") || "",
            },
        });


        const session = await response.json();


        if (!session) {
            return NextResponse.redirect(new URL("/sign-in", request.url));
        }


        return NextResponse.next();

    } catch (error) {

        return NextResponse.redirect(new URL("/sign-in", request.url));
    }
}


export const config = {
    matcher: [
        "/dashboard/:path*",
        "/document/:path*"
    ],
};