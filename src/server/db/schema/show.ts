import "server-only";

export interface Show {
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
