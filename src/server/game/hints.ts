import "server-only";
import type { Show } from "@/types";
import { getAllShows, getTargetShow } from "../shows/getShows";

export const HINT_CATEGORIES = ["genres", "releaseYear", "network", "seasons", "imdbRating", "avgRuntimeMinutes", "contentRating"] as const;
export type HintCategory = (typeof HINT_CATEGORIES)[number];

export const isHintCategory = (value: unknown): value is HintCategory =>
    typeof value === "string" && (HINT_CATEGORIES as readonly string[]).includes(value);

export const revealCategory = (category: HintCategory) => getTargetShow()[category];

export const getLeadingGenreShows = () => {
    const genre = getTargetShow().genres[0];
    const ids = getAllShows()
        .filter((show: Show) => show.genres.includes(genre))
        .map((show) => show.id);
    return { genre, ids };
};
