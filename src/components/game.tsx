"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { MotionConfig } from "motion/react";
import type { PublicGuessResult, ShowOption } from "@/types";
import { GameBoard } from "./gameBoard";
import { TitleSearch } from "./titleSearch";

export function Game() {
    const [shows, setShows] = useState<ShowOption[]>([]);
    const [guesses, setGuesses] = useState<PublicGuessResult[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        axios
            .get<{ shows: ShowOption[] }>("/api/shows")
            .then((res) => setShows(res.data.shows))
            .catch(() => setError("Couldn't load the show list. Try refreshing."));
    }, []);

    const guessedIds = useMemo(() => new Set(guesses.map((g) => g.show.id)), [guesses]);
    const won = guesses.some((g) => g.correct);

    const submitGuess = async (show: ShowOption) => {
        if (submitting) return;
        setSubmitting(true);
        setError(null);
        try {
            const res = await axios.post<{ result: PublicGuessResult }>("/api/guess", { name: show.id });
            setGuesses((prev) => [...prev, res.data.result]);
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.error : null;
            setError(message ?? "Something went wrong submitting your guess.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        // respect the OS "reduce motion" setting for every animation in the game
        <MotionConfig reducedMotion="user">
            <div className="mx-auto flex w-full max-w-[1100px] flex-col items-center gap-14 px-4 py-16">
                <div className="flex w-full max-w-[473px] flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <TitleSearch
                            shows={shows}
                            excludeIds={guessedIds}
                            disabled={won}
                            busy={submitting}
                            onSelect={submitGuess}
                        />
                        {/* hint logic coming soon */}
                        <button
                            type="button"
                            disabled
                            title="Hints are coming soon"
                            className="h-10 w-[88px] shrink-0 rounded border border-gray-200 bg-white text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Hint
                        </button>
                    </div>
                    {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
                </div>

                {won && (
                    <p className="text-center text-lg font-semibold" role="status">
                        You got it in {guesses.length} {guesses.length === 1 ? "guess" : "guesses"}!
                    </p>
                )}

                <GameBoard guesses={guesses} />
            </div>
        </MotionConfig>
    );
}
