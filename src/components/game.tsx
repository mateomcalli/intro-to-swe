"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Lightbulb, Zap } from "lucide-react";
import { MotionConfig } from "motion/react";
import Link from "next/link";
import type { PublicGuessResult, ShowOption, TodaysWin } from "@/types";
import { GameBoard } from "./gameBoard";
import { TitleSearch } from "./titleSearch";
import { MultipleChoice } from "./multipleChoice";
import GameResults from "./gameResults";
import { ChargedFrame } from "./chargedFrame";
import { GuessMeter } from "./guessMeter";
import { WinCelebration } from "./winCelebration";
import type { Category, KnownValues } from "./knownRow";
import type { ReactNode } from "react";
import { getPuzzleDate } from "@/lib/getDayOfYear";

const MAX_GUESSES = 8;
const MAX_HINTS = 3;
// hints 1 and 2 lock one of these columns green (first one not already known);
// hint 3 narrows the search bar to shows with the answer's leading genre
const REVEAL_ORDER: Category[] = ["network", "genres", "releaseYear", "contentRating", "seasons", "avgRuntimeMinutes", "imdbRating"];

type GameProps = {
    isLoggedIn: boolean;
    history: ReactNode;
    // set when the player already won today (never for admins); the game is locked until tomorrow
    solvedToday: TodaysWin | null;
    isAdmin: boolean;
};

type SavedGame = {
    puzzleDate: string;
    win: boolean;
    guesses: number;
    guessIds?: string[];
    multipleChoiceIds?: string[];
    restoredGuesses?: PublicGuessResult[];
    restoredOptions?: ShowOption[];
}

export function Game({ isLoggedIn, history, solvedToday, isAdmin }: GameProps) {
    const [shows, setShows] = useState<ShowOption[]>([]);
    const [guesses, setGuesses] = useState<PublicGuessResult[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [multipleChoiceOptions, setMultipleChoiceOptions] = useState<ShowOption[]>([]);
    const [puzzleDate] = useState(() => getPuzzleDate());

    const [saveMessage, setSaveMessage] = useState("");
    const [saveAttempt, setSaveAttempt] = useState(0);
    const [saveFailed, setSaveFailed] = useState(false);

    const [revealed, setRevealed] = useState<KnownValues>({});
    const [hintsUsed, setHintsUsed] = useState(0);
    const [hintBusy, setHintBusy] = useState(false);
    const [narrowed, setNarrowed] = useState<{ genre: string; ids: Set<string> } | null>(null);
    const [savedGame, setSavedGame] = useState<SavedGame | null>(null);
    const [restoredGuesses, setRestoredGuesses] = useState<PublicGuessResult[]>([]);
    const [checkingHistory, setCheckingHistory] = useState(isLoggedIn && !isAdmin);
    const [historyError, setHistoryError] = useState(false);
    const [viewCompletedGame, setViewCompletedGame] = useState(false);

    useEffect(() => {
        axios
            .get<{ shows: ShowOption[] }>("/api/shows")
            .then((res) => setShows(res.data.shows))
            .catch(() => setError("Couldn't load the show list. Try refreshing."));
    }, []);

    useEffect(() => {
        if (!isLoggedIn || isAdmin) {
            setSavedGame(null);
            setRestoredGuesses([]);
            setMultipleChoiceOptions([]);
            setCheckingHistory(false);
            setHistoryError(false); 
            return;
        }
        let ignore = false;
        setCheckingHistory(true);
        setHistoryError(false);
        axios
            .get<{ games: SavedGame[] }>("/api/game-results")
            .then((res) => {
                if (!ignore) {
                    const completedGame = res.data.games.find((game) => game.puzzleDate === puzzleDate);
                    setSavedGame(completedGame ?? null);
                    setRestoredGuesses(completedGame?.restoredGuesses ?? []);
                    setMultipleChoiceOptions(completedGame?.restoredOptions ?? []);
                }
            })
            .catch(() => {
                if (!ignore) {
                    setHistoryError(true);
                }
            })
            .finally(() => {
                if (!ignore) {
                    setCheckingHistory(false);
                }
            });
            return () => {
                ignore = true;
            }
    }, [isLoggedIn, isAdmin, puzzleDate]);

    const guessedIds = useMemo(() => new Set(guesses.map((g) => g.show.id)), [guesses]);
    const won = guesses.some((g) => g.correct);
    const remainingGuesses = Math.max(0, MAX_GUESSES - guesses.length);
    const finalRound = !won && guesses.length === MAX_GUESSES;
    const lost = !won && guesses.length > MAX_GUESSES;
    const gameOver = won || lost;
    const hintsLeft = MAX_HINTS - hintsUsed;

    // every column known to be correct: unlocked by hints, or green in any guess
    const known = useMemo(() => {
        const result: KnownValues = { ...revealed };
        for (const guess of guesses) {
            for (const key of Object.keys(guess.hints) as Category[]) {
                if (guess.hints[key] === "correct" && !result[key]) {
                    result[key] = { value: guess.show[key], fromHint: false };
                }
            }
        }
        return result;
    }, [guesses, revealed]);

    const searchShows = useMemo(
        () => (narrowed ? shows.filter((show) => narrowed.ids.has(show.id)) : shows),
        [shows, narrowed],
    );
    const matchingLeft = searchShows.filter((show) => !guessedIds.has(show.id)).length;
    
    useEffect(() => {
        if(finalRound) {
            axios
            .post<{ options: ShowOption[] }>("/api/multiple-choice", { guessedIds: guesses.map((g) => g.show.id) })    
            .then((res) => setMultipleChoiceOptions(res.data.options))
            .catch(() => setError("Couldn't load the multiple choice options. Try refreshing."));
        }
    }, [finalRound, guesses]);


    const submitGuess = async (show: ShowOption) => {
        if (submitting || gameOver || guessedIds.has(show.id) || savedGame || checkingHistory || historyError) return;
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
                multipleChoiceIds: multipleChoiceOptions.map((show) => show.id),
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
    }, [gameOver, isLoggedIn, guesses, puzzleDate, saveAttempt, multipleChoiceOptions]);

    const takeHint = async () => {
        if (hintBusy || gameOver || hintsLeft === 0 || savedGame || checkingHistory || historyError) return;
        const category = REVEAL_ORDER.find((c) => !known[c]);

        setHintBusy(true);
        setError(null);
        try {
            if (hintsLeft === 1 || !category) {
                const res = await axios.post<{ genre: string; ids: string[] }>("/api/hint", { narrow: true });
                setNarrowed({ genre: res.data.genre, ids: new Set(res.data.ids) });
                setHintsUsed(MAX_HINTS);
            } else {
                const res = await axios.post<{ value: PublicGuessResult["show"][Category] }>("/api/hint", { category });
                setRevealed((prev) => ({ ...prev, [category]: { value: res.data.value, fromHint: true } }));
                setHintsUsed((n) => n + 1);
            }
        } catch {
            setError("Couldn't get a hint.");
        } finally {
            setHintBusy(false);
        }
    };

    const HintIcon = hintsLeft === 1 ? Zap : Lightbulb;

    // already won today: show the same win screen instead of the board
    if (solvedToday && !viewCompletedGame) {
        return (
            <div className="flex w-full justify-center px-4 py-6">
                <div
                    className="w-full max-w-2xl border-2 border-stage-gold bg-stage-surface p-4 text-stage-text"
                    style={{ boxShadow: "6px 6px 0 #0d0607" }}
                >
                    <WinCelebration
                        showTitle={solvedToday.showTitle}
                        guesses={solvedToday.guesses}
                        maxGuesses={MAX_GUESSES}
                    />
                    <p className="pb-2 text-center text-sm text-stage-muted">
                        Come back tomorrow for a new show.{" "}
                        <Link href="/account" className="text-stage-gold underline">View your stats</Link>
                    </p>
                    <button
                        type="button"
                        onClick={() => setViewCompletedGame(true)}
                        disabled={checkingHistory || historyError || !savedGame || restoredGuesses.length === 0}
                        className="mx-auto mt-4 block border-2 border-stage-gold bg-stage-surface px-4 py-2 text-stage-gold disabled:opacity-60"
                        >
                            View your completed game
                        </button>
                </div>
            </div>
        );
    }

    return (
        // respect the OS "reduce motion" setting for every animation in the game
        <MotionConfig reducedMotion="user">
            <div className="flex w-full flex-col items-center gap-5 px-4 py-4">
                <div className="flex w-full max-w-[473px] flex-col gap-2">
                    {historyError && (
                        <p className="text-sm text-[#ff9a8a]" role="alert">
                            Couldn't check today's game status. Try refreshing.
                        </p>
                    )}
                    {!finalRound && !gameOver && !savedGame && !checkingHistory && !historyError && (
                        <div className="flex items-center gap-2">
                            <ChargedFrame active={narrowed !== null && !gameOver}>
                                <TitleSearch
                                    shows={searchShows}
                                    excludeIds={guessedIds}
                                    disabled={gameOver}
                                    busy={submitting}
                                    onSelect={submitGuess}
                                />
                            </ChargedFrame>
                            <button
                                type="button"
                                onClick={takeHint}
                                disabled={hintBusy || gameOver || hintsLeft === 0}
                                title={
                                    hintsLeft === 0 ? "No hints left"
                                    : hintsLeft === 1 ? "Last hint: limit the search to the answer's main genre"
                                    : "Lock in one category of the answer"
                                }
                                className="flex h-10 w-[88px] shrink-0 items-center justify-center gap-1.5 border-2 border-stage-border bg-stage-surface text-sm font-semibold uppercase tracking-[0.15em] text-stage-text shadow-[4px_4px_0_#0d0607] transition-colors hover:cursor-pointer hover:text-stage-gold disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:text-stage-text"
                            >
                                <HintIcon size={14} aria-hidden />
                                <span>{hintsLeft}</span>
                                <span className="sr-only">{hintsLeft === 1 ? "hint left" : "hints left"}</span>
                            </button>
                        </div>
                    )}
                    {narrowed && !gameOver && !finalRound && (
                        <p className="text-xs text-[#ffd27d]" role="status">
                            Search limited to {narrowed.genre} shows ({matchingLeft} left)
                        </p>
                    )}
                    {(finalRound || savedGame !== null || (gameOver && guesses.length === MAX_GUESSES + 1)) && multipleChoiceOptions.length > 0 && (
                        <MultipleChoice
                            options={multipleChoiceOptions}
                            selectedId={savedGame ? restoredGuesses[MAX_GUESSES]?.show.id ?? "" : guesses[MAX_GUESSES]?.show.id ?? ""}
                            disabled={submitting || savedGame !== null || gameOver}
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
                <GameResults
                    gameOver={gameOver || savedGame !== null}
                    alreadyPlayed={savedGame !== null}
                    skipAutoOpen={viewCompletedGame}
                    won={savedGame?.win ?? won}
                    guesses={savedGame?.guesses ?? guesses.length}
                    maxGuesses = {MAX_GUESSES + 1}
                    isLoggedIn = {isLoggedIn}
                    winningTitle={solvedToday?.showTitle ?? (won ? guesses[guesses.length - 1]?.show.title : undefined)}
                >
                    {history}
                </GameResults>
                
                <GameBoard
                    guesses={savedGame ? restoredGuesses : guesses}
                    known={hintsUsed > 0 ? known : null}
                    meter={gameOver || savedGame || checkingHistory || historyError ? null : <GuessMeter used={MAX_GUESSES - remainingGuesses} max={MAX_GUESSES} finalRound={finalRound} />}
                />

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
                
            </div>
        </MotionConfig>
    );
}
