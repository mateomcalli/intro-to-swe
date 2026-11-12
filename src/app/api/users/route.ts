import { NextResponse, NextRequest } from "next/server";
import { User } from "@/server/db/schema/user";
import { randomUUID } from "crypto";
import getAllUsers from "@/server/db/users/getAllUsers";
import createUser from "@/server/db/users/createUser";
import { UsernameTakenError } from "@/server/db/users/createUser";
import rateLimit from "@/lib/rateLimit";

const GET = async () => {
    try {
        const allUsers = await getAllUsers()
        return NextResponse.json({ allUsers })
    } catch (e) {
        console.error(e)
        return NextResponse.json(
          { error: `Internal Server Error on GET` }, 
          { status: 500 }
        )
    }
}

/*
export interface User {
    userId: number;
    username: string;
    password: string;
    gamesPlayed: number;
    gamesWon: number;
    adminStatus: boolean;
}
*/

const POST = async (request: NextRequest) => {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown"
    if (!rateLimit(ip)) {
        return NextResponse.json(
            { error: "Too many requests." },
            { status: 429 }
        )
    }

    try {
        const { username, password } = await request.json()

        const userData: User = {
            userId: randomUUID(),
            username,
            password,        // needs to be hashed at DB level
            gamesPlayed: 0,
            gamesWon: 0,
            adminStatus: false,
        };

        const responseData = await createUser(userData)
        return NextResponse.json({ responseData })
    } catch (e) {
        if (e instanceof UsernameTakenError) {
            return NextResponse.json(
                { error: `Username already taken` },
                { status: 409 }
            )
        }

        console.error(e)

        return NextResponse.json(
            { error: `Internal Server Error on POST` }, 
            { status: 500 }
        )
    }
}

export { GET, POST }