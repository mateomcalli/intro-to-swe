// AI generated styling (spotlight)

// Pixel-art spotlight: a hazy beam from a lamp up and to the left of the
// stage, ending in a pool of light. Drawn as a translucent overlay (meant to be
// blended with `mix-blend-mode: screen`) using a few stepped light levels with
// dithered edges, so it reads as pixel art rather than a smooth gradient.

import { createRaster, type Raster } from "./renderStage";

export type SpotlightOptions = {
    /** Center of the pool of light, in stage pixels. */
    x: number;
    y: number;
    /** Radii of the pool, in stage pixels. */
    rx: number;
    ry: number;
    /** Lamp position (far up and to the left, off screen). */
    lampX?: number;
    lampY?: number;
};

const LIGHT: readonly [number, number, number] = [255, 222, 160];

// Light levels (alpha). Index 0 = no light.
const LEVELS = [0, 0.06, 0.08, 0.12, 0.15];

/** Convex hull (monotone chain) of a set of points. */
function hull(points: [number, number][]): [number, number][] {
    const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lower: [number, number][] = [];
    for (const p of pts) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
        lower.push(p);
    }
    const upper: [number, number][] = [];
    for (const p of pts.reverse()) {
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
        upper.push(p);
    }
    return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function insidePolygon(poly: [number, number][], x: number, y: number) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}

export function renderSpotlight({ x, y, rx, ry, lampX = -420, lampY = -170 }: SpotlightOptions): Raster {
    const r = createRaster();

    // beam = convex hull of the lamp and the pool
    const points: [number, number][] = [];
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 48) {
        points.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]);
        points.push([lampX + Math.cos(a) * 4, lampY + Math.sin(a) * 4]);
    }
    const beam = hull(points);

    for (let py = 0; py < r.height; py++) {
        for (let px = 0; px < r.width; px++) {
            const cx = px + 0.5;
            const cy = py + 0.5;
            const checker = (px + py) % 2 === 0;
            const e = ((cx - x) / rx) ** 2 + ((cy - y) / ry) ** 2; // <= 1 inside the pool

            let level = 0;
            if (e <= 0.55) level = 4; // hot center
            else if (e <= 0.68) level = checker ? 4 : 3; // dithered step
            else if (e <= 1) level = 3;
            else if (e <= 1.12) level = checker ? 3 : 2; // soft pool edge
            else if (insidePolygon(beam, cx, cy)) {
                // haze gets fainter toward the lamp
                const near = cx > x - rx * 2.2;
                level = near ? 2 : cx > x - rx * 3 ? (checker ? 2 : 1) : 1;
            }
            if (!level) continue;

            const i = (py * r.width + px) * 4;
            r.data[i] = LIGHT[0];
            r.data[i + 1] = LIGHT[1];
            r.data[i + 2] = LIGHT[2];
            r.data[i + 3] = Math.round(LEVELS[level] * 255);
        }
    }
    return r;
}
