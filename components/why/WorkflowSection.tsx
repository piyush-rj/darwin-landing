"use client";

import { useInView } from "motion/react";
import { useRef } from "react";

import { ON_SCREEN } from "@/components/how/howMotion";
import SketchWipe from "@/components/how/SketchWipe";
import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";
import type { Drawing } from "@/components/redesign/sketch/sketch";
import Sketch from "@/components/redesign/sketch/SketchLayer";

import { drawMerge, drawRaise, drawReview, FIGURE_HEIGHT, FIGURE_WIDTH } from "./workflowDrawings";

type Caption = { x: number; y: number; text: string };

type Stage = {
    title: string;
    body: string;
    drawing: Drawing[];
    captions: Caption[];
    alt: string;
};

const STAGES: Stage[] = [
    {
        title: "Raise an issue, get a branch",
        body: "Filing the issue is the whole handoff. No ticket to re-explain in a prompt, no editor to open, no context to carry over. Darwin claims it from the board and is working in a clean runner within the minute.",
        drawing: drawRaise(),
        captions: [
            { x: 300, y: 350, text: "NOC-23" },
            { x: 300, y: 700, text: "FIX/NOC-23" },
        ],
        alt: "A pencil drawing of an issue card pinned to a corkboard. A dotted line runs down from it to a flowerpot where a young branch with three leaves is growing.",
    },
    {
        title: "Review the proof, not the guess",
        body: "Every pull request arrives with its own evidence: the test that failed before and passes now, the suite that ran green, the screens before and after. Review stops being an audit and becomes a judgment call.",
        drawing: drawReview(),
        captions: [{ x: 300, y: 650, text: "4 OF 4 PROVED" }],
        alt: "A pencil drawing of a pull request sheet carrying four round stamps, each with a tick, and a magnifying glass resting over its lower corner.",
    },
    {
        title: "Merge, and the board moves on",
        body: "A person clicks merge. That is the one step that still needs one. The issue closes, the branch is gone, and the next card on the board is already running.",
        drawing: drawMerge(),
        captions: [{ x: 300, y: 700, text: "MAIN" }],
        alt: "A pencil drawing of two rail tracks curving in from the left and right and joining into one. A book cart rolls down the single track past a signal with its arm raised.",
    },
];

function Figure({ stage }: { stage: Stage }) {
    const panel = useRef<HTMLDivElement>(null);
    const onScreen = useInView(panel, ON_SCREEN);

    return (
        <div ref={panel} className="overflow-hidden bg-parchment">
            <SketchWipe shown={onScreen}>
                <svg
                    viewBox={`0 0 ${FIGURE_WIDTH} ${FIGURE_HEIGHT}`}
                    role="img"
                    aria-label={stage.alt}
                    className="block w-full text-stone-800"
                >
                    <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                        <Sketch drawings={stage.drawing} />
                    </g>
                    {stage.captions.map((caption) => (
                        <text
                            key={caption.text}
                            x={caption.x}
                            y={caption.y}
                            textAnchor="middle"
                            className="fill-stone-600 font-mono text-[9px] tracking-[0.2em]"
                        >
                            {caption.text}
                        </text>
                    ))}
                </svg>
            </SketchWipe>
        </div>
    );
}

export default function WorkflowSection() {
    return (
        <section
            aria-labelledby="workflow-title"
            className="w-full bg-cocoa px-4 py-24 text-parchment md:px-8 md:py-36"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    label="Chapter six"
                    tone="dark"
                    titleId="workflow-title"
                    title="Raise it. Review it. Merge it."
                    description="That is the whole job now. We are not building a bot that writes code. We are building the workflow where filing an issue is the hard part, and everything after it arrives ready for a person to judge."
                />
                <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-3 md:gap-8">
                    {STAGES.map((stage, index) => (
                        <FadeIn key={stage.title} delay={index * 0.1}>
                            <figure className="flex h-full flex-col bg-cocoa-card p-3 ring-1 ring-parchment/8">
                                <Figure stage={stage} />
                                <figcaption className="flex flex-1 flex-col px-2 pt-6 pb-3">
                                    <p className="text-[21px] leading-[1.2] font-medium tracking-[-0.025em] text-parchment">
                                        {stage.title}
                                    </p>
                                    <p className="mt-2 text-[14px] leading-snug text-parchment/70">
                                        {stage.body}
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
