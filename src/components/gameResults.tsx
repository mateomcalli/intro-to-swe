"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

type GameResultsProps = {
    gameOver: boolean;
    alreadyPlayed?: boolean;
    won: boolean;
    guesses: number;
    maxGuesses: number;
    isLoggedIn: boolean;
    children?: ReactNode;
};

export default function GameResults({
    gameOver,
    alreadyPlayed,
    won,
    guesses,
    maxGuesses,
    isLoggedIn, 
    children,
}: GameResultsProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (gameOver && dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            dialog?.close();
        };
    }, [gameOver]);

    return (
        <>
            {gameOver && (
                <button
                    type="button"
                    onClick={() => dialogRef.current?.showModal()}
                    className="border-2 border-stage-border bg-stage-surface px-4 py-2 text-stage-text"
                >
                    View statistics
                </button>
            )}

            <dialog
                ref={dialogRef}
                aria-labelledby="game-results-title"
                className="m-auto max-h-[90vh] w-11/12 max-w-2xl overflow-y-auto border-2 border-stage-border bg-stage-surface p-4 text-stage-text backdrop:bg-black/70"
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

                <h2
                    id="game-results-title"
                    className="text-center text-lg font-semibold text-[#ffc20e]"
                >
                    {alreadyPlayed ? "Already Played! Come Back Tomorrow!" : won ? "Nice job!" : "Out of guesses!"}
                </h2>

                <p className="mt-2 text-center">
                    {alreadyPlayed ? "You've already played today's puzzle! Come Back Tomorrow!" : 
                        won
                            ? `You solved it in ${guesses} ${
                                guesses === 1 ? "guess" : "guesses"
                            }!`
                            : "Try again tomorrow!"}
                </p>

                {gameOver && (
                    <div>
                        <p className="my-4 text-center text-lg font-semibold">
                            Guesses used: {guesses} / {maxGuesses}
                        </p>

                    {gameOver && (
                        isLoggedIn ? (
                            <div className="border-t border-stage-border pt-4 text-gray-900">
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