"use client";

import { Lightbulb, Lock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { PublicGuessResult } from "@/types";
import { CATEGORY_COLUMNS, TITLE_COLUMN_WIDTH } from "./guessRow";

export type Category = keyof PublicGuessResult["hints"];
type CategoryValue = PublicGuessResult["show"][Category];

// Everything known to be correct about the answer, per column.
// `fromHint` marks columns unlocked by a hint rather than by a guess.
export type KnownValues = Partial<Record<Category, { value: CategoryValue; fromHint: boolean }>>;

const formatValue = (category: Category, value: CategoryValue) => {
    const column = CATEGORY_COLUMNS.find((c) => c.key === category)!;
    return column.format({ [category]: value } as unknown as PublicGuessResult["show"]);
};

// Pinned row above the guesses: known columns stay locked green, unknown ones show "?".
export function KnownRow({ known }: { known: KnownValues }) {
    return (
        <div className="flex items-center gap-1.5">
            <div className="flex h-16 shrink-0 items-center gap-2.5" style={{ width: TITLE_COLUMN_WIDTH }}>
                <span className="w-4 shrink-0" />
                <Lightbulb size={20} className="shrink-0 text-stage-gold" aria-hidden />
                <span className="text-sm font-semibold text-stage-gold">Known</span>
            </div>
            {CATEGORY_COLUMNS.map((column) => {
                const entry = known[column.key];
                return (
                    <div key={column.key} className="relative h-16 shrink-0" style={{ width: column.width }}>
                        <AnimatePresence initial={false} mode="popLayout">
                            {entry ? (
                                <motion.div
                                    key="known"
                                    // hint reveals pop in; columns learned from a guess just appear
                                    initial={entry.fromHint ? { scale: 1.25, opacity: 0 } : false}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 18 }}
                                    className="flex h-full w-full items-center justify-center gap-1 rounded border border-feedback-match bg-feedback-match px-2 text-center text-[13px] font-medium leading-tight text-feedback-ink"
                                >
                                    <span>{formatValue(column.key, entry.value)}</span>
                                    <Lock size={12} strokeWidth={2.5} className="shrink-0" aria-label="Locked in" role="img" />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="unknown"
                                    exit={{ opacity: 0 }}
                                    className="flex h-full w-full items-center justify-center rounded border border-dashed border-stage-border text-sm text-stage-muted"
                                    aria-label="Unknown"
                                >
                                    ?
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}
