import { NextRequest, NextResponse } from "next/server"
import { UsernameInvalidError, PasswordInvalidError } from "@/server/users/loginUser"
import loginUser from "@/server/users/loginUser"
import { createSession } from "@/lib/auth"

const POST = async (request: NextRequest) => {
    try {
        const { username, password } = await request.json()
        const responseData = await loginUser(username, password)

        await createSession(responseData.userId, responseData.username)

        return NextResponse.json({ responseData })
    } catch (e) {
        if (e instanceof UsernameInvalidError || e instanceof PasswordInvalidError) {
            return NextResponse.json(
                { error: "Invalid username or password" },
                { status: 401 }
            )
        }

        console.error(e)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export { POST }