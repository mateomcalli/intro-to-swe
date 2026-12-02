// AI generated function that maps the current day to a
// numerical value that corresponds to our database nums

/** The daily puzzle rolls over at midnight in this timezone (handles daylight saving). */
export const PUZZLE_TIME_ZONE = "America/New_York";

const easternDate = new Intl.DateTimeFormat("en-US", {
    timeZone: PUZZLE_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
});

export const getDayOfYear = (date: Date = new Date()) => {
    // calendar date as it reads in Eastern time, regardless of the server's own timezone
    const parts = Object.fromEntries(easternDate.formatToParts(date).map((p) => [p.type, p.value]));
    const year = Number(parts.year);
    const startOfYear = Date.UTC(year, 0, 1);
    const today = Date.UTC(year, Number(parts.month) - 1, Number(parts.day));
    return Math.floor((today - startOfYear) / 86400000) + 1;
};

export const getPuzzleDate = (date: Date = new Date()) => {
    return date.toLocaleDateString("en-CA", { timeZone: PUZZLE_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
}