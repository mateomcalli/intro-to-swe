import { NextResponse } from "next/server";
import { PutCommand, paginateQuery } from "@aws-sdk/lib-dynamodb";
import { getSession } from "@/lib/auth";
import { db } from "@/server/db/client";
import {getAllShows, getTargetShow,} from "@/server/shows/getShows";
import { compare } from "@/server/game/guess";
import { getPuzzleDate } from "@/lib/getDayOfYear";

const MAX_GUESSES = 9;

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Please log in to save your result." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request." },
        { status: 400 }
      );
    }

    const { guessIds, puzzleDate, multipleChoiceIds } = body;

    if (
      !Array.isArray(guessIds) ||
      guessIds.length === 0 ||
      guessIds.length > MAX_GUESSES ||
      !guessIds.every(
        (id: unknown) => typeof id === "string" && id.length > 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid guesses." },
        { status: 400 }
      );
    }
    if (
      !Array.isArray(multipleChoiceIds) ||
      ![0, 4].includes(multipleChoiceIds.length) ||
      !multipleChoiceIds.every(
        (id: unknown) => typeof id === "string" && id.length > 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid multiple choice options." },
        { status: 400 }
      );
    }
    if(new Set(multipleChoiceIds).size !== multipleChoiceIds.length) {
      return NextResponse.json(
        { error: "Duplicate multiple choice options are not allowed." },
        { status: 400 }
      );
    }

    if (new Set(guessIds).size !== guessIds.length) {
      return NextResponse.json(
        { error: "Duplicate guesses are not allowed." },
        { status: 400 }
      );
    }

    const now = new Date();
    const today = getPuzzleDate(now);;

    if (puzzleDate !== today) {
      return NextResponse.json(
        { error: "The daily puzzle has changed. Refresh to play today’s puzzle." },
        { status: 409 }
      );
    }

    const shows = getAllShows();

    for (const id of guessIds) {
      if (!shows.some((show) => show.id === id)) {
        return NextResponse.json(
          { error: "A guessed show was not recognized." },
          { status: 400 }
        );
      }
    }
    for (const id of multipleChoiceIds) {
      if (!shows.some((show) => show.id === id)) {
        return NextResponse.json(
          { error: "A multiple choice option was not recognized." },
          { status: 400 }
        );
      }
    }

    const target = getTargetShow(now);
    const winningIndex = guessIds.indexOf(target.id);
    const won = winningIndex !== -1;

    if (won && winningIndex !== guessIds.length - 1) {
      return NextResponse.json(
        { error: "Guesses cannot continue after winning." },
        { status: 400 }
      );
    }

    if (!won && guessIds.length < MAX_GUESSES) {
      return NextResponse.json(
        { error: "The game has not ended yet." },
        { status: 400 }
      );
    }

    if((guessIds.length === MAX_GUESSES && multipleChoiceIds.length !== 4) || guessIds.length < MAX_GUESSES && multipleChoiceIds.length !== 0) {
      return NextResponse.json(
        { error: "Invalid multiple choice options." },
        { status: 400 }
      );
    }
    if(guessIds.length === MAX_GUESSES && !multipleChoiceIds.includes(guessIds[guessIds.length - 1])) {
      return NextResponse.json(
        { error: "The last guess must be one of the multiple choice options." },
        { status: 400 }
      );
    }


    const result = {
      userId: session.userId,
      puzzleDate: today,
      win: won,
      guesses: guessIds.length,
      guessIds: guessIds,
      multipleChoiceIds: multipleChoiceIds,
      completedAt: now.toISOString(),
    };

    await db.send(
      new PutCommand({
        TableName: "pilot-games",
        Item: result,
        ConditionExpression: "attribute_not_exists(userId)",
      })
    );

    return NextResponse.json(
      { saved: true, result },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "ConditionalCheckFailedException"
    ) {
      return NextResponse.json({
        saved: true,
        alreadySaved: true,
        message: "A result is already saved for this puzzle.",
      });
    }

    console.error(
  "Saving game result failed:",
  error instanceof Error ? error.name : "Unknown error"
);
    
    return NextResponse.json(
      { error: "Could not save your result. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Please log in to view your history." },
        { status: 401 }
      );
    }

    const games: Record<string, unknown>[] = [];

    const pages = paginateQuery(
        { client: db },
        {
            TableName: "pilot-games",
            KeyConditionExpression: "userId = :userId",
            ExpressionAttributeValues: {
                ":userId": session.userId,
            },
            ScanIndexForward: false,
            ConsistentRead: true,
        }
    );

    for await (const page of pages) {
        games.push(...(page.Items ?? []));
    }
    const today = getPuzzleDate()
    const completedGame = games.find((game) => game.puzzleDate === today);
    if(completedGame && Array.isArray(completedGame.guessIds)) {
      const shows = getAllShows();
      const target = getTargetShow();
      const restoredGuesses = [];
      for (const guessId of completedGame.guessIds) {
        const guessedShow = shows.find((show) => show.id === guessId);
        if (guessedShow) {
          const result = compare(guessedShow, target);
          const { day : _day, ...show} = result.show;
          restoredGuesses.push({ ...result, show });
        }
      }
      completedGame.restoredGuesses = restoredGuesses;
      if(Array.isArray(completedGame.multipleChoiceIds)) {
        const restoredOptions = [];
        for (const optionId of completedGame.multipleChoiceIds) {
          const optionShow = shows.find((show) => show.id === optionId);
          if (optionShow) {
            restoredOptions.push({
              id: optionShow.id,
              title: optionShow.title,
              releaseYear: optionShow.releaseYear,
            });
          }      
        }
        completedGame.restoredOptions = restoredOptions;
      }
    }

    return NextResponse.json(
        { games },
        { headers: { "Cache-Control": "no-store" } }
    );

} catch (error) {
    console.error(
      "Loading history failed:",
      error instanceof Error ? error.name : "Unknown error"
    );

    return NextResponse.json(
      { error: "Could not load game history." },
      { status: 500 }
    );
  }
}