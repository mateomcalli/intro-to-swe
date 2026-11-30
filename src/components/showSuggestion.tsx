"use client";

import type { ShowOption } from "@/types";
import { ShowPoster } from "./showPoster";

type ShowSuggestionProps = {
    show: ShowOption;
    query: string;
    active: boolean;
    id: string;
    onSelect: (show: ShowOption) => void;
    onHover: () => void;
};

// Bolds the part of the title that matches what the user typed
function HighlightedTitle({ title, query }: { title: string; query: string }) {
    const start = title.toLowerCase().indexOf(query.trim().toLowerCase());
    if (!query.trim() || start === -1) return <>{title}</>;

    const end = start + query.trim().length;
    return (
        <>
            {title.slice(0, start)}
            <span className="font-semibold text-stage-gold">{title.slice(start, end)}</span>
            {title.slice(end)}
        </>
    );
}

export function ShowSuggestion({ show, query, active, id, onSelect, onHover }: ShowSuggestionProps) {
    return (
        <li
            id={id}
            role="option"
            aria-selected={active}
            // mousedown (not click) so the input doesn't blur and close the list first
            onMouseDown={(e) => {
                e.preventDefault();
                onSelect(show);
            }}
            onMouseEnter={onHover}
            className={`flex h-16 cursor-pointer items-center gap-2.5 px-2 ${active ? "bg-stage-surface-hi" : ""}`}
        >
            <ShowPoster title={show.title} />
            <span className="min-w-0 flex-1 truncate text-xs">
                <HighlightedTitle title={show.title} query={query} />
            </span>
            <span className="shrink-0 text-xs text-stage-muted">{show.releaseYear}</span>
        </li>
    );
}
