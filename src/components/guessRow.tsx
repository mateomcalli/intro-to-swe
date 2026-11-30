"use client";

import { motion, stagger } from "motion/react";
import type { Hint, PublicGuessResult } from "@/types";
import { GuessTile, type TileDirection, type TileVariant } from "./guessTile";
import { ShowPoster } from "./showPoster";

type Category = keyof PublicGuessResult["hints"];
type GuessedShow = PublicGuessResult["show"];

export const TITLE_COLUMN_WIDTH = 220;
export const CATEGORY_COLUMNS: { key: Category; label: string; width: number; format: (show: GuessedShow) => string }[] = [
    { key: "genres", label: "Genre", width: 130, format: (s) => s.genres.join(", ") },
    { key: "releaseYear", label: "Premiere Year", width: 112, format: (s) => String(s.releaseYear) },
    { key: "seasons", label: "Seasons", width: 84, format: (s) => String(s.seasons) },
    { key: "avgRuntimeMinutes", label: "Avg Runtime", width: 112, format: (s) => `${s.avgRuntimeMinutes} min` },
    { key: "imdbRating", label: "IMDb Rating", width: 100, format: (s) => s.imdbRating.toFixed(1) },
    { key: "contentRating", label: "Content Rating", width: 112, format: (s) => s.contentRating },
    { key: "network", label: "Network", width: 108, format: (s) => s.network },
];

// backend must add a 'close' signal for the arrows so this can be updated
const hintToTile: Record<Hint, { variant: TileVariant; direction?: TileDirection }> = {
    correct: { variant: "match" },
    partial: { variant: "close" },
    higher: { variant: "far", direction: "up" },
    lower: { variant: "far", direction: "down" },
    wrong: { variant: "far" },
};

type GuessRowProps = {
    guessNumber: number;
    result: PublicGuessResult;
};

export function GuessRow({ guessNumber, result }: GuessRowProps) {
    return (
        <motion.div
            className="flex items-center gap-1.5"
            initial="hidden"
            animate="visible"
            // reveal tiles left to right, 60ms apart
            transition={{ delayChildren: stagger(0.06) }}
        >
            <div className="flex h-16 shrink-0 items-center gap-2.5" style={{ width: TITLE_COLUMN_WIDTH }}>
                <span className="w-4 shrink-0 text-xs text-[#a8917f]">{guessNumber}</span>
                <ShowPoster title={result.show.title} />
                <span className={`min-w-0 text-sm leading-5 text-[#f1e4d3] ${result.correct ? "font-semibold" : "font-medium"}`}>
                    {result.show.title}
                </span>
            </div>
            {CATEGORY_COLUMNS.map((column) => (
                <GuessTile
                    key={column.key}
                    value={column.format(result.show)}
                    width={column.width}
                    {...hintToTile[result.hints[column.key]]}
                />
            ))}
        </motion.div>
    );
}
