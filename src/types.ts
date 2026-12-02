export type Show = {
    id: string;
    day: number;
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


export type ShowOption = Pick<Show, "id" | "title" | "releaseYear">

export type PublicGuessResult = Omit<GuessResult, "show"> & {
    show: Omit<Show, "day">
}

export type TodaysWin = { guesses: number; showTitle: string }
