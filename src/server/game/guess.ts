import type { Show } from "@/types"
import { getShowByName, getTargetShow } from "../shows/getShows"

export const guess = (name: string) => { 
    const guessedShow = getShowByName(name)
    const target = getTargetShow()
    return compare(guessedShow, target)
}

export const compare = (guess: Show, target: Show) => {
    // TODO: implement actual comparison function
}