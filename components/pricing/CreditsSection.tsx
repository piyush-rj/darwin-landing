"use client";

import { useInView } from "motion/react";
import { useRef } from "react";

import { ON_SCREEN } from "@/components/how/howMotion";
import SketchWipe from "@/components/how/SketchWipe";
import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";
import type { Drawing } from "@/components/redesign/sketch/sketch";
import Sketch from "@/components/redesign/sketch/SketchLayer";

import { CREDITS_PER_USD, MIN_CREDITS_TO_START_RUN, SIGNUP_CREDITS, TRIAL_DAYS } from "./billing";
import { formatUsd } from "./billingFormat";
import { drawJar, drawMeter, drawTicket, FIGURE_HEIGHT, FIGURE_WIDTH } from "./creditFigures";
import { TOPUP_MIN_USD, TOPUP_PER_USD } from "./plans";

type Caption = { x: number; y: number; text: string; size?: number };

type Beat = {
    title: string;
    body: string;
    drawing: Drawing[];
    captions: Caption[];
    alt: string;
};

const RUN_COST_USD = 0.78;
const RUN_CREDITS = Math.ceil(RUN_COST_USD * CREDITS_PER_USD);

const BEATS: Beat[] = [
    {
        title: "Metered per run",
        body: `${CREDITS_PER_USD} credits buy a dollar of model usage. Each run is charged for what it actually used, from reading the issue to opening the pull request, so a one-line fix costs a fraction of a feature across many files.`,
        drawing: drawMeter(),
        captions: [
            ...String(RUN_CREDITS)
                .padStart(4, "0")
                .split("")
                .map((digit, index) => ({ x: 232.5 + index * 45, y: 440, text: digit, size: 20 })),
            {
                x: 300,
                y: 686,
                text: `${RUN_CREDITS} CREDITS · ${formatUsd(RUN_COST_USD)} OF USAGE`,
            },
        ],
        alt: `A pencil drawing of a wall-mounted meter with a dial, a counter reading ${RUN_CREDITS}, and a paper receipt coming out of the slot below it.`,
    },
    {
        title: "Top up when it matters",
        body: `Busy sprint, bigger pile? Add credits from ${formatUsd(TOPUP_MIN_USD)} at ${TOPUP_PER_USD} credits per dollar. They never expire and Darwin only touches them once the month's plan credits are gone.`,
        drawing: drawJar(),
        captions: [
            { x: 300, y: 430, text: "PLAN CREDITS" },
            { x: 300, y: 666, text: `FROM ${formatUsd(TOPUP_MIN_USD)} · NEVER EXPIRE` },
        ],
        alt: "A pencil drawing of a glass jar with a screw lid, coins heaped inside past a dashed fill line, and three more coins dropping in from above.",
    },
    {
        title: `Start with ${SIGNUP_CREDITS} on us`,
        body: `Every new organization gets ${SIGNUP_CREDITS} credits and ${TRIAL_DAYS} days with no card on file. Enough to hand Darwin a few real issues and watch the pull requests come back.`,
        drawing: drawTicket(),
        captions: [
            { x: 245, y: 288, text: "YOUR FIRST WEEK" },
            { x: 245, y: 362, text: `${SIGNUP_CREDITS} CREDITS`, size: 22 },
            { x: 245, y: 394, text: `${TRIAL_DAYS} DAYS · NO CARD` },
            { x: 435, y: 374, text: "TRIAL" },
            { x: 300, y: 588, text: "ON US", size: 12 },
            { x: 300, y: 686, text: `A RUN NEEDS ${MIN_CREDITS_TO_START_RUN} CREDITS TO START` },
        ],
        alt: `A pencil drawing of an admission ticket reading ${SIGNUP_CREDITS} credits and ${TRIAL_DAYS} days, with a punched stub on the right and a round stamp below it that says on us.`,
    },
];

function Figure({ beat }: { beat: Beat }) {
    const panel = useRef<HTMLDivElement>(null);
    const onScreen = useInView(panel, ON_SCREEN);

    return (
        <div ref={panel} className="overflow-hidden bg-parchment">
            <SketchWipe shown={onScreen}>
                <svg
                    viewBox={`0 0 ${FIGURE_WIDTH} ${FIGURE_HEIGHT}`}
                    role="img"
                    aria-label={beat.alt}
                    className="block w-full text-stone-800"
                >
                    <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                        <Sketch drawings={beat.drawing} />
                    </g>
                    {beat.captions.map((caption) => (
                        <text
                            key={`${caption.x}-${caption.y}`}
                            x={caption.x}
                            y={caption.y}
                            textAnchor="middle"
                            fontSize={caption.size ?? 9}
                            className="fill-stone-600 font-mono tracking-[0.2em]"
                        >
                            {caption.text}
                        </text>
                    ))}
                </svg>
            </SketchWipe>
        </div>
    );
}

export default function CreditsSection() {
    return (
        <section
            id="credits"
            aria-labelledby="credits-title"
            className="w-full bg-cocoa px-4 py-24 text-parchment md:px-8 md:py-36"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    label="Credits"
                    tone="dark"
                    titleId="credits-title"
                    title="One meter. Every run on it."
                    description="Plans fill the meter each month. Top-ups keep it from running dry. The trial starts it for you. Nothing else is billed, and every credit spent is on the issue it was spent on."
                />
                <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-3 md:gap-8">
                    {BEATS.map((beat, index) => (
                        <FadeIn key={beat.title} delay={index * 0.1}>
                            <figure className="flex h-full flex-col bg-cocoa-card p-3 ring-1 ring-parchment/8">
                                <Figure beat={beat} />
                                <figcaption className="flex flex-1 flex-col px-2 pt-6 pb-3">
                                    <p className="text-[21px] leading-[1.2] font-medium tracking-[-0.025em] text-parchment">
                                        {beat.title}
                                    </p>
                                    <p className="mt-2 text-[14px] leading-snug text-parchment/70">
                                        {beat.body}
                                    </p>
                                </figcaption>
                            </figure>
                        </FadeIn>
                    ))}
                </div>
            </div>
        </section>
    );
}
