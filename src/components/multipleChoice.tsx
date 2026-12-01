"use client";
import type { ShowOption } from "@/types";

type MultipleChoiceProps = {options: ShowOption[]; disabled?: boolean; onSelect: (show: ShowOption) => void;};

export function MultipleChoice({ options, disabled = false, onSelect }: MultipleChoiceProps) {
    return (
        <div className="flex w-full flex-col gap-3">
            <h2 className="text-center text-lg font-semibold text-stage-gold">
                Final Guess
            </h2>
            <p className="text-center text-sm text-stage-muted">
                Choose the correct show from the options below.
            </p>

            <div className="grid grid-cols-2 gap-3">
                {options.map((show) => (
                    <button
                        key={show.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => onSelect(show)}
                        className="border-2 border-stage-border bg-stage-surface p-3 text-stage-text shadow-[4px_4px_0_#0d0607] transition-colors hover:border-stage-gold disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {show.title} 
                    </button>
                ))}
            </div>
        </div>
    );
}