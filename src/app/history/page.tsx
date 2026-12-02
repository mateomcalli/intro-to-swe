"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { getPuzzleDate } from "@/lib/getDayOfYear";

type GameRecord = {
  id: string;
  date: string;
  result: "Won" | "Lost";
  guesses: number;
};

type SavedGame = {
  userId: string;
  puzzleDate: string;
  guesses: number;
  win: boolean;
}



const dayInMilliseconds = 24 * 60 * 60 * 1000;

function getDay(date: string) {
  return Date.parse(`${date}T00:00:00Z`) / dayInMilliseconds;
}

export default function HistoryPage() {
  const [filter, setFilter] = useState("All");
  const [games, setGames] = useState<GameRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const today = getDay(getPuzzleDate());

  useEffect(() => {
    let controller: AbortController | undefined;

    async function loadHistory() {
      controller?.abort();

      const requestController = new AbortController();
      controller = requestController;

      setLoading(true);
      setError(null);

      try {
        const response = await axios.get<{ games: SavedGame[] }>(
          "/api/game-results",
          { signal: requestController.signal }
        );

        const records: GameRecord[] = [];

        for (const game of response.data.games) {
          records.push({
            id: game.puzzleDate,
            date: game.puzzleDate,
            result: game.win ? "Won" : "Lost",
            guesses: game.guesses,
          });
        }

        if (!requestController.signal.aborted) {
          setGames(records);
        }
      } catch (err) {
        if (!requestController.signal.aborted) {
          setError(
            axios.isAxiosError(err) && err.response?.status === 401
              ? "Please log in to view your history."
              : "Could not load your history. Try refreshing."
          );
        }
      } finally {
        if (!requestController.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadHistory();

    function refreshHistory() {
      void loadHistory();
    }

    window.addEventListener("pilot:history-updated", refreshHistory);

    return () => {
      controller?.abort();
      window.removeEventListener("pilot:history-updated", refreshHistory);
    };
  }, []);

  const wins = games.filter((game) => game.result === "Won").length;
  const winPercentage =
    games.length === 0 ? 0 : Math.round((wins / games.length) * 100);

  // Calculate streaks from oldest to newest.
  const sortedGames = [...games].sort(
    (a, b) => getDay(a.date) - getDay(b.date)
  );

  let streak = 0;
  let maxStreak = 0;
  let previousDay: number | null = null;

  for (const game of sortedGames) {
    const day = getDay(game.date);

    if (game.result === "Lost") {
      streak = 0;
    } else if (previousDay !== null && day === previousDay + 1) {
      streak += 1;
    } else {
      streak = 1;
    }

    maxStreak = Math.max(maxStreak, streak);
    previousDay = day;
  }

  // Yesterday's streak remains active until today's puzzle is missed/lost.
  let currentStreak = 0;

  if (
    previousDay !== null &&
    (previousDay === today || previousDay === today - 1)
  ) {
    currentStreak = streak;
  }

  const statistics = [
    { label: "Played", value: games.length },
    { label: "Win %", value: winPercentage },
    { label: "Current Streak", value: currentStreak },
    { label: "Max Streak", value: maxStreak },
  ];

  const filteredGames = [...games]
    .sort((a, b) => getDay(b.date) - getDay(a.date))
    .filter((game) => filter === "All" || game.result === filter);

  if (loading) {
  return (
    <p className="p-8 text-center" role="status">
      Loading your history...
    </p>
  );
}

if (error) {
  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-md rounded-xl border border-stage-border bg-stage-surface p-8 text-center text-stage-text shadow-lg">
      <p role="alert">{error}</p>
      <Link 
        href="/login" 
        className="mt-4 inline-block rounded-lg bg-stage-gold px-4 py-2 font-semibold text-stage-surface hover:opacity-90"
      >
        Go to login
      </Link>
      </div>
    </div>
  );
}

  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-2xl rounded-xl border border-stage-border bg-stage-surface p-6 text-stage-text shadow-lg">
        <h1 className="text-center text-xl font-bold uppercase tracking-wide">
          Statistics
        </h1>

        <div className="mx-auto my-8 grid max-w-sm grid-cols-4 gap-2">
          {statistics.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-4xl font-medium text-stage-gold sm:text-5xl">
                {stat.value}
              </p>
              <p className="mx-auto mt-2 max-w-16 text-xs leading-tight text-stage-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-4 border-t border-stage-border pt-6">
          <h2 className="mb-4 text-lg font-semibold">Game History</h2>

          <label htmlFor="history-filter" className="mr-2 text-sm">
            Show:
          </label>

          <select
            id="history-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-stage-border bg-stage-surface-hi p-2 text-sm text-stage-text outline-none focus:border-stage-gold"
          >
            <option value="All">All games</option>
            <option value="Won">Wins</option>
            <option value="Lost">Losses</option>
          </select>
        </div>

        {games.length === 0 ? (
          <div className="py-6 text-center">
            <p className="mb-3">You haven’t played any games yet.</p>
            <Link href="/" className="text-green-400 underline">
              Play today’s puzzle
            </Link>
          </div>
        ) : filteredGames.length === 0 ? (
          <p className="py-6 text-center">
            No games match this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Sample game results</caption>

              <thead>
                <tr className="border-b border-stage-border text-stage-muted">
                  <th scope="col" className="p-3">Date</th>
                  <th scope="col" className="p-3">Result</th>
                  <th scope="col" className="p-3">Guesses</th>
                </tr>
              </thead>

              <tbody>
                {filteredGames.map((game) => (
                  <tr key={game.id} className="border-b border-stage-border">
                    <td className="whitespace-nowrap p-3">{game.date}</td>
                    <td className="p-3">
                      <span
                        className={`inline-block rounded px-2 py-1 font-semibold ${
                          game.result === "Won"
                            ? "bg-[#538d4e] text-white"
                            : "bg-[#3a3a3c] text-white"
                        }`}
                      >
                        {game.result}
                      </span>
                    </td>
                    <td className="p-3">{game.guesses}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}