import "server-only";
import type { Show, ShowOption, Hint } from "@/types";
import { getAllShows, getTargetShow } from "../shows/getShows";
import { compare } from "./guess";

const getHintScore = (hint: Hint): number => {
    if (hint === "correct") {
        return 5;
    } else if (hint === "partial") {
        return 2;
    } else {
        return 1;
    }
};
const calculateScore = (candidate: Show, target: Show, guessedShows: Show[]): number => {
    let score = 0;
    for (const guessedShow of guessedShows) {
        const actualHints = compare(guessedShow, target).hints;
        const candidateHints = compare(guessedShow, candidate).hints;
        if (actualHints.genres === candidateHints.genres) {score += getHintScore(actualHints.genres);}
        if (actualHints.releaseYear === candidateHints.releaseYear) {score += getHintScore(actualHints.releaseYear);}
        if (actualHints.network === candidateHints.network) {score += getHintScore(actualHints.network);}
        if (actualHints.seasons === candidateHints.seasons) {score += getHintScore(actualHints.seasons);}
        if (actualHints.imdbRating === candidateHints.imdbRating) {score += getHintScore(actualHints.imdbRating);}
        if (actualHints.avgRuntimeMinutes === candidateHints.avgRuntimeMinutes) {score += getHintScore(actualHints.avgRuntimeMinutes);}
        if (actualHints.contentRating === candidateHints.contentRating) {score += getHintScore(actualHints.contentRating);}
    }

    return score;
};

export const getMultipleChoiceOptions = (guessedShows: Show[]): ShowOption[] => {
    const target = getTargetShow();
    const guessedIds = new Set(guessedShows.map((show) => show.id));
    const candidates = getAllShows().filter((show) =>show.id !== target.id && !guessedIds.has(show.id));
    const scoredCandidates = candidates.map((show) => ({show,score: calculateScore(show, target, guessedShows) }));
    scoredCandidates.sort((a, b) => b.score - a.score);
    const incorrectOptions = scoredCandidates.slice(0, 3).map((candidate) => candidate.show);
    const options = [target].concat(incorrectOptions);
    for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = options[i];
        options[i] = options[j];
        options[j] = temp;
    }
    return options.map((show) => ({id: show.id, title: show.title, releaseYear: show.releaseYear}));
};