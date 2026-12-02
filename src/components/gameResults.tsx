"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { animate } from "motion/react";
import { WinCelebration } from "./winCelebration";

// the final guess row staggers its 7 tiles in (~0.7s); open the results once it's done
const REVEAL_DELAY_MS = 1100;

type GameResultsProps = {
    gameOver: boolean;
    alreadyPlayed?: boolean;
    skipAutoOpen?: boolean;
    won: boolean;
    guesses: number;
    maxGuesses: number;
    isLoggedIn: boolean;
    // title of the show the player got right, shown on the win screen
    winningTitle?: string;
    children?: ReactNode;
};

export default function GameResults({
    gameOver,
    alreadyPlayed,
    skipAutoOpen,
    won,
    guesses,
    maxGuesses,
    isLoggedIn, 
    winningTitle,
    children,
}: GameResultsProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    // bumped each time the dialog is reopened so the win animation replays
    const [celebration, setCelebration] = useState(0);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!gameOver || !dialog || dialog.open || skipAutoOpen) return;

        // let the last guess row finish revealing its tiles, then fade the dialog in
        const timer = setTimeout(() => {
            setCelebration((n) => n + 1); // restart the win animations now that they're visible
            dialog.showModal();
            // opacity only: a transform on the dialog would pin the full-screen spotlight to it
            animate(dialog, { opacity: [0, 1] }, { duration: 0.4, ease: "easeOut" });
        }, alreadyPlayed ? 0 : REVEAL_DELAY_MS);

        return () => {
            clearTimeout(timer);
            dialog.close();
        };
    }, [gameOver, skipAutoOpen, alreadyPlayed]);

    return (
        <>
            {gameOver && (
                <button
                    type="button"
                    onClick={() => {
                        setCelebration((n) => n + 1);
                        dialogRef.current?.showModal();
                    }}
                    className="border-2 border-stage-border bg-stage-surface px-4 py-2 text-stage-text"
                >
                    View statistics
                </button>
            )}

            <dialog
                ref={dialogRef}
                aria-labelledby="game-results-title"
                className={`m-auto max-h-[90vh] w-11/12 max-w-2xl overflow-y-auto border-2 bg-stage-surface p-4 text-stage-text shadow-[6px_6px_0_#0d0607] backdrop:bg-black/70 ${won ? "border-stage-gold" : "border-stage-border"}`}
            >
                <form method="dialog" className="mb-4 flex justify-end">
                    <button
                        type="submit"
                        autoFocus
                        className="border border-stage-border px-3 py-1"
                    >
                        Close
                    </button>
                </form>

                {won && gameOver ? (
                    <WinCelebration
                        key={celebration}
                        showTitle={winningTitle ?? ""}
                        guesses={guesses}
                        maxGuesses={maxGuesses -1}
                    />
                ) : (
                    <>
                        <h2
                            id="game-results-title"
                            className="text-center text-lg font-semibold text-[#ffc20e]"
                        >
                            {alreadyPlayed ? "Already played!" : "Out of guesses!"}
                        </h2>

                        <p className="mt-2 text-center">{alreadyPlayed ? "You've already played today's puzzle. Come back tomorrow!" : "Try again tomorrow!"}</p>
                    </>
                )}

                {gameOver && (
                    <div>
                        {!won && (
                            <p className="my-4 text-center text-lg font-semibold">
                                Guesses used: {guesses} / {maxGuesses}
                            </p>
                        )}

                    {gameOver && (
                        isLoggedIn ? (
                            <div className="mt-2 border-t border-stage-border pt-6 text-gray-900">
                                {children}
                            </div>
                        ) : (
                            <p className="text-center text-sm text-stage-muted">
                                Log in to view your game history.
                            </p>
                        )
                    )}
                    </div>
                )}
            </dialog>
        </>
    );
}