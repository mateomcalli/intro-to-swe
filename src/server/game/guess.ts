import type { Show, Hint } from "@/types"
import { getShowByName, getTargetShow } from "../shows/getShows"

export const guess = (name: string) => { 
    const guessedShow = getShowByName(name)
    const target = getTargetShow()
    return compare(guessedShow, target)
}

export const compare = (guess: Show, target: Show) => {
    const genresShared = guess.genres.filter(g => target.genres.includes(g))
    
    const genresHint: Hint = 
        genresShared.length === 3 ? "correct" 
        : genresShared.length > 0 ? "partial" 
        : "wrong"
    
    const releaseYearHint: Hint =
        guess.releaseYear === target.releaseYear ? "correct"
        : guess.releaseYear > target.releaseYear ? "lower" 
        : "higher"

    const networkHint: Hint = guess.network === target.network ? "correct" : "wrong"
    
    const seasonsHint: Hint = 
        guess.seasons === target.seasons ? "correct"
        : guess.seasons > target.seasons ? "lower" 
        : "higher"
    
    const imdbHint: Hint = 
        guess.imdbRating === target.imdbRating ? "correct"
        : guess.imdbRating > target.imdbRating ? "lower" 
        : "higher"

    const runtimeHint: Hint =
        guess.avgRuntimeMinutes === target.avgRuntimeMinutes ? "correct"
        : guess.avgRuntimeMinutes > target.avgRuntimeMinutes ? "lower" 
        : "higher"

    const contentRatingHint: Hint = guess.contentRating === target.contentRating ? "correct" : "wrong"

    return {
        show: guess,
        correct: guess.id === target.id,
        hints: {
            genres: genresHint,
            releaseYear: releaseYearHint,
            network: networkHint,
            seasons: seasonsHint,
            imdbRating: imdbHint,
            avgRuntimeMinutes: runtimeHint,
            contentRating: contentRatingHint,
        }
    }
}