import axios from "axios";

// Cover art comes from the free TVmaze API (https://www.tvmaze.com/api).
// No API key needed; it allows ~20 requests per 10 seconds, so results are
// cached for the lifetime of the page.
const TVMAZE_SEARCH = "https://api.tvmaze.com/singlesearch/shows";

type TvMazeShow = {
    image: { medium: string; original: string } | null
}

const cache = new Map<string, Promise<string | null>>()

export const getShowCover = (title: string): Promise<string | null> => {
    const cached = cache.get(title)
    if (cached) return cached

    const request = axios
        .get<TvMazeShow>(TVMAZE_SEARCH, { params: { q: title } })
        .then((res) => res.data.image?.medium ?? null)
        .catch(() => {
            cache.delete(title) // allow a retry later (e.g. after a 429)
            return null
        })

    cache.set(title, request)
    return request
}
