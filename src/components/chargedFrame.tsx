"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

const PIXEL = 2;
const SPARK_LIGHT = "#fff3c4";
const SPARK = "#ffd27d";
const SPARK_DEEP = "#e8a33a";

const stepped = (t: number) => (t < 1 ? 0 : 1);

const SPARKS = [
    { left: "8%", top: 0, dy: -1 },
    { left: "27%", top: 0, dy: -1 },
    { left: "49%", top: 0, dy: -1 },
    { left: "70%", top: 0, dy: -1 },
    { left: "90%", top: 0, dy: -1 },
    { left: "17%", top: "100%", dy: 1 },
    { left: "38%", top: "100%", dy: 1 },
    { left: "60%", top: "100%", dy: 1 },
    { left: "81%", top: "100%", dy: 1 },
];

const BOLTS = [
    { left: "33%", top: 0, flip: false },
    { left: "75%", top: 0, flip: true },
    { left: "52%", top: "100%", flip: false },
];

type ChargedFrameProps = {
    active: boolean;
    children: ReactNode;
};

export function ChargedFrame({ active, children }: ChargedFrameProps) {
    return (
        <div className="relative min-w-0 flex-1">
            {active && (
                <>
                    <motion.div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 z-10"
                        initial={{ boxShadow: `0 0 0 ${PIXEL}px ${SPARK_LIGHT}` }}
                        animate={{
                            boxShadow: [
                                `0 0 0 ${PIXEL}px ${SPARK}`,
                                `0 0 0 ${PIXEL}px ${SPARK_LIGHT}`,
                                `0 0 0 ${PIXEL}px ${SPARK}`,
                                `0 0 0 ${PIXEL}px ${SPARK_DEEP}`,
                            ],
                        }}
                        transition={{ duration: 0.8, ease: stepped, repeat: Infinity }}
                    />

                    {SPARKS.map((spark, i) => (
                        <motion.span
                            key={i}
                            aria-hidden
                            className="pointer-events-none absolute z-10"
                            style={{
                                left: spark.left,
                                top: spark.top,
                                width: PIXEL,
                                height: PIXEL,
                                marginTop: -PIXEL / 2,
                                background: i % 3 === 0 ? SPARK_LIGHT : SPARK,
                            }}
                            animate={{
                                opacity: [0, 1, 1, 0],
                                y: [0, 0, spark.dy * PIXEL, 0],
                            }}
                            transition={{
                                duration: 0.5,
                                ease: stepped,
                                repeat: Infinity,
                                repeatDelay: 0.3 + (i % 4) * 0.25,
                                delay: (i * 0.17) % 1,
                            }}
                        />
                    ))}

                    {BOLTS.map((bolt, i) => (
                        <motion.span
                            key={i}
                            aria-hidden
                            className="pointer-events-none absolute z-10"
                            style={{
                                left: bolt.left,
                                top: bolt.top,
                                width: PIXEL * 3,
                                height: PIXEL * 2,
                                marginTop: -PIXEL,
                                scaleX: bolt.flip ? -1 : 1,
                                background: `linear-gradient(${SPARK_LIGHT},${SPARK_LIGHT}) 0 0 / ${PIXEL}px ${PIXEL}px no-repeat,
                                    linear-gradient(${SPARK},${SPARK}) ${PIXEL}px ${PIXEL}px / ${PIXEL}px ${PIXEL}px no-repeat,
                                    linear-gradient(${SPARK_LIGHT},${SPARK_LIGHT}) ${PIXEL * 2}px 0 / ${PIXEL}px ${PIXEL}px no-repeat`,
                            }}
                            animate={{ opacity: [0, 1, 0, 1, 0] }}
                            transition={{ duration: 0.4, ease: stepped, repeat: Infinity, repeatDelay: 0.9 + i * 0.35, delay: i * 0.45 }}
                        />
                    ))}

                    <motion.div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 z-10 bg-[#fff3c4]"
                        initial={{ opacity: 0.9 }}
                        animate={{ opacity: [0.9, 0.5, 0.7, 0] }}
                        transition={{ duration: 0.45, ease: stepped }}
                    />
                </>
            )}
            {children}
        </div>
    );
}
