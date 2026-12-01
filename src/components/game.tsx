"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { MotionConfig } from "motion/react";
import type { PublicGuessResult, ShowOption } from "@/types";
import { GameBoard } from "./gameBoard";
import { TitleSearch } from "./titleSearch";
import { MultipleChoice } from "./multipleChoice";
import GameResults from "./gameResults";
import type { ReactNode } from "react";

const MAX_GUESSES = 8;

type GameProps = {
    isLoggedIn: boolean;
    history: ReactNode;
};

export function Game({ isLoggedIn, history }: GameProps) {
    const [shows, setShows] = useState<ShowOption[]>([]);
    const [guesses, setGuesses] = useState<PublicGuessResult[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [multipleChoiceOptions, setMultipleChoiceOptions] = useState<ShowOption[]>([]);
    const [puzzleDate] = useState(() =>
        new Date().toISOString().slice(0, 10)
    );

    const [saveMessage, setSaveMessage] = useState("");
    const [saveAttempt, setSaveAttempt] = useState(0);
    const [saveFailed, setSaveFailed] = useState(false);

    useEffect(() => {
        axios
            .get<{ shows: ShowOption[] }>("/api/shows")
            .then((res) => setShows(res.data.shows))
            .catch(() => setError("Couldn't load the show list. Try refreshing."));
    }, []);

    const guessedIds = useMemo(() => new Set(guesses.map((g) => g.show.id)), [guesses]);
    const won = guesses.some((g) => g.correct);
    const remainingGuesses = Math.max(0, MAX_GUESSES - guesses.length);
    const finalRound = !won && guesses.length === MAX_GUESSES;
    const lost = !won && guesses.length > MAX_GUESSES;
    const gameOver = won || lost;
    
    useEffect(() => {
        if(finalRound) {
            axios
            .post<{ options: ShowOption[] }>("/api/multiple-choice", { guessedIds: guesses.map((g) => g.show.id) })    
            .then((res) => setMultipleChoiceOptions(res.data.options))
            .catch(() => setError("Couldn't load the multiple choice options. Try refreshing."));
        }
    }, [finalRound, guesses]);


    const submitGuess = async (show: ShowOption) => {
        if (submitting || gameOver || guessedIds.has(show.id)) return;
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

    useEffect(() => {
        if (!gameOver || !isLoggedIn) {
            return;
        }

        let ignore = false;

        async function saveResult() {
            setSaveMessage("Saving your result...");
            setSaveFailed(false);

            try {
                const response = await axios.post("/api/game-results", {
                puzzleDate,
                guessIds: guesses.map((guess) => guess.show.id),
                });

                window.dispatchEvent(new Event("pilot:history-updated"));

                if (!ignore) {
                    setSaveMessage(
                        response.data.alreadySaved
                        ? "Today’s result was already saved."
                        : "Your result was saved!"
                    );
                }
            } catch (error) {
                if (!ignore) {
                    const message = axios.isAxiosError(error)
                    ? error.response?.data?.error
                    : null;

                    setSaveMessage(message || "Could not save your result.");
                    setSaveFailed(true);
                }
            }
        }

        void saveResult();

        return () => {
        ignore = true;
    };
    }, [gameOver, isLoggedIn, guesses, puzzleDate, saveAttempt]);

    return (
        // respect the OS "reduce motion" setting for every animation in the game
        <MotionConfig reducedMotion="user">
            <div className="flex w-full flex-col items-center gap-5 px-4 py-4">
                <div className="flex w-full max-w-[473px] flex-col gap-2">
                    {!finalRound && (
                        <div className="flex items-center gap-2">
                            <TitleSearch
                                shows={shows}
                                excludeIds={guessedIds}
                                disabled={gameOver}
                                busy={submitting}
                                onSelect={submitGuess}
                            />
                            {/* hint logic coming soon */}
                            <button
                                type="button"
                                disabled
                                title="Hints are coming soon"
                                className="h-10 w-[88px] shrink-0 border-2 border-stage-border bg-stage-surface text-sm font-semibold uppercase tracking-[0.15em] text-stage-text shadow-[4px_4px_0_#0d0607] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Hint
                            </button>
                        </div>
                    )}
                    {finalRound && multipleChoiceOptions.length > 0 && (
                        <MultipleChoice
                            options={multipleChoiceOptions}
                            disabled={submitting}
                            onSelect={submitGuess}
                        />
                    )}
                    {finalRound && multipleChoiceOptions.length === 0 && !error && (
                        <p className="text-center text-sm text-stage-muted">
                            Loading multiple choice options...
                        </p>
                    )}

                    {error && <p className="text-sm text-[#ff9a8a]" role="alert">{error}</p>}
                </div>

                {won && (
                    <p className="text-center text-lg font-semibold text-[#ffc20e]" role="status">
                        You got it in {guesses.length} {guesses.length === 1 ? "guess" : "guesses"}!
                    </p>
                )}

                {lost && (
                    <p className="text-center text-lg font-semibold text-[#ffc20e]" role="status">
                        You ran out of guesses. Try again tomorrow!
                    </p>
                )}

                {!gameOver && !finalRound && (
                    <p className="text-center text-lg font-semibold text-[#ffc20e]" role="status">
                        Guesses left: {remainingGuesses}
                    </p>
                )}
                

                <GameBoard guesses={guesses} />

                {gameOver && isLoggedIn && (
                    <div className="text-center text-sm text-stage-muted">
                        <p role="status">{saveMessage}</p>

                        {saveFailed && (
                            <button
                                type="button"
                                onClick={() => setSaveAttempt((attempt) => attempt + 1)}
                                className="mt-2 underline"
                            >
                            Retry saving
                            </button>
                        )}
                    </div>
                )}

                <GameResults
                    gameOver={gameOver}
                    won={won}
                    guesses={guesses.length}
                    maxGuesses = {MAX_GUESSES + 1}
                    isLoggedIn = {isLoggedIn}
                >
                    {history}
                </GameResults>
                
            </div>
        </MotionConfig>
    );
}
