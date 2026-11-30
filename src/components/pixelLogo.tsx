"use client";

// AI generated styling (pixel logo)
import { useEffect, useRef } from "react";
import { LOGO_COLORS, LOGO_PIXELS } from "@/lib/stage/logo";

type PixelLogoProps = {
    /** Size of one logo pixel in CSS px. */
    pixelSize: number;
    /** Which wordmark to draw (defaults to the current logo; LOGO_PIXELS_THIN is the alternate). */
    pixels?: string[];
};

/** The "Pilot" wordmark, drawn pixel by pixel and scaled up without smoothing. */
export function PixelLogo({ pixelSize, pixels = LOGO_PIXELS }: PixelLogoProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const width = pixels[0].length;
    const height = pixels.length;

    useEffect(() => {
        const ctx = canvasRef.current?.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, width, height);
        pixels.forEach((row, y) => {
            [...row].forEach((cell, x) => {
                const color = LOGO_COLORS[cell];
                if (!color) return;
                ctx.fillStyle = color;
                ctx.fillRect(x, y, 1, 1);
            });
        });
    }, [pixels, width, height]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            role="img"
            aria-label="Pilot"
            className="[image-rendering:pixelated]"
            style={{ width: width * pixelSize, height: height * pixelSize }}
        />
    );
}
