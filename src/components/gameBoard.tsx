import type { ReactNode } from "react";
import type { PublicGuessResult } from "@/types";
import { CATEGORY_COLUMNS, GuessRow, TITLE_COLUMN_WIDTH } from "./guessRow";
import { KnownRow, type KnownValues } from "./knownRow";

type GameBoardProps = {
    guesses: PublicGuessResult[];
    // shown once the player has used a hint
    known?: KnownValues | null;
    // replaces the "Your guesses" label in the header (e.g. the guesses-left meter)
    meter?: ReactNode;
};

export function GameBoard({ guesses, known, meter }: GameBoardProps) {
    return (
        <div className="w-full overflow-x-auto">
            <div className="mx-auto flex w-max flex-col gap-3 pb-2">
                <div className="flex h-8 items-center gap-1.5 text-xs font-medium text-[#c9b3a0]">
                    <div className="shrink-0" style={{ width: TITLE_COLUMN_WIDTH }}>
                        {meter ?? "Your guesses"}
                    </div>
                    {CATEGORY_COLUMNS.map((column) => (
                        <span key={column.key} className="shrink-0 text-center" style={{ width: column.width }}>
                            {column.label}
                        </span>
                    ))}
                </div>

                {known && <KnownRow known={known} />}

                {guesses.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#c9b3a0]">
                        Search for a show above to make your first guess.
                    </p>
                ) : (
                    guesses.map((result, i) => (
                        <GuessRow key={result.show.id} guessNumber={i + 1} result={result} />
                    ))
                )}
            </div>
        </div>
    );
}
