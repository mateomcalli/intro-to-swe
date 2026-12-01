import { NextRequest, NextResponse } from "next/server";
import { getMultipleChoiceOptions } from "@/server/game/multipleChoice";
import { getShowByName, NoMatchError } from "@/server/shows/getShows";

const POST = async (request: NextRequest) => {
    try {
        const { guessedIds } = await request.json()
        if (!Array.isArray(guessedIds) || guessedIds.length !== 8 || !guessedIds.every((id) => typeof id === "string")) {
            return NextResponse.json({ error: "Eight show IDs are required" }, { status: 400 })
        }

        const guessedShows = guessedIds.map((id) => getShowByName(id))
        if(new Set(guessedShows.map((show) => show.id)).size !== 8) {
            return NextResponse.json({ error: "All 8 guessed shows must be unique" }, { status: 400 })
        }

        const options = getMultipleChoiceOptions(guessedShows);
        return NextResponse.json({ options })
    } catch (e) {
        if (e instanceof NoMatchError) {
            return NextResponse.json({ error: "No matching show found" }, { status: 404 })
        }

        console.error(e)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export { POST }
