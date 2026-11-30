"use client";

import { stagger, useAnimate, useReducedMotion, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useLayoutEffect } from "react";

import { BAND_HIDDEN, EASE_OUT, LINE_HIDDEN, UNROLL } from "@/components/redesign/hero/HeroSection";
import { PAINTING_SRC } from "@/components/redesign/hero/MosaicPainting";
import type { Drawing } from "@/components/redesign/sketch/sketch";
import Sketch from "@/components/redesign/sketch/SketchLayer";

import { SIGNUP_CREDITS, TRIAL_DAYS } from "./billing";
import {
    drawFrame,
    drawGround,
    drawLeftPan,
    drawRightPan,
    LEFT_PAN,
    RIGHT_PAN,
    SCENE_HEIGHT,
    SCENE_WIDTH,
} from "./scaleDrawing";

const HEADLINE_LINES = ["Pay for the work.", "Not for the seats."];

const PAINTING_DRIFT = 48;
const PAINTING_DRIFT_SCROLL = 800;

const LAYERS: { name: string; drawings: Drawing[]; caption?: { x: number; text: string } }[] = [
    { name: "ground", drawings: drawGround() },
    { name: "frame", drawings: drawFrame() },
    { name: "pan", drawings: drawLeftPan(), caption: { x: LEFT_PAN[0], text: "THE WORK" } },
    { name: "pan", drawings: drawRightPan(), caption: { x: RIGHT_PAN[0], text: "THE PRICE" } },
];

function SceneLayer({ drawings, caption }: (typeof LAYERS)[number]) {
    return (
        <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} aria-hidden className="size-full">
            <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <Sketch drawings={drawings} />
            </g>
            {caption && (
                <text
                    x={caption.x}
                    y={SCENE_HEIGHT - 76}
                    textAnchor="middle"
                    className="fill-parchment/70 font-mono text-[11px] tracking-[0.24em]"
                >
                    {caption.text}
                </text>
            )}
        </svg>
    );
}

export default function PricingHero() {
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
                "[data-pricing-band]",
                { clipPath: [BAND_HIDDEN, "inset(0% 0% 0% 0%)"] },
                { duration: 1.3 * pace, at: 0.15 * pace, ease: UNROLL },
            ],
            [
                "[data-pricing-painting]",
                { transform: ["scale(1.08)", "scale(1)"] },
                { duration: 1.9 * pace, at: 0.15 * pace, ease: EASE_OUT },
            ],
            [
                "[data-pricing-layer]",
                { opacity: [0, 1], transform: ["translateY(24px)", "translateY(0px)"] },
                {
                    duration: 0.8 * pace,
                    at: 0.6 * pace,
                    delay: stagger(0.14 * pace),
                    ease: EASE_OUT,
                },
            ],
            [
                "[data-pricing-line]",
                { transform: [LINE_HIDDEN, "translateY(0%)"] },
                {
                    duration: 0.9 * pace,
                    at: 0.7 * pace,
                    delay: stagger(0.08 * pace),
                    ease: EASE_OUT,
                },
            ],
            [
                "[data-pricing-aside] > *",
                { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] },
                { duration: 0.7 * pace, at: 1 * pace, delay: stagger(0.1 * pace), ease: EASE_OUT },
            ],
        ]);
        return () => sequence.stop();
    }, [animate, reduceMotion]);

    return (
        <section
            ref={scope}
            aria-labelledby="pricing-title"
            className="flex min-h-svh flex-col bg-paper md:h-svh md:min-h-[640px]"
        >
            <div
                data-pricing-band
                className="relative h-[56svh] overflow-hidden bg-moss [container-type:size] md:h-auto md:min-h-[340px] md:flex-1"
                style={{ clipPath: BAND_HIDDEN }}
            >
                <m.div className="absolute inset-x-0 -top-14 bottom-0" style={{ y: paintingDrift }}>
                    <Image
                        data-pricing-painting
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
                    aria-label="A pencil drawing of a balance scale standing level. Issue cards sit on the left pan and stacks of coins on the right, labelled the work and the price."
                    className="absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-parchment [--sketch-ground:var(--color-moss)]"
                    style={{
                        aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}`,
                        width: `min(96cqw, calc(80cqh * ${SCENE_WIDTH / SCENE_HEIGHT}))`,
                    }}
                >
                    {LAYERS.map((layer, index) => (
                        <div key={index} data-pricing-layer className="absolute inset-0 opacity-0">
                            <SceneLayer {...layer} />
                        </div>
                    ))}
                </div>
            </div>

            <div className="px-4 md:px-8">
                <div className="mx-auto grid max-w-page gap-7 py-9 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:py-12">
                    <h1
                        id="pricing-title"
                        className="text-[44px] leading-none font-normal tracking-[-0.05em] text-stone-950 sm:text-[56px] md:text-[64px] lg:text-[80px]"
                    >
                        {HEADLINE_LINES.map((line) => (
                            <span
                                key={line}
                                className="-mb-[0.12em] block overflow-hidden pb-[0.12em]"
                            >
                                <span
                                    data-pricing-line
                                    className="block"
                                    style={{ transform: LINE_HIDDEN }}
                                >
                                    {line}
                                </span>
                            </span>
                        ))}
                    </h1>
                    <div data-pricing-aside className="flex max-w-[360px] flex-col gap-4 md:pb-1.5">
                        <p className="text-[15px] leading-[1.55] text-stone-600 opacity-0">
                            One flat price covers your whole organization. Each plan fills a monthly
                            meter of credits, and Darwin spends them run by run, on the issues it
                            actually fixes.
                        </p>
                        <p className="text-[13px] text-stone-500 opacity-0">
                            Every new organization starts with {SIGNUP_CREDITS} credits and{" "}
                            {TRIAL_DAYS} days. No card.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
