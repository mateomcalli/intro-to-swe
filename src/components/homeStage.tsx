"use client";

// AI generated styling (home screen: logo, start button, spotlight, curtain transitions)

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useAnimate, type AnimationPlaybackControls } from "motion/react";
import { VIEW_HEIGHT, VIEW_WIDTH } from "@/lib/stage/renderStage";
import { renderSpotlight } from "@/lib/stage/spotlight";
import { paintStage, stageCanvasClass, useStage } from "./stageProvider";
import { PixelLogo } from "./pixelLogo";
import { Game } from "./game";
import { HOME_EVENT } from "./navigation";
import type { ReactNode } from "react";
import type { TodaysWin } from "@/types";

// Areas of the stage (in stage pixel coordinates) that page content is placed in.
// Title: logo + button, centered in the open stage between the bottom of the
// valance (y~33) and the back edge of the floor (y~186).
const TITLE_CENTER_Y = 110;
const TITLE_AREA = { x0: 64, y0: TITLE_CENTER_Y - 48, x1: 402, y1: TITLE_CENTER_Y + 48 };
// Game: between the main curtains, from under the valance to the front of the stage.
const GAME_AREA = { x0: 64, y0: 38, x1: 402, y1: VIEW_HEIGHT };
// Pool of light around the logo and button (follows the title's position).
const SPOTLIGHT = { x: 233, y: TITLE_CENTER_Y - 1, rx: 58, ry: 50 };

type Phase = "title" | "changing" | "game";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type HomeStageProps = {
    isLoggedIn: boolean;
    history: ReactNode;
    solvedToday: TodaysWin | null;
    isAdmin: boolean;
};

export function HomeStage({
    isLoggedIn,
    history,
    solvedToday,
    isAdmin,
}: HomeStageProps) {
    const { layout, setCurtains, moveCurtains, setCurtainsInFront } = useStage();
    const [phase, setPhase] = useState<Phase>("title");
    const [spotlight, animateSpotlight] = useAnimate<HTMLCanvasElement>();
    const flicker = useRef<AnimationPlaybackControls | null>(null);
    // While the spotlight is on, the title sits above it so only the stage is lit,
    // not the logo/button. It drops back under the curtains when the light goes off.
    const [lit, setLit] = useState(false);

    // draw the spotlight once (it's switched on and off with opacity)
    useEffect(() => {
        paintStage(spotlight.current, renderSpotlight(SPOTLIGHT));
    }, [spotlight]);

    const lightsOn = useCallback(async () => {
        const el = spotlight.current;
        if (!el) return;
        setLit(true);
        if (prefersReducedMotion()) {
            animateSpotlight(el, { opacity: 1 }, { duration: 0 });
            return;
        }
        // stutter on like an old lamp warming up...
        flicker.current = animateSpotlight(
            el,
            { opacity: [0, 0.8, 0.1, 0.9, 0.3, 1] },
            { duration: 0.9, times: [0, 0.12, 0.25, 0.45, 0.6, 1], ease: "linear" },
        );
        await flicker.current;
        // ...then keep flickering now and then
        flicker.current = animateSpotlight(
            el,
            { opacity: [1, 1, 0.8, 1, 1, 0.55, 0.95, 0.7, 1, 1] },
            { duration: 7, times: [0, 0.3, 0.32, 0.35, 0.7, 0.71, 0.73, 0.75, 0.78, 1], ease: "linear", repeat: Infinity },
        );
    }, [spotlight, animateSpotlight]);

    const lightsOff = useCallback(() => {
        setLit(false);
        flicker.current?.stop();
        if (spotlight.current) animateSpotlight(spotlight.current, { opacity: 0 }, { duration: 0.15 });
    }, [spotlight, animateSpotlight]);

    // Curtains start closed and open when the page loads, then the spotlight
    // comes on. Runs before paint so the title never shows uncovered.
    useLayoutEffect(() => {
        let cancelled = false;
        setCurtainsInFront(true);
        setCurtains(0);
        moveCurtains(1, { duration: 1.4, ease: "easeInOut" }).then(() => {
            if (!cancelled) void lightsOn();
        });
        return () => {
            cancelled = true;
            flicker.current?.stop();
            setCurtainsInFront(false);
            setCurtains(1);
        };
    }, [setCurtains, moveCurtains, setCurtainsInFront, lightsOn]);

    const startGame = async () => {
        setPhase("changing");
        lightsOff();
        await moveCurtains(0, { duration: 0.9, ease: "easeInOut" }); // close over the title
        setPhase("game"); // swap the scene while the curtains are shut
        await wait(250);
        await moveCurtains(1, { duration: 0.5, ease: "easeOut" }); // quickly reveal the game
    };

    // Clicking Home during a game plays the transition in reverse: curtains
    // close over the game, the title comes back, curtains open, lights on.
    const phaseRef = useRef(phase);
    useEffect(() => {
        phaseRef.current = phase;
    }, [phase]);

    useEffect(() => {
        let leaving = false;
        const backToTitle = async () => {
            if (phaseRef.current !== "game" || leaving) return;
            leaving = true;
            await moveCurtains(0, { duration: 0.9, ease: "easeInOut" }); // game stays up until covered
            setPhase("title"); // swap while the curtains are shut
            await wait(250);
            await moveCurtains(1, { duration: 0.9, ease: "easeInOut" });
            leaving = false;
            void lightsOn();
        };
        window.addEventListener(HOME_EVENT, backToTitle);
        return () => window.removeEventListener(HOME_EVENT, backToTitle);
    }, [moveCurtains, lightsOn]);

    const title = layout?.rect(TITLE_AREA.x0, TITLE_AREA.y0, TITLE_AREA.x1, TITLE_AREA.y1);
    const game = layout?.rect(GAME_AREA.x0, GAME_AREA.y0, GAME_AREA.x1, GAME_AREA.y1);

    return (
        <>
            {/* above the curtains and content; "screen" blending brightens whatever it lands on */}
            <motion.canvas
                ref={spotlight}
                width={VIEW_WIDTH}
                height={VIEW_HEIGHT}
                aria-hidden
                className={`${stageCanvasClass} z-30 mix-blend-screen`}
                style={{ opacity: 0 }}
            />

            {/* still scrolls on small screens, but the scrollbar is hidden so the board never shifts */}
            {layout && phase === "game" && (
                <section
                    className="fixed overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    style={game}
                    aria-label="Game"
                >
                    <Game isLoggedIn={isLoggedIn} history={history} solvedToday={solvedToday} isAdmin={isAdmin} />
                </section>
            )}

            {layout && phase !== "game" && (
                <section
                    className={`fixed flex flex-col items-center justify-center gap-[8%] ${lit ? "z-40" : ""}`}
                    style={title}
                    aria-label="Title"
                >
                    {/* each logo pixel = 2 stage pixels, so it sits on the stage's pixel grid */}
                    <PixelLogo pixelSize={layout.scale * 2} />
                    <button
                        type="button"
                        onClick={startGame}
                        disabled={phase !== "title"}
                        className="border-2 border-[#5c3c37] bg-[#2b1419] px-6 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#f1e4d3] shadow-[4px_4px_0_#0d0607] transition-colors hover:cursor-pointer hover:bg-[#3a1c22] hover:text-[#e8b77a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#0d0607] disabled:cursor-default"
                    >
                        Start game
                    </button>
                </section>
            )}
        </>
    );
}
