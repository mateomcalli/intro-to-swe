import { cookies } from "next/headers"
import "server-only";
import { SignJWT, jwtVerify } from "jose";

const secret = process.env.SESSION_SECRET;
if (!secret) {
    throw new Error("SESSION_SECRET is not configured");
}
const encodedKey = new TextEncoder().encode(secret);


export async function createSession(userId: string, username: string) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
    const session = await new SignJWT({ userId, username })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(expiresAt)
        .sign(encodedKey);
    const cookieStore = await cookies();
    cookieStore.set("session", session,{
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        expires: expiresAt,
        sameSite: "lax",
        path: "/",
    });
}

export async function getSession() {
    const cookieStore = await cookies();
    const session = cookieStore.get("session")?.value; 
    if(!session) {
        return null;
    }
    try{
        const { payload } = await jwtVerify(session, encodedKey, {
            algorithms: ["HS256"],
        });
        if(typeof payload.userId !== "string" || typeof payload.username !== "string") {
            return null;
        }
        return {userId: payload.userId, username: payload.username};
    } catch{
        return null;
    }
}

export async function deleteSession() {
    const cookieStore = await cookies();
    cookieStore.delete("session");
}
