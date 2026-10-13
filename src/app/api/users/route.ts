import { NextResponse, NextRequest } from "next/server";
import { User } from "@/server/db/schema/user";
import { randomUUID } from "crypto";
import getUsers from "@/server/db/users/getUsers";
import createUser from "@/server/db/users/createUser";

// REST API route handler placeholder
const GET = async () => {
    try {
        const allUsers = await getUsers()
        return NextResponse.json({ allUsers })
    } catch (e) {
        console.error(e)
        return NextResponse.json(
          { error: `Internal Server Error on GET: ${String(e)}` }, 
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
        console.error(e)
        return NextResponse.json(
            { error: `Internal Server Error on POST: ${String(e)}` }, 
            { status: 500 }
        )
    }
}

export { GET, POST }