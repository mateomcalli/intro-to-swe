"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getShowCover } from "@/lib/showCovers";

// TVmaze portrait posters are 210x295, so keep that ratio to show the
// whole poster without cropping.
const POSTER_RATIO = 295 / 210;

type ShowPosterProps = {
    title: string;
    width?: number;
};

export function ShowPoster({ title, width = 40 }: ShowPosterProps) {
    const height = Math.round(width * POSTER_RATIO);

    // undefined = loading, null = no poster found
    const [cover, setCover] = useState<{ title: string; src: string | null } | undefined>();

    useEffect(() => {
        let cancelled = false;
        getShowCover(title).then((src) => {
            if (!cancelled) setCover({ title, src });
   getShowCover(title).then((src) => {
      if (!cancelled) setCover({ title, src });
   }).catch(() => {
      if (!cancelled) setCover({ title, src: null });
   });
        return () => {
            cancelled = true;
        };
    }, [title]);

    const src = cover?.title === title ? cover.src : undefined;

    if (src) {
        return (
            <Image
                src={src}
                alt=""
                width={width}
                height={height}
                className="shrink-0 rounded object-cover"
                style={{ width, height }}
            />
        );
    }

    return (
        <div
            className={`flex shrink-0 items-center justify-center rounded bg-stage-surface-hi text-sm font-semibold text-stage-muted ${src === undefined ? "animate-pulse" : ""}`}
            style={{ width, height }}
            aria-hidden
        >
            {src === null && title.charAt(0)}
        </div>
    );
}
