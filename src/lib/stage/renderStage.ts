// AI generated styling (stage)

// Pixel-art theater stage, drawn procedurally into a 480x250 pixel buffer.
//
// Every element (wall, backdrop, floor, curtains, valance, proscenium arch,
// apron) has its own draw function so individual layers can later be
// re-rendered with different parameters, e.g. to animate the curtains.
//
// The buffer is plain RGBA, so it can be painted onto a <canvas> with
// putImageData in the browser, or encoded to PNG in Node for previews.
//
// This file intentionally has no imports so it can run directly in Node.

export const STAGE_WIDTH = 480;
export const STAGE_HEIGHT = 250;

/**
 * Visible window of the drawing: it ends at the outer edge of the carved arch
 * on both sides (columns 9..456), so the wall beyond the arch is never shown.
 */
export const VIEW_LEFT = 9;
export const VIEW_WIDTH = 448;
/** The view ends at the bottom of the stage's front face (the apron and steps are cropped off). */
export const VIEW_HEIGHT = 225;

export type Raster = { width: number; height: number; data: Uint8ClampedArray<ArrayBuffer> };
type RGB = readonly [number, number, number];

export function createRaster(width = STAGE_WIDTH, height = STAGE_HEIGHT): Raster {
    return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}

function hex(value: string): RGB {
    const n = Number.parseInt(value.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function put(r: Raster, x: number, y: number, c: RGB) {
    if (x < 0 || y < 0 || x >= r.width || y >= r.height) return;
    const i = (y * r.width + x) * 4;
    r.data[i] = c[0];
    r.data[i + 1] = c[1];
    r.data[i + 2] = c[2];
    r.data[i + 3] = 255;
}

function fillRect(r: Raster, x0: number, y0: number, x1: number, y1: number, c: RGB) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) put(r, x, y, c);
}

const shades = (...values: string[]) => values.map(hex);
const pick = (table: RGB[], level: number) => table[Math.max(0, Math.min(table.length - 1, Math.round(level)))];

// ---------------------------------------------------------------------------
// Palette (sampled from the reference art, artifacts flattened)
// ---------------------------------------------------------------------------

const P = {
    backdrop: hex("#19101c"),
    wall: shades("#140b10", "#190d13", "#1e1016", "#241318"),

    curtain: shades("#1c0a12", "#250c16", "#300f1b", "#3e1420", "#521b27", "#66232f"),
    backCurtain: shades("#1b0b13", "#220d16", "#2a101b", "#33131f", "#3d1723"),

    floor: shades(
        "#1f121a", "#28161d", "#311b20", "#3a2023", "#432626",
        "#4d2c2a", "#57332f", "#613a34", "#6b433b", "#754c42",
    ),

    moldEdge: hex("#3f2124"),
    mold: hex("#4a2c28"),
    moldLit: hex("#57342d"),
    moldShadow: hex("#3d1f1c"),
    moldHi: hex("#63423c"),
    moldOuter: hex("#4c322e"),
    recess: shades("#1f1314", "#241516", "#2a1a1a"),

    ornBg: hex("#221213"),
    ornDark: hex("#170908"),
    ornLine: hex("#372524"),
    ornStroke: hex("#523a37"),
    ornHi: hex("#6a504c"),
    panelBg: hex("#201115"),

    lipHi: hex("#5c3c37"),
    lip: hex("#4a2c2a"),
    lipFace: shades("#2c181a", "#381e20", "#412728"),
    lipUnder: hex("#1d1012"),
    apron: hex("#170c0b"),
    panelEdge: hex("#28150f"),
    panelInner: hex("#120807"),
    panelHi: hex("#2e1a14"),

    stepTread: hex("#6b4840"),
    stepNose: hex("#7a564b"),
    stepEdge: hex("#55362f"),
    stepRiser: hex("#2c1713"),
    stepRiserDark: hex("#1f0f0c"),
};

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

/** Vertical center line of the stage (the boundary between columns 232 and 233). */
export const CENTER_X = 233;
/** Mirror a pixel column across the stage center (232 <-> 233, 39 <-> 426). */
const mirror = (x: number) => 2 * CENTER_X - 1 - x;

// Inner edge of the proscenium arch is a superellipse: vertical sides at
// x=39 / x=426 below the springline, rising to a gentle crown at the top.
const ARCH_A = 194; // inner half width
const ARCH_B = 67; // rise of the crown above the springline
const ARCH_SPRING = 88; // y where the sides turn vertical
const ARCH_N = 2.4; // superellipse exponent (2 = plain ellipse)

/** y where the arch and drapes meet the floor. */
const ARCH_BASE = 212;
/** y of the stage lip; the floor runs in front of the arch bases down to here. */
export const STAGE_FRONT = 220;
/** y where the stage floor meets the backdrop. */
const FLOOR_BACK = 186;

/**
 * Signed distance (in px, roughly) from the arch's inner edge.
 * Negative = inside the opening, positive = into the arch.
 */
function archDistance(px: number, py: number): number {
    const u = Math.abs(px - CENTER_X);
    if (py >= ARCH_SPRING) return u - ARCH_A;
    const v = ARCH_SPRING - py;
    const f = (d: number) => (u / (ARCH_A + d)) ** ARCH_N + (v / (ARCH_B + d)) ** ARCH_N;
    let lo = -ARCH_B + 1;
    let hi = 120;
    if (f(lo) < 1) return lo; // deep inside the opening
    for (let i = 0; i < 22; i++) {
        const mid = (lo + hi) / 2;
        if (f(mid) > 1) lo = mid;
        else hi = mid;
    }
    return (lo + hi) / 2;
}

/** y of the arch's inner edge at column x (inside the opening's width). */
export function archInnerY(x: number): number {
    const u = Math.min(Math.abs(x + 0.5 - CENTER_X), ARCH_A);
    return ARCH_SPRING - ARCH_B * (1 - (u / ARCH_A) ** ARCH_N) ** (1 / ARCH_N);
}

// Arc-length lookup so ornaments can run continuously around the arch band.
const BAND_MID = 21;
const ARC_TABLE = (() => {
    const steps = 512;
    const ax = ARCH_A + BAND_MID;
    const by = ARCH_B + BAND_MID;
    const pt = (t: number) => {
        const th = (t * Math.PI) / 2;
        return [ax * Math.cos(th) ** (2 / ARCH_N), by * Math.sin(th) ** (2 / ARCH_N)];
    };
    // cumulative length measured from the crown (t=1) down to the springline (t=0)
    const len = new Float64Array(steps + 1);
    let prev = pt(1);
    for (let i = 1; i <= steps; i++) {
        const cur = pt(1 - i / steps);
        len[i] = len[i - 1] + Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
        prev = cur;
    }
    return len;
})();

/** Distance along the arch band from the crown, for a pixel at offset d. */
function arcPosition(px: number, py: number, d: number): number {
    const steps = ARC_TABLE.length - 1;
    if (py >= ARCH_SPRING) return ARC_TABLE[steps] + (py - ARCH_SPRING);
    const u = Math.abs(px - CENTER_X) / (ARCH_A + d);
    const v = (ARCH_SPRING - py) / (ARCH_B + d);
    const th = Math.atan2(v ** (ARCH_N / 2), u ** (ARCH_N / 2)); // 0 = side, pi/2 = crown
    const t = 1 - th / (Math.PI / 2);
    const i = Math.min(steps - 1, Math.floor(t * steps));
    const frac = t * steps - i;
    return ARC_TABLE[i] + (ARC_TABLE[i + 1] - ARC_TABLE[i]) * frac;
}

// ---------------------------------------------------------------------------
// Small pixel-art helpers
// ---------------------------------------------------------------------------

/** Plot a spiral scroll: starts at radius r and winds inward. */
function spiral(r: Raster, cx: number, cy: number, radius: number, turns: number, start: number, dir: 1 | -1, c: RGB) {
    const total = turns * Math.PI * 2;
    for (let a = 0; a <= total; a += 0.04) {
        const rr = radius * (1 - a / (total * 1.15));
        put(r, Math.round(cx + Math.cos(start + dir * a) * rr), Math.round(cy + Math.sin(start + dir * a) * rr), c);
    }
}

/** Plot a straight 1px line (Bresenham). */
function line(r: Raster, x0: number, y0: number, x1: number, y1: number, c: RGB) {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
        put(r, x0, y0, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
    }
}

/** Run a draw callback for a shape and its mirror image across the stage center. */
function mirrored(draw: (m: (x: number) => number) => void) {
    draw((x) => x);
    draw(mirror);
}

// Running scroll motif for the arch band: 16 columns repeat along the arch,
// 9 rows span the band from its outer edge (row 0) to its inner edge (row 8).
// '#' = stroke, '+' = highlighted stroke.
const BAND_TILE = [
    "................",
    "..####......##..",
    ".#....#....#..#.",
    "#..##..#..#..#..",
    "#.#+.#..##..#...",
    "#..#.#......#..#",
    ".#..#........##.",
    "..##............",
    "................",
];

// ---------------------------------------------------------------------------
// Layers
// ---------------------------------------------------------------------------

/** Dark auditorium wall behind the proscenium. */
export function drawWall(r: Raster) {
    for (let y = 0; y < r.height; y++) {
        for (let x = 0; x < r.width; x++) {
            const edge = Math.min(x, r.width - 1 - x);
            put(r, x, y, pick(P.wall, edge < 3 ? 0 : edge < 6 ? 1 : 2));
        }
    }
}

/** The flat black backdrop at the back of the stage. */
export function drawBackdrop(r: Raster) {
    fillRect(r, 30, 0, 436, FLOOR_BACK, P.backdrop);
}

/** Perspective wooden floor with a soft elliptical spotlight. */
export function drawFloor(r: Raster) {
    for (let y = FLOOR_BACK; y < STAGE_FRONT; y++) {
        const t = (y - FLOOR_BACK) / (STAGE_FRONT - 1 - FLOOR_BACK); // 0 back -> 1 front
        const plank = 4.6 + 1.6 * t; // plank width in px, wider toward the front
        for (let x = 0; x < r.width; x++) {
            const px = x + 0.5;
            let level = 0.6 + t * 4.2 + (1 - Math.abs(px - CENTER_X) / 240) * 1.4;

            // spotlight pool
            const sx = (px - 234) / 128;
            const sy = (y + 0.5 - 208) / 10;
            const s = sx * sx + sy * sy;
            if (s <= 1) level += 2.6;
            else if (s <= 1.25 && (x + y) % 2 === 0) level += 1; // dithered falloff

            // plank seams converge toward the stage center
            const fx = (px - CENTER_X) / plank;
            const plankIndex = Math.floor(fx);
            if (fx - plankIndex < 1 / plank) level -= 1.8;
            // staggered board ends
            else if ((y - FLOOR_BACK + ((plankIndex * 7) & 15)) % 16 === 0) level -= 1;

            if (y <= FLOOR_BACK + 2) level = Math.min(level, 1); // floor fades into the dark at the back
            put(r, x, y, pick(P.floor, level));
        }
    }
}

type CurtainOptions = {
    /** 0 = fully closed across the opening, 1 = open (as in the reference). */
    open?: number;
};

/** Darker legs (side curtains) set back behind the front drapes. */
export function drawBackCurtains(r: Raster, { open = 1 }: CurtainOptions = {}) {
    const width = Math.round(54 + (CENTER_X - 64 - 54) * (1 - open)); // 54px when open
    const bottom = 196;
    mirrored((m) => {
        for (let i = 0; i < width; i++) {
            const x = m(64 + i);
            const pleat = [0, 1, 2, 3, 2, 1, 1][i % 7];
            // hang all the way up to the arch so no top edge shows under the valance
            const top = Math.floor(archInnerY(x));
            for (let y = top; y < bottom; y++) {
                const fade = y > bottom - 6 ? -1 : 0; // shadowed hem
                put(r, x, y, pick(P.backCurtain, pleat + fade));
            }
        }
    });
}

/** Front red drapes (the main curtain), hanging just inside the arch. */
export function drawFrontDrapes(r: Raster, { open = 1 }: CurtainOptions = {}) {
    // 25px each side when open; meets in the middle (194px each) when closed
    const width = Math.round(25 + (CENTER_X - 39 - 25) * (1 - open));
    const bottom = ARCH_BASE - 1;
    mirrored((m) => {
        const right = m(39) !== 39; // the right drape catches more light
        for (let i = 0; i < width; i++) {
            const x = m(39 + i);
            // pleats are anchored to the leading edge so the fabric visibly slides
            const fromEdge = width - 1 - i;
            let pleat = [1, 2, 3, 2, 0][fromEdge % 5] + (right ? 1 : 0);
            if (i < 2) pleat -= 1; // tucked behind the arch
            if (fromEdge === 0) pleat = 4; // lit leading edge
            const top = Math.floor(archInnerY(x));
            for (let y = top; y < bottom; y++) {
                const hem = y >= bottom - 3 ? 1 : 0;
                put(r, x, y, pick(P.curtain, pleat + hem));
            }
        }
    });
}

// Swag spans along the top of the opening (left half; mirrored for the right).
// A short scalloped valance: many shallow swags, so the top of the stage
// stays open for the game UI.
const SWAGS: [number, number, number][] = [
    // [x0, x1, depth below the chord]
    [39, 58, 10],
    [58, 80, 11],
    [80, 104, 11],
    [104, 129, 10],
    [129, 155, 10],
    [155, 181, 10],
    [181, 207, 10],
];
const CENTER_SWAG: [number, number, number] = [207, mirror(207), 11];

/** Scalloped valance (swags) hanging under the arch. */
export function drawValance(r: Raster) {
    const spans: [number, number, number][] = [CENTER_SWAG];
    for (const [x0, x1, depth] of SWAGS) {
        spans.push([x0, x1, depth], [mirror(x1), mirror(x0), depth]);
    }
    for (const [x0, x1, depth] of spans) {
        const y0 = archInnerY(x0);
        const y1 = archInnerY(x1);
        const xm = (x0 + x1) / 2;
        const hw = (x1 - x0) / 2;
        const bright = xm > CENTER_X ? 0.4 : 0;
        for (let x = x0; x <= x1; x++) {
            const e = Math.abs(x + 0.5 - xm) / hw;
            const top = Math.floor(archInnerY(x)) - 1;
            const chord = y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
            const bottom = Math.round(chord + depth * (1 - e * e));
            for (let y = top; y <= bottom; y++) {
                const f = (y - top) / Math.max(1, bottom - top);
                let level =
                    f < 0.35 ? 0.8 : f < 0.6 ? 1.8 : f < 0.82 ? 2.6 : 3.6;
                if (e > 0.85) level -= 1; // ends tuck into the folds
                put(r, x, y, pick(P.curtain, level + bright));
            }
            put(r, x, bottom + 1, P.curtain[0]); // shadow under the hem
        }
    }
}

/** Ornate proscenium arch: molding, scroll band, corner panels and crest. */
export function drawProscenium(r: Raster) {
    for (let y = 0; y < ARCH_BASE; y++) {
        for (let x = 0; x < r.width; x++) {
            const px = x + 0.5;
            const py = y + 0.5;
            const dist = archDistance(px, py);
            if (dist < 0) continue; // inside the opening
            const k = Math.floor(dist) + 1; // band index, 1 = innermost

            const nearCorner = py > ARCH_SPRING - 30 && py < ARCH_SPRING + 12 && Math.abs(px - CENTER_X) > ARCH_A - 45;
            const lit = py > 150 || nearCorner;

            if (k === 1) put(r, x, y, P.moldEdge);
            else if (k <= 7) put(r, x, y, lit ? P.moldLit : P.mold);
            else if (k === 8) put(r, x, y, P.moldShadow);
            else if (k === 9) put(r, x, y, P.moldHi);
            else if (k === 10) put(r, x, y, P.moldOuter);
            else if (k <= 15) put(r, x, y, pick(P.recess, k === 11 ? 0 : k === 15 ? 2 : 1));
            else if (k === 16) put(r, x, y, P.ornLine);
            else if (k <= 25) {
                // running scroll ornament
                const s = arcPosition(px, py, dist);
                const col = ((Math.floor(s) % 16) + 16) % 16;
                const ch = BAND_TILE[25 - k][col];
                put(r, x, y, ch === "+" ? P.ornHi : ch === "#" ? P.ornStroke : P.ornBg);
            } else if (k === 26) put(r, x, y, P.ornDark);
            else if (k === 27) put(r, x, y, P.ornLine);
            else if (k === 28) put(r, x, y, P.ornDark);
            else if (k === 29) put(r, x, y, P.ornStroke);
            else if (k === 30) put(r, x, y, P.ornDark);
            else if (x >= 10 && x <= 455 && y >= 4) {
                // corner (spandrel) panels between the arch and the outer frame
                const border = x === 10 || x === 455 || y === 4;
                const inset = x === 11 || x === 454 || y === 5;
                put(r, x, y, border ? P.ornLine : inset ? P.ornDark : k === 34 ? P.ornLine : P.panelBg);
            } else {
                // wall above / beside the frame
                const edge = Math.min(x, r.width - 1 - x);
                put(r, x, y, pick(P.wall, edge < 3 ? 0 : edge < 6 ? 1 : 2));
            }
        }
    }
    drawSpandrelOrnaments(r);
    drawCrest(r);
}

function drawSpandrelOrnaments(r: Raster) {
    mirrored((m) => {
        const dir = (m(0) === 0 ? 1 : -1) as 1 | -1;
        // large rosette scroll with a double outline
        spiral(r, m(26), 21, 10, 1.7, Math.PI, dir, P.ornStroke);
        spiral(r, m(26), 21, 9, 1.5, Math.PI, dir, P.ornLine);
        spiral(r, m(26), 21, 5, 1.1, 0, dir, P.ornHi);
        // smaller scroll below it
        spiral(r, m(17), 37, 5, 1.4, -Math.PI / 2, dir, P.ornStroke);
        spiral(r, m(17), 37, 2, 1, 0, dir, P.ornHi);
        // trailing vine of curls along the top of the panel
        line(r, m(36), 16, m(42), 13, P.ornStroke);
        for (const [cx, cy] of [[45, 12], [56, 11], [67, 10], [78, 9], [89, 8]] as const) {
            spiral(r, m(cx), cy, 4, 1.1, Math.PI, dir, P.ornStroke);
            put(r, m(cx), cy, P.ornHi);
            line(r, m(cx + 4), cy, m(cx + 8), cy - 1, P.ornStroke);
        }
        // tendril curling down toward the arch
        line(r, m(13), 30, m(12), 44, P.ornStroke);
        spiral(r, m(14), 48, 3, 1, 0, dir, P.ornStroke);
    });
}

function drawCrest(r: Raster) {
    const cx = CENTER_X;
    // oval cartouche: outer ring, inner dark field
    for (let y = 0; y < 22; y++) {
        for (let x = 205; x < 261; x++) {
            const px = x + 0.5 - cx;
            const py = y + 0.5 - 9;
            const outer = (px / 17) ** 2 + (py / 11.5) ** 2;
            const inner = (px / 11.5) ** 2 + (py / 7) ** 2;
            if (inner <= 1) put(r, x, y, inner > 0.75 ? P.ornDark : hex("#221116"));
            else if (outer <= 1) {
                const ring = outer > 0.82 ? P.ornStroke : outer > 0.68 ? P.ornHi : P.ornLine;
                put(r, x, y, ring);
            }
        }
    }
    // pendant drop below the cartouche
    for (let y = 17; y <= 23; y++) {
        const half = y < 20 ? y - 16 : 23 - y;
        for (let dx = -half; dx < half; dx++) put(r, Math.round(cx + dx), y, y === 17 ? P.ornHi : P.ornStroke);
    }
    // acanthus flourishes on either side
    mirrored((m) => {
        const dir = m(0) === 0 ? -1 : 1;
        spiral(r, m(211), 13, 5, 1.2, Math.PI / 2, dir as 1 | -1, P.ornHi);
        spiral(r, m(204), 8, 4, 1.1, 0, dir as 1 | -1, P.ornStroke);
        spiral(r, m(198), 14, 3, 1, Math.PI, dir as 1 | -1, P.ornStroke);
        line(r, m(206), 16, m(215), 19, P.ornStroke);
        for (let i = 0; i < 4; i++) put(r, m(219 + i * 2), 1, P.ornHi); // crown beads
    });
}

/** Front of the stage: lip, apron panels and the center steps. */
export function drawApron(r: Raster) {
    const W = r.width;
    // lip and front face of the stage floor
    fillRect(r, 0, STAGE_FRONT, W, STAGE_FRONT + 1, P.lipHi);
    fillRect(r, 0, STAGE_FRONT + 1, W, STAGE_FRONT + 2, P.lip);
    for (let y = STAGE_FRONT + 2; y < STAGE_FRONT + 5; y++) {
        fillRect(r, 0, y, W, y + 1, pick(P.lipFace, 2 - (y - STAGE_FRONT - 2)));
    }
    fillRect(r, 0, STAGE_FRONT + 5, W, STAGE_FRONT + 6, P.lipUnder);
    fillRect(r, 0, STAGE_FRONT + 6, W, r.height, P.apron);

    // recessed panels, symmetric around the steps
    const panelTop = 230;
    const panelBottom = 245;
    mirrored((m) => {
        for (const start of [168, 124, 81, 38, -5]) {
            const a = m(start), b = m(start + 37);
            const x0 = Math.min(a, b), x1 = Math.max(a, b);
            for (let x = x0; x <= x1; x++) {
                put(r, x, panelTop, P.panelHi);
                put(r, x, panelBottom, P.panelEdge);
                for (let y = panelTop + 1; y < panelBottom; y++) {
                    put(r, x, y, x === x0 || x === x1 ? P.panelEdge : P.panelInner);
                }
            }
        }
    });

    // three steps down from the center of the stage
    const steps = [
        { y: 228, x0: 212, x1: 254 },
        { y: 235, x0: 210, x1: 256 },
        { y: 242, x0: 208, x1: 258 },
    ];
    for (const { y, x0, x1 } of steps) {
        fillRect(r, x0, y, x1, y + 1, P.stepNose);
        fillRect(r, x0, y + 1, x1, y + 2, P.stepTread);
        fillRect(r, x0, y + 2, x1, y + 3, P.stepEdge);
        fillRect(r, x0, y + 3, x1, y + 7, P.stepRiser);
        fillRect(r, x0, y + 6, x1, y + 7, P.stepRiserDark);
        put(r, x0, y + 1, P.stepEdge);
        put(r, x1 - 1, y + 1, P.stepEdge);
    }
}

// ---------------------------------------------------------------------------

/** Copy every opaque pixel of `src` onto `dst`. */
export function composite(dst: Raster, src: Raster) {
    const a = dst.data, b = src.data;
    for (let i = 0; i < b.length; i += 4) {
        if (b[i + 3] === 0) continue;
        a[i] = b[i];
        a[i + 1] = b[i + 1];
        a[i + 2] = b[i + 2];
        a[i + 3] = 255;
    }
}

/** Everything behind the page content: wall, backdrop, floor and the back legs. */
export function renderStageBack(r: Raster = createRaster()): Raster {
    drawWall(r);
    drawBackdrop(r);
    drawFloor(r);
    drawBackCurtains(r);
    return r;
}

/** The fixed frame in front of the curtains (valance, arch, apron); transparent elsewhere. */
export function renderStageFrame(r: Raster = createRaster()): Raster {
    drawValance(r);
    drawProscenium(r);
    drawApron(r);
    return r;
}

/**
 * Front layer for one animation frame: the main curtain at `open`, with the
 * pre-rendered frame on top. Reuses `out` to avoid allocating every frame.
 */
export function renderStageFront(out: Raster, frame: Raster, open: number): Raster {
    out.data.fill(0);
    drawFrontDrapes(out, { open });
    composite(out, frame);
    return out;
}

export type StageState = {
    /** 0 = curtains closed, 1 = open. */
    curtainsOpen?: number;
};

/** Draw the whole stage, back to front, into one opaque raster. */
export function renderStage(r: Raster = createRaster(), { curtainsOpen = 1 }: StageState = {}): Raster {
    renderStageBack(r);
    drawFrontDrapes(r, { open: curtainsOpen });
    composite(r, renderStageFrame());
    return r;
}
