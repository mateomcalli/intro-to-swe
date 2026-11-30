"use client";

// AI generated styling (stage canvases, curtain animation)
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, type AnimationPlaybackControls, type Easing } from "motion/react";
import {
    createRaster,
    renderStageBack,
    renderStageFrame,
    renderStageFront,
    STAGE_HEIGHT,
    STAGE_WIDTH,
    VIEW_HEIGHT,
    VIEW_LEFT,
    VIEW_WIDTH,
    type Raster,
} from "@/lib/stage/renderStage";

/** Where the stage's pixel grid sits on screen (object-cover, centered). */
export type StageLayout = {
    /** CSS px per stage pixel. */
    scale: number;
    /** Screen rect (CSS px, viewport-relative) of a box given in stage pixel coordinates. */
    rect: (x0: number, y0: number, x1: number, y1: number) => { left: number; top: number; width: number; height: number };
};

type CurtainAnimation = { duration: number; ease?: Easing | Easing[] };

type StageContextValue = {
    layout: StageLayout | null;
    /** Jump the main curtain to a position (0 = closed, 1 = open) with no animation. */
    setCurtains: (open: number) => void;
    /** Animate the main curtain; resolves when it gets there. */
    moveCurtains: (open: number, animation: CurtainAnimation) => Promise<void>;
    /** Put the curtain layer in front of page content (so it can cover the UI). */
    setCurtainsInFront: (inFront: boolean) => void;
};

const StageContext = createContext<StageContextValue | null>(null);

export function useStage() {
    const value = useContext(StageContext);
    if (!value) throw new Error("useStage must be used inside <StageProvider>");
    return value;
}

/** Classes that make a VIEW_WIDTH x VIEW_HEIGHT canvas line up exactly with the stage. */
export const stageCanvasClass =
    "pointer-events-none fixed inset-x-0 top-nav h-[calc(100dvh-var(--spacing-nav))] w-full object-cover [image-rendering:pixelated]";

/** Paint a full-size stage raster onto a stage-aligned canvas (cropped to the view). */
export function paintStage(canvas: HTMLCanvasElement | null, raster: Raster) {
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    ctx.putImageData(new ImageData(raster.data, STAGE_WIDTH, STAGE_HEIGHT), -VIEW_LEFT, 0);
}

/**
 * Renders the pixel-art stage as two full-page canvases:
 * - back:  wall, backdrop, floor, back legs (always behind page content)
 * - front: main curtain + valance + arch, redrawn whenever the curtain moves
 * Page content sits between them, so a closing curtain can cover it.
 */
export function StageProvider({ children }: { children: React.ReactNode }) {
    const backRef = useRef<HTMLCanvasElement>(null);
    const frontRef = useRef<HTMLCanvasElement>(null);
    const openRef = useRef(1);
    const animationRef = useRef<AnimationPlaybackControls | null>(null);
    const frontBuffers = useRef<{ frame: Raster; out: Raster } | null>(null);
    const [layout, setLayout] = useState<StageLayout | null>(null);
    const [curtainsInFront, setCurtainsInFront] = useState(false);

    const drawFront = useCallback(() => {
        const buffers = frontBuffers.current;
        if (!buffers) return;
        renderStageFront(buffers.out, buffers.frame, openRef.current);
        paintStage(frontRef.current, buffers.out);
    }, []);

    // static layers are rendered once, before first paint (so a page that starts
    // with the curtains closed never flashes its content)
    useLayoutEffect(() => {
        paintStage(backRef.current, renderStageBack());
        frontBuffers.current = { frame: renderStageFrame(), out: createRaster() };
        drawFront();
    }, [drawFront]);

    // track where the stage pixels land on screen
    useEffect(() => {
        const canvas = backRef.current;
        if (!canvas) return;
        const measure = () => {
            const box = canvas.getBoundingClientRect();
            const scale = Math.max(box.width / VIEW_WIDTH, box.height / VIEW_HEIGHT);
            const left = box.left + (box.width - VIEW_WIDTH * scale) / 2;
            const top = box.top + (box.height - VIEW_HEIGHT * scale) / 2;
            setLayout({
                scale,
                rect: (x0, y0, x1, y1) => ({
                    left: left + (x0 - VIEW_LEFT) * scale,
                    top: top + y0 * scale,
                    width: (x1 - x0) * scale,
                    height: (y1 - y0) * scale,
                }),
            });
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(canvas);
        return () => observer.disconnect();
    }, []);

    const draw = useCallback(
        (open: number) => {
            openRef.current = open;
            drawFront();
        },
        [drawFront],
    );

    const setCurtains = useCallback(
        (open: number) => {
            animationRef.current?.stop(); // a jump cancels any curtain move in progress
            animationRef.current = null;
            draw(open);
        },
        [draw],
    );

    const moveCurtains = useCallback(
        async (open: number, { duration, ease = "easeInOut" }: CurtainAnimation) => {
            animationRef.current?.stop();
            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (reduceMotion) {
                draw(open);
                return;
            }
            const controls = animate(openRef.current, open, { duration, ease, onUpdate: draw });
            animationRef.current = controls;
            await controls;
        },
        [draw],
    );

    useEffect(() => () => animationRef.current?.stop(), []);

    const value = useMemo(
        () => ({ layout, setCurtains, moveCurtains, setCurtainsInFront }),
        [layout, setCurtains, moveCurtains],
    );

    return (
        <StageContext.Provider value={value}>
            <canvas
                ref={backRef}
                width={VIEW_WIDTH}
                height={VIEW_HEIGHT}
                aria-hidden
                className={`${stageCanvasClass} -z-20 bg-[#19101c]`}
            />
            <canvas
                ref={frontRef}
                width={VIEW_WIDTH}
                height={VIEW_HEIGHT}
                aria-hidden
                className={`${stageCanvasClass} ${curtainsInFront ? "z-20" : "-z-10"}`}
            />
            {children}
        </StageContext.Provider>
    );
}
