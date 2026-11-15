"use client";

import { useState } from "react";
import Link from "next/link";

type GameRecord = {
  id: number;
  date: string;
  result: "Won" | "Lost";
  guesses: number;
};

// Dates use YYYY-MM-DD so they can be sorted and compared.
const games: GameRecord[] = [
  { id: 1, date: "2026-10-26", result: "Won", guesses: 3 },
  { id: 2, date: "2026-10-25", result: "Won", guesses: 4 },
  { id: 3, date: "2026-10-24", result: "Lost", guesses: 6 },
  { id: 4, date: "2026-10-23", result: "Won", guesses: 2 },
  { id: 5, date: "2026-10-22", result: "Won", guesses: 3 },
  { id: 6, date: "2026-10-21", result: "Won", guesses: 4 },
];

const dayInMilliseconds = 24 * 60 * 60 * 1000;

function getDay(date: string) {
  return Date.parse(`${date}T00:00:00Z`) / dayInMilliseconds;
}

const today = getDay("2026-10-26");

export default function HistoryPage() {
  const [filter, setFilter] = useState("All");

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

  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-2xl rounded-lg border border-gray-800 bg-[#1b2029] p-6 text-white shadow-lg">
        <h1 className="text-center text-xl font-bold uppercase tracking-wide">
          Statistics
        </h1>

        <p className="mt-2 text-center text-xs text-gray-400">
          Stats used sample data, will be replaced with user data later
        </p>

        <div className="mx-auto my-8 grid max-w-sm grid-cols-4 gap-2">
          {statistics.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-4xl font-medium sm:text-5xl">
                {stat.value}
              </p>
              <p className="mx-auto mt-2 max-w-16 text-xs leading-tight">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-4 border-t border-gray-700 pt-6">
          <h2 className="mb-4 text-lg font-semibold">Game History</h2>

          <label htmlFor="history-filter" className="mr-2 text-sm">
            Show:
          </label>

          <select
            id="history-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded border border-gray-600 bg-[#1b2029] p-2 text-sm"
          >
            <option value="All">All games</option>
            <option value="Won">Wins</option>
            <option value="Lost">Losses</option>
          </select>
        </div>

        {games.length === 0 ? (
          <div className="py-6 text-center">
            <p className="mb-3">You haven’t played any games yet.</p>
            <Link href="/game" className="text-green-400 underline">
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
                <tr className="border-b border-gray-600 text-gray-400">
                  <th scope="col" className="p-3">Date</th>
                  <th scope="col" className="p-3">Result</th>
                  <th scope="col" className="p-3">Guesses</th>
                </tr>
              </thead>

              <tbody>
                {filteredGames.map((game) => (
                  <tr key={game.id} className="border-b border-gray-800">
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