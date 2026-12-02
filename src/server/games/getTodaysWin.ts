import "server-only";

import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { db } from "../db/client";
import { getTargetShow } from "../shows/getShows";

import type { TodaysWin } from "@/types";
import { getPuzzleDate } from "@/lib/getDayOfYear";

// The player's saved win for today, or null. Uses the same date key as /api/game-results.
export const getTodaysWin = async (userId: string): Promise<TodaysWin | null> => {
    const today = getPuzzleDate();
    const response = await db.send(new GetCommand({
        TableName: "pilot-games",
        Key: { userId, puzzleDate: today },
        ConsistentRead: true,
    }));

    const item = response.Item;
    if (!item || item.win !== true) return null;
    return {
        guesses: typeof item.guesses === "number" ? item.guesses : 0,
        // the player already solved it, so showing the answer is fine
        showTitle: getTargetShow().title,
    };
};
