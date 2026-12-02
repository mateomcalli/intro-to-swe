import axios from "axios";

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
            cache.delete(title)
            return null
        })

    cache.set(title, request)
    return request
}
