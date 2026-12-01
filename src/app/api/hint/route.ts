import { NextRequest, NextResponse } from "next/server";
import { getLeadingGenreShows, isHintCategory, revealCategory } from "@/server/game/hints";

// { category } -> { category, value }  the answer's value for that column
// { narrow }   -> { genre, ids }       the answer's leading genre and every show tagged with it
const POST = async (request: NextRequest) => {
    try {
        const { category, narrow } = await request.json()

        if (narrow === true) {
            return NextResponse.json(getLeadingGenreShows())
        }

        if (!isHintCategory(category)) {
            return NextResponse.json({ error: "Unknown category" }, { status: 400 })
        }
        return NextResponse.json({ category, value: revealCategory(category) })
    } catch (e) {
        console.error(e)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export { POST }
