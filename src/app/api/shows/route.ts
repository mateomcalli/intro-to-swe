import { NextResponse } from "next/server";
import { getAllShows } from "@/server/shows/getShows";
import type { ShowOption } from "@/types";

const GET = async () => {
    const shows: ShowOption[] = getAllShows()
        .map(({ id, title, releaseYear }) => ({ id, title, releaseYear }))
        .sort((a, b) => a.title.localeCompare(b.title))

    return NextResponse.json({ shows })
}

export { GET }
