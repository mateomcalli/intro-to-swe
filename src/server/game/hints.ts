import "server-only";
import type { Show } from "@/types";
import { getAllShows, getTargetShow } from "../shows/getShows";

export const HINT_CATEGORIES = ["genres", "releaseYear", "network", "seasons", "imdbRating", "avgRuntimeMinutes", "contentRating"] as const;
export type HintCategory = (typeof HINT_CATEGORIES)[number];

export const isHintCategory = (value: unknown): value is HintCategory =>
    typeof value === "string" && (HINT_CATEGORIES as readonly string[]).includes(value);

// The answer's value for one category, so the client can lock that column green.
export const revealCategory = (category: HintCategory) => getTargetShow()[category];

// The answer's leading (first-listed) genre, and every show tagged with it. Always includes the answer.
export const getLeadingGenreShows = () => {
    const genre = getTargetShow().genres[0];
    const ids = getAllShows()
        .filter((show: Show) => show.genres.includes(genre))
        .map((show) => show.id);
    return { genre, ids };
};
