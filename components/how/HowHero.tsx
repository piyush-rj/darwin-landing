"use client";

import { stagger, useAnimate, useReducedMotion, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useLayoutEffect } from "react";

import { BAND_HIDDEN, EASE_OUT, UNROLL } from "@/components/redesign/hero/HeroSection";
import { PAINTING_SRC } from "@/components/redesign/hero/MosaicPainting";
import type { Drawing } from "@/components/redesign/sketch/sketch";
import Sketch from "@/components/redesign/sketch/SketchLayer";

import { LIBRARY_BOOKCASES, LIBRARY_FLOOR, SCENE_HEIGHT, SCENE_WIDTH } from "./libraryDrawing";

function SceneLayer({ drawings }: { drawings: Drawing[] }) {
    return (
        <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} aria-hidden className="size-full">
            <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <Sketch drawings={drawings} />
            </g>
        </svg>
    );
}

const PAINTING_DRIFT = 48;
const PAINTING_DRIFT_SCROLL = 800;

export default function HowHero() {
    const [scope, animate] = useAnimate();
    const reduceMotion = useReducedMotion();
    const { scrollY } = useScroll();
    const paintingDrift = useTransform(
        scrollY,
        [0, PAINTING_DRIFT_SCROLL],
        [0, reduceMotion ? 0 : PAINTING_DRIFT],
    );

    useLayoutEffect(() => {
        const pace = reduceMotion ? 0 : 1;
        const sequence = animate([
            [
                "[data-how-band]",
                { clipPath: [BAND_HIDDEN, "inset(0% 0% 0% 0%)"] },
                { duration: 1.3 * pace, at: 0.15 * pace, ease: UNROLL },
            ],
            [
                "[data-how-painting]",
                { transform: ["scale(1.08)", "scale(1)"] },
                { duration: 1.9 * pace, at: 0.15 * pace, ease: EASE_OUT },
            ],
            [
                "[data-how-floor]",
                { opacity: [0, 1] },
                { duration: 0.8 * pace, at: 0.6 * pace, ease: EASE_OUT },
            ],
            [
                "[data-how-bookcase]",
                { opacity: [0, 1], transform: ["translateY(24px)", "translateY(0px)"] },
                {
                    duration: 0.8 * pace,
                    at: 0.6 * pace,
                    delay: stagger(0.12 * pace),
                    ease: EASE_OUT,
                },
            ],
        ]);
        return () => sequence.stop();
    }, [animate, reduceMotion]);

    return (
        <section ref={scope} aria-label="How it works" className="bg-paper">
            <div
                data-how-band
                className="relative h-[56svh] overflow-hidden bg-moss [container-type:size] md:h-[max(384px,calc(100svh-256px))]"
                style={{ clipPath: BAND_HIDDEN }}
            >
                <m.div className="absolute inset-x-0 -top-14 bottom-0" style={{ y: paintingDrift }}>
                    <Image
                        data-how-painting
                        src={PAINTING_SRC}
                        alt=""
                        fill
                        priority
                        sizes="100vw"
                        className="object-cover object-[50%_45%] opacity-35 grayscale-[0.6] brightness-50"
                    />
                </m.div>
                <div className="absolute inset-0 bg-linear-to-b from-moss/70 via-moss/20 to-moss" />
                <div
                    role="img"
                    aria-label="A pencil drawing of a library: one bookcase faces you in the centre, and two rows of bookcases on each side run back toward it."
                    className="absolute top-[57%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-parchment [--sketch-ground:var(--color-moss)]"
                    style={{
                        aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}`,
                        width: `min(96cqw, calc(72cqh * ${SCENE_WIDTH / SCENE_HEIGHT}))`,
                    }}
                >
                    <div data-how-floor className="absolute inset-0 opacity-0">
                        <SceneLayer drawings={LIBRARY_FLOOR} />
                    </div>
                    {LIBRARY_BOOKCASES.map((bookcase, index) => (
                        <div key={index} data-how-bookcase className="absolute inset-0 opacity-0">
                            <SceneLayer drawings={bookcase} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
