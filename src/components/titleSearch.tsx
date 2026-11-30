"use client";

import { useId, useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { ShowOption } from "@/types";
import { ShowSuggestion } from "./showSuggestion";

const MAX_SUGGESTIONS = 5;

type TitleSearchProps = {
    shows: ShowOption[];
    // shows already guessed, hidden from suggestions
    excludeIds: Set<string>;
    disabled?: boolean;
    // a guess is in flight: keep typing allowed, but hold off on selecting
    busy?: boolean;
    onSelect: (show: ShowOption) => void;
};

function findMatches(shows: ShowOption[], query: string, excludeIds: Set<string>) {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    return shows
        .filter((show) => !excludeIds.has(show.id))
        .map((show) => ({ show, index: show.title.toLowerCase().indexOf(q) }))
        .filter(({ index }) => index !== -1)
        // titles that start with the query come first
        .sort((a, b) => a.index - b.index || a.show.title.localeCompare(b.show.title))
        .slice(0, MAX_SUGGESTIONS)
        .map(({ show }) => show);
}

export function TitleSearch({ shows, excludeIds, disabled = false, busy = false, onSelect }: TitleSearchProps) {
    const listId = useId();
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const matches = useMemo(() => findMatches(shows, query, excludeIds), [shows, query, excludeIds]);
    const showList = open && query.trim().length > 0;

    const select = (show: ShowOption) => {
        if (busy) return; // keep the query so the user can press Enter again
        onSelect(show);
        setQuery("");
        setOpen(false);
        setActiveIndex(0);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown" && matches.length) {
            e.preventDefault();
            setOpen(true);
            setActiveIndex((i) => (i + 1) % matches.length);
        } else if (e.key === "ArrowUp" && matches.length) {
            e.preventDefault();
            setActiveIndex((i) => (i - 1 + matches.length) % matches.length);
        } else if (e.key === "Enter" && showList && matches[activeIndex]) {
            e.preventDefault();
            select(matches[activeIndex]);
        } else if (e.key === "Escape") {
            setOpen(false);
        }
    };

    return (
        <div className="relative min-w-0 flex-1">
            <div className="flex h-10 items-center gap-2 border-2 border-stage-border bg-stage-surface px-3 text-stage-text shadow-[4px_4px_0_#0d0607] transition-colors focus-within:border-stage-gold">
                <input
                    type="text"
                    role="combobox"
                    aria-expanded={showList}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={showList && matches[activeIndex] ? `${listId}-${activeIndex}` : undefined}
                    aria-label="Search for a title"
                    placeholder={disabled ? "Come back tomorrow for a new show" : "Search for a title"}
                    value={query}
                    disabled={disabled}
                    autoComplete="off"
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setOpen(true);
                        setActiveIndex(0);
                    }}
                    onFocus={() => setOpen(true)}
                    onBlur={() => setOpen(false)}
                    onKeyDown={handleKeyDown}
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-stage-muted disabled:cursor-not-allowed"
                />
                <Search size={16} className="shrink-0 text-stage-muted" aria-hidden />
            </div>

            {showList && (
                <ul
                    id={listId}
                    role="listbox"
                    className="absolute top-full right-0 left-0 z-10 mt-2 border-2 border-stage-border bg-stage-surface p-1 text-stage-text shadow-[4px_4px_0_#0d0607]"
                >
                    {matches.length === 0 ? (
                        <li className="px-2 py-4 text-center text-xs text-stage-muted">No shows match &ldquo;{query.trim()}&rdquo;</li>
                    ) : (
                        matches.map((show, i) => (
                            <ShowSuggestion
                                key={show.id}
                                id={`${listId}-${i}`}
                                show={show}
                                query={query}
                                active={i === activeIndex}
                                onSelect={select}
                                onHover={() => setActiveIndex(i)}
                            />
                        ))
                    )}
                </ul>
            )}
        </div>
    );
}
