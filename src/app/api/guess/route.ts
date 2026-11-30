import { NextRequest, NextResponse } from "next/server";
import { guess } from "@/server/game/guess";
import { NoMatchError } from "@/server/shows/getShows";

const POST = async (request: NextRequest) => {
    try {
        const { name } = await request.json()
        if (typeof name !== "string" || !name.trim()) {
            return NextResponse.json({ error: "A show name is required" }, { status: 400 })
        }

        const result = guess(name)

        // strip `day` so a guess never reveals the daily schedule
        const { day: _day, ...show } = result.show
        return NextResponse.json({ result: { ...result, show } })
    } catch (e) {
        if (e instanceof NoMatchError) {
            return NextResponse.json({ error: "No matching show found" }, { status: 404 })
        }

        console.error(e)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export { POST }
