"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { motion } from "motion/react";
import { renderSpotlight } from "@/lib/stage/spotlight";
import { VIEW_HEIGHT, VIEW_LEFT, VIEW_WIDTH } from "@/lib/stage/renderStage";
import { paintStage, stageCanvasClass, useStage } from "./stageProvider";
import { ShowPoster } from "./showPoster";

// pixel-art motion: hold each keyframe, then jump
const stepped = (t: number) => (t < 1 ? 0 : 1);

// same "old lamp" timing as the home screen: stutter on, then flicker now and then
const WARM_UP = { opacity: [0, 0.8, 0.1, 0.9, 0.3, 1] };
const WARM_UP_TIMING = { duration: 0.9, times: [0, 0.12, 0.25, 0.45, 0.6, 1], ease: "linear" as const };
const FLICKER = { opacity: [1, 1, 0.8, 1, 1, 0.55, 0.95, 0.7, 1, 1] };
const FLICKER_TIMING = {
    duration: 7,
    times: [0, 0.3, 0.32, 0.35, 0.7, 0.71, 0.73, 0.75, 0.78, 1],
    ease: "linear" as const,
    repeat: Infinity,
};

// wait for the dialog's fade-in to settle before measuring where the title is
const MEASURE_DELAY_MS = 450;
// pool size relative to the title + card block, and how much brighter than the home screen
const POOL_SIZE = 1.45;
const LIGHT_BOOST = 1.8;

/**
 * The home screen spotlight, drawn the same way: a full-screen canvas on the stage's pixel grid,
 * with the lamp in its usual spot off screen up and to the left. The pool of light is placed
 * on whatever `target` is (the title + show card), so the beam crosses the screen into the dialog.
 */
function Spotlight({ target }: { target: RefObject<HTMLElement | null> }) {
    const { layout } = useStage();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [warm, setWarm] = useState(false);

    useEffect(() => {
        if (!layout) return;
        const paint = () => {
            const el = target.current;
            if (!el) return;
            const box = el.getBoundingClientRect();
            // screen position of stage pixel (VIEW_LEFT, 0), to convert screen px -> stage px
            const origin = layout.rect(VIEW_LEFT, 0, VIEW_LEFT + 1, 1);
            const raster = renderSpotlight({
                x: (box.left + box.width / 2 - origin.left) / layout.scale + VIEW_LEFT,
                y: (box.top + box.height / 2 - origin.top) / layout.scale,
                rx: (box.width / 2 / layout.scale) * POOL_SIZE,
                ry: (box.height / 2 / layout.scale) * POOL_SIZE,
            });
            // brighter than the home screen version (only this copy of the raster is changed)
            for (let i = 3; i < raster.data.length; i += 4) raster.data[i] *= LIGHT_BOOST;
            paintStage(canvasRef.current, raster);
        };
        const timer = setTimeout(paint, MEASURE_DELAY_MS);
        window.addEventListener("resize", paint);
        return () => {
            clearTimeout(timer);
            window.removeEventListener("resize", paint);
        };
    }, [layout, target]);

    return (
        <motion.canvas
            ref={canvasRef}
            width={VIEW_WIDTH}
            height={VIEW_HEIGHT}
            aria-hidden
            className={`${stageCanvasClass} mix-blend-screen`}
            initial={{ opacity: 0 }}
            animate={warm ? FLICKER : WARM_UP}
            transition={warm ? FLICKER_TIMING : WARM_UP_TIMING}
            onAnimationComplete={() => setWarm(true)}
        />
    );
}

type WinCelebrationProps = {
    showTitle: string;
    guesses: number;
    maxGuesses: number;
};

export function WinCelebration({ showTitle, guesses, maxGuesses }: WinCelebrationProps) {
    const tally = Math.min(guesses, maxGuesses);
    const finalRound = guesses > maxGuesses;

    const litRef = useRef<HTMLDivElement>(null);

    return (
        // pt-24: the spotlight's pool reaches ~45px above the title, so this leaves ~60px to the popup's top edge
        <div className="relative flex flex-col items-center gap-8 px-4 pt-24 pb-6 text-center">
            <Spotlight target={litRef} />

            {/* the spotlight's pool of light lands on this block */}
            <div ref={litRef} className="relative flex flex-col items-center gap-8">
                <h2 id="game-results-title" className="relative text-3xl font-bold text-[#ffc20e]">
                    You got it!
                </h2>

                <motion.div
                    className="relative flex items-center gap-4 border-2 border-stage-gold bg-stage-surface-hi px-5 py-4"
                    style={{ boxShadow: "4px 4px 0 #0d0607" }}
                    initial={{ y: 16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.35, type: "spring", stiffness: 300, damping: 20 }}
                >
                    <ShowPoster title={showTitle} width={56} />
                    <div className="flex flex-col gap-1 text-left">
                        <p className="text-xs text-stage-muted">Today&apos;s show</p>
                        <p className="text-lg font-bold text-stage-gold">{showTitle}</p>
                    </div>
                </motion.div>
            </div>

            {/* one square per guess, filling in left to right */}
            {/* extra 40px so the tally sits clear of the spotlight's pool */}
            <div className="relative mt-10 flex flex-col items-center gap-3">
                <div className="flex gap-2" aria-hidden>
                    {Array.from({ length: maxGuesses }, (_, i) => (
                        <motion.span
                            key={i}
                            className="block h-4 w-4"
                            style={{
                                background: i < tally ? (i === tally - 1 && !finalRound ? "#6fae86" : "#958b8c") : "transparent",
                                boxShadow: i < tally ? "inset 0 2px 0 rgba(255,255,255,0.35), 2px 2px 0 #0d0607" : "inset 0 0 0 2px #5c3c37",
                            }}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.6 + i * 0.07, duration: 0.15, ease: stepped }}
                        />
                    ))}
                </div>
                <p className="text-sm text-stage-text">
                    {finalRound
                        ? "Solved in the final round!"
                        : `Solved in ${guesses} ${guesses === 1 ? "guess" : "guesses"}`}
                </p>
            </div>
        </div>
    );
}
