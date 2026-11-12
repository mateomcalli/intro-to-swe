export type Show = {
    id: string;
    day: number; // this value is used to figure out whether or not a show should be the day's target show
    title: string;
    imdbRating: number;
    genres: string[];
    releaseYear: number;
    network: string;
    seasons: number;
    avgRuntimeMinutes: number;
    contentRating: string;
}

export type Hint = "correct" | "higher" | "lower" | "partial" | "wrong"

export type GuessResult = {
    show: Show
    correct: boolean
    hints: Record<"genres" | "releaseYear" | "network" | "seasons" | "imdbRating" | "avgRuntimeMinutes" | "contentRating", Hint>
}