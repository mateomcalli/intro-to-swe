"use client";

import { motion } from "motion/react";

// pixel-art motion: hold each keyframe, then jump
const stepped = (t: number) => (t < 1 ? 0 : 1);

const GOLD = "#ffc20e";
const GOLD_LIGHT = "#fff3c4";
const WARN = "#ff6b57";

type GuessMeterProps = {
    used: number;
    max: number;
    finalRound: boolean;
};

// A row of pixel "tickets", one per guess. Each guess tears one off with a stepped flash;
// when only a couple are left they blink red.
export function GuessMeter({ used, max, finalRound }: GuessMeterProps) {
    const left = Math.max(0, max - used);
    const low = left > 0 && left <= 2;

    return (
        <div className="flex items-center gap-3" role="status" aria-label={finalRound ? "Final guess" : `${left} guesses left`}>
            <div className="flex items-end gap-[3px]" aria-hidden>
                {Array.from({ length: max }, (_, i) => {
                    const spent = i < used;
                    return (
                        <motion.span
                            // remount when a ticket gets spent so its tear-off plays
                            key={`${i}-${spent}`}
                            className="block"
                            style={{
                                width: 8,
                                height: 12,
                                // hollow stub vs. filled ticket with a 2px highlight on top
                                background: spent ? "transparent" : low ? WARN : GOLD,
                                boxShadow: spent
                                    ? "inset 0 0 0 2px #5c3c37"
                                    : `inset 0 2px 0 ${GOLD_LIGHT}, 2px 2px 0 #0d0607`,
                            }}
                            initial={spent ? { y: -4, opacity: 0, backgroundColor: GOLD_LIGHT } : false}
                            animate={
                                spent
                                    ? { y: [-4, -6, 0], opacity: [1, 1, 1], backgroundColor: [GOLD_LIGHT, GOLD_LIGHT, "rgba(0,0,0,0)"] }
                                    : low
                                        ? { opacity: [1, 0.35, 1] }
                                        : { opacity: 1 }
                            }
                            transition={
                                spent
                                    ? { duration: 0.35, ease: stepped }
                                    : low
                                        ? { duration: 0.9, ease: stepped, repeat: Infinity, delay: i * 0.08 }
                                        : undefined
                            }
                        />
                    );
                })}
            </div>

            {finalRound ? (
                <motion.span
                    className="text-xs font-semibold"
                    style={{ color: WARN }}
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 0.8, ease: stepped, repeat: Infinity }}
                >
                    Final guess!
                </motion.span>
            ) : (
                <motion.span
                    key={left}
                    className="text-xs font-semibold"
                    style={{ color: low ? WARN : GOLD }}
                    initial={{ scale: 1.4 }}
                    animate={{ scale: [1.4, 1.15, 1] }}
                    transition={{ duration: 0.3, ease: stepped }}
                >
                    {left} left
                </motion.span>
            )}
        </div>
    );
}
