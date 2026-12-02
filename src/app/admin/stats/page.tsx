import Link from "next/link";
import { redirect } from "next/navigation";
import { paginateScan } from "@aws-sdk/lib-dynamodb";
import { getSession } from "@/lib/auth";
import getUser from "@/server/users/getUser";
import { db } from "@/server/db/client";
import { getPuzzleDate } from "@/lib/getDayOfYear";

type PageProps = {
  searchParams: Promise<{
    date?: string | string[];
  }>;
};

export default async function AdminStatsPage({
  searchParams,
}: PageProps) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const users = await getUser(session.username);
  const user = users.find(
    (account) => account.userId === session.userId
  );

  if (user?.adminStatus !== true) {
    redirect("/account");
  }

  const params = await searchParams;
  const today = getPuzzleDate();
  const date = typeof params.date === "string" ? params.date : today;

  const parsedDate = new Date(`${date}T00:00:00Z`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return (
      <div className="p-8 text-center text-stage-text">
        <p>Please select a valid date.</p>
        <Link href="/admin/stats" className="text-stage-gold underline">
          Return to today
        </Link>
      </div>
    );
  }

  let gamesPlayed = 0;
  let gamesWon = 0;
  let winningGuesses = 0;

  try {
    const pages = paginateScan(
      { client: db },
      {
        TableName: "pilot-games",
        FilterExpression: "#date = :date",
        ProjectionExpression: "#win, #won, #guesses",
        ExpressionAttributeNames: {
          "#date": "puzzleDate",
          "#win": "win",
          "#won": "won",
          "#guesses": "guesses",
        },
        ExpressionAttributeValues: {
          ":date": date,
        },
        ConsistentRead: true,
      }
    );

    for await (const page of pages) {
      for (const game of page.Items ?? []) {
        const didWin =
            typeof game.win === "boolean" ? game.win : game.won;
        const validResult =
            typeof didWin === "boolean" &&
            typeof game.guesses === "number" &&
            Number.isInteger(game.guesses) &&
            game.guesses >= 1;
        if (!validResult) {
            continue;
        }
        
        gamesPlayed+=1;

        if (didWin) {
            gamesWon+=1;
            winningGuesses+=game.guesses;
        }
      }
    }
  } 
  catch (error) {
    console.error(
  "Loading admin statistics failed:",
  error instanceof Error
    ? `${error.name}: ${error.message}`
    : "Unknown error"
);

    return (
      <div className="p-8 text-center text-stage-text">
        <p role="alert">Could not load daily statistics.</p>
        <Link
          href="/admin/stats"
          className="mt-3 inline-block text-stage-gold underline"
        >
          Try again
        </Link>
      </div>
    );
  }

  const winPercentage =
    gamesPlayed === 0
      ? "—"
      : `${((gamesWon / gamesPlayed) * 100).toFixed(1)}%`;

  const averageGuesses =
    gamesWon === 0
      ? "—"
      : (winningGuesses / gamesWon).toFixed(2);

  const statistics = [
    { label: "Completed games", value: gamesPlayed },
    { label: "Wins", value: gamesWon },
    { label: "Win percentage", value: winPercentage },
    { label: "Average guesses in wins", value: averageGuesses },
  ];

  return (
    <div className="px-4 py-8">
      <section className="mx-auto max-w-3xl rounded-xl border border-stage-border bg-stage-surface p-6 text-stage-text shadow-lg">
        <h1 className="text-center text-2xl font-bold">
          Daily Statistics
        </h1>

        <p className="mt-2 text-center text-sm text-stage-muted">
          Saved results from logged-in players. Dates use Eastern Time.
        </p>

        <form
          action="/admin/stats"
          method="get"
          className="my-6 flex flex-wrap items-end gap-3"
        >
          <div>
            <label
              htmlFor="stats-date"
              className="mb-2 block text-sm"
            >
              Puzzle date
            </label>

            <input
              id="stats-date"
              name="date"
              type="date"
              defaultValue={date}
              max={today}
              required
              className="rounded-lg border border-stage-border bg-stage-surface-hi px-3 py-2 text-stage-text"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-stage-gold px-4 py-2 font-semibold text-stage-surface"
          >
            View statistics
          </button>
        </form>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {statistics.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg bg-stage-surface-hi p-4 text-center"
            >
              <p className="text-3xl font-semibold text-stage-gold">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-stage-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {gamesPlayed === 0 && (
          <p className="mt-6 text-center text-stage-muted">
            No compatible completed results for this date.
          </p>
        )}

        <Link
          href="/account"
          className="mt-6 inline-block text-stage-gold underline"
        >
          Back to account
        </Link>
      </section>
    </div>
  );
}