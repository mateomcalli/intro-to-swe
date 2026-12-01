import { NextResponse } from "next/server";
import { PutCommand, paginateQuery } from "@aws-sdk/lib-dynamodb";
import { getSession } from "@/lib/auth";
import { db } from "@/server/db/client";
import {
  getAllShows,
  getTargetShow,
} from "@/server/shows/getShows";

const MAX_GUESSES = 8;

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

    const { guessIds, puzzleDate } = body;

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

    if (new Set(guessIds).size !== guessIds.length) {
      return NextResponse.json(
        { error: "Duplicate guesses are not allowed." },
        { status: 400 }
      );
    }

    const now = new Date();
    const today = now.toISOString().slice(0, 10);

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

    const result = {
      userId: session.userId,
      puzzleDate: today,
      win: won,
      guesses: guessIds.length,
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