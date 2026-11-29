"use client";

import { useInView } from "motion/react";
import { useRef } from "react";

import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";
import type { Drawing, Point } from "@/components/redesign/sketch/sketch";
import Sketch from "@/components/redesign/sketch/SketchLayer";
import { FIGURE_HEIGHT, FIGURE_WIDTH } from "@/components/redesign/stack/stackDrawings";

import {
    BOARD_COLUMNS,
    BOARD_MARKS,
    drawBoard,
    drawGate,
    drawKeyBoard,
    GATE_MARKS,
    KEY_BOARD_MARKS,
} from "./ruleDrawings";
import SketchWipe, { ON_SCREEN } from "./SketchWipe";

type Rule = {
    title: string;
    body: string;
    drawing: Drawing[];
    marks: Point[];
    captions: { x: number; y: number; text: string }[];
    alt: string;
};

const RULES: Rule[] = [
    {
        title: "Nothing ships on a guess",
        body: "Every fix runs in a clean clone of your repository with your dependencies and your real test suite. A patch that fails anything you already know is true never becomes a pull request.",
        drawing: drawGate(),
        marks: GATE_MARKS,
        captions: [{ x: 300, y: 189, text: "ALL TESTS GREEN" }],
        alt: "A pencil drawing of a striped barrier gate across a road, a signal box with one lamp lit, a crate waiting behind it and a hanging sign.",
    },
    {
        title: "A person holds the keys",
        body: "Darwin never pushes to main. Each fix arrives as a pull request with its checks attached, and only someone on your team can merge it or send it back.",
        drawing: drawKeyBoard(),
        marks: KEY_BOARD_MARKS,
        captions: [{ x: 300, y: 405, text: "MAIN" }],
        alt: "A pencil drawing of a wooden key cabinet with nine hooks. Eight keys hang on their hooks, and the hook labelled main is empty with a tag left behind.",
    },
    {
        title: "The board is the interface",
        body: "Issues stay where your team files them. Darwin claims them there, asks its questions there when something is unclear, and closes them there when the fix lands.",
        drawing: drawBoard(),
        marks: BOARD_MARKS,
        captions: ["TO DO", "IN PROGRESS", "IN REVIEW", "DONE"].map((text, index) => ({
            x: BOARD_COLUMNS[index],
            y: 160,
            text,
        })),
        alt: "A pencil drawing of a wall-mounted board with four columns of pinned cards, one card hatched as being worked on and the last column ticked off.",
    },
];

function RegistrationMark({ x, y }: { x: number; y: number }) {
    return (
        <g className="text-amber-500">
            <path
                d={`M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}`}
                stroke="currentColor"
                strokeWidth={1.3}
                strokeLinecap="round"
            />
            <circle cx={x} cy={y} r={1.8} fill="currentColor" />
        </g>
    );
}

function Figure({ rule }: { rule: Rule }) {
    const panel = useRef<HTMLDivElement>(null);
    const onScreen = useInView(panel, ON_SCREEN);

    return (
        <div ref={panel} className="overflow-hidden bg-parchment">
            <SketchWipe shown={onScreen}>
                <svg
                    viewBox={`0 0 ${FIGURE_WIDTH} ${FIGURE_HEIGHT}`}
                    role="img"
                    aria-label={rule.alt}
                    className="block w-full text-stone-800"
                >
                    <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                        <Sketch drawings={rule.drawing} />
                    </g>
                    {rule.captions.map((caption) => (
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
                    {rule.marks.map(([x, y]) => (
                        <RegistrationMark key={`${x}-${y}`} x={x} y={y} />
                    ))}
                </svg>
            </SketchWipe>
        </div>
    );
}

export default function RulesSection() {
    return (
        <section
            aria-labelledby="rules-title"
            className="w-full bg-paper px-4 py-20 md:px-8 md:py-28"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    label="Chapter five"
                    titleId="rules-title"
                    title="Rules we wrote before the code."
                    description="Three things we decided before the first line, and have not moved on since. They are why a team can hand Darwin the pile and still sleep."
                />
                <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-3 md:gap-8">
                    {RULES.map((rule, index) => (
                        <FadeIn key={rule.title} delay={index * 0.1}>
                            <article className="flex h-full flex-col bg-white p-5 ring-1 ring-stone-200">
                                <Figure rule={rule} />
                                <div className="px-2 pt-6 pb-3">
                                    <h3 className="text-[21px] leading-[1.2] font-medium tracking-[-0.025em] text-stone-950">
                                        {rule.title}
                                    </h3>
                                    <p className="mt-2 text-[14px] leading-snug text-stone-600">
                                        {rule.body}
                                    </p>
                                </div>
                            </article>
                        </FadeIn>
                    ))}
                </div>
            </div>
        </section>
    );
}
