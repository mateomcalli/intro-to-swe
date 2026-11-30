"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { motion, type Variants } from "motion/react";

// "match" = correct, "close" = near / partially right, "far" = wrong
export type TileVariant = "match" | "close" | "far";
export type TileDirection = "up" | "down";

type GuessTileProps = {
    value: string;
    variant: TileVariant;
    // arrow pointing toward the answer (for numeric categories)
    direction?: TileDirection;
    width: number;
};

const variantStyles: Record<TileVariant, string> = {
    match: "bg-feedback-match border-feedback-match",
    close: "bg-feedback-close border-feedback-close",
    far: "bg-feedback-far border-feedback-far",
};

// Reveal animation. The parent row (GuessRow) staggers these across its tiles.
export const tileReveal: Variants = {
    hidden: { opacity: 0, y: 6, scale: 0.96 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: "easeOut" } },
};

export function GuessTile({ value, variant, direction, width }: GuessTileProps) {
    const Arrow = direction === "up" ? ArrowUp : ArrowDown;

    return (
        <motion.div
            variants={tileReveal}
            className={`flex h-16 shrink-0 items-center justify-center gap-1 rounded border px-2 text-center text-[13px] font-medium leading-tight text-feedback-ink ${variantStyles[variant]}`}
            style={{ width }}
        >
            <span>{value}</span>
            {direction && (
                <Arrow
                    size={16}
                    strokeWidth={2}
                    className="shrink-0"
                    aria-label={`Answer is ${direction === "up" ? "higher" : "lower"}`}
                    role="img"
                />
            )}
        </motion.div>
    );
}
