import "server-only";

import tvShows from "@/data/tv_shows.json";
import { getDayOfYear } from "@/lib/getDayOfYear";
import type { Show } from "@/types";

export class NoMatchError extends Error {}

const shows: Show[] = tvShows;

export const getAllShows = (): Show[] => shows;

export const getShowByName = (name: string) => {
    const sanitizedName = name.toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")

    const match = shows.find((show) => show.id === sanitizedName)
    if (!match) { throw new NoMatchError("No matching show found in database!") }

    return match
}

export const getTargetShow = (date: Date = new Date()): Show => {
    const day = ((getDayOfYear(date) - 1) % shows.length) + 1;
    return shows.find((show) => show.day === day)!;
};
