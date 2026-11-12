import "server-only";
import tvShows from "@/data/tv_shows.json";
import type { Show } from "../db/schema/show";

const shows: Show[] = tvShows;

export const getAllShows = (): Show[] => shows;

export const getShowByName = (name: string): Show | undefined => {
    const sanitizedName = name.toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")

    // check against the show's id since it corresponds with the sanitized name
    const match = shows.find((show) => show.id === sanitizedName)
    return match
}

export const getDayOfYear = (date: Date = new Date()): number => {
    const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
    const today = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    return Math.floor((today - startOfYear) / 86_400_000) + 1;
};

export const getTargetShow = (date: Date = new Date()): Show => {
    const day = ((getDayOfYear(date) - 1) % shows.length) + 1;
    return shows.find((show) => show.day === day)!;
};
