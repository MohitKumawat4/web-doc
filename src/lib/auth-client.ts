// lib/auth-client.ts
import { createAuthClient } from "better-auth/react"; // agar React use kar rahe ho

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL, // apne app ka URL dalo
});