"use client";

import { MotionConfig, useMotionValueEvent, useScroll } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { EASE_OUT, LINE_HIDDEN } from "@/components/redesign/hero/HeroSection";
import Sketch from "@/components/redesign/sketch/SketchLayer";
import { useMediaQuery } from "@/hooks/useMediaQuery";

import { RISE_DISTANCE, RISE_SECONDS } from "../howMotion";
import { type JourneyScene, MERGE_LAST_BEAT, sceneAt } from "./issueJourney";
import JourneyStage from "./JourneyStage";
import JourneyTimeline, { LINE_TIP_ON_SCREEN as STEP_STARTS_AT_LINE_TIP } from "./JourneyTimeline";
import { BUNCH_HEIGHT, BUNCH_WIDTH, STROKE_BUNCHES } from "./strokeBunches";

const HEADLINE_LINES = ["Nothing stays", "on the shelf."];
const MERGE_BEAT_MS = 420;
const CARD_ENTERS_AT = 1.0;
const BUNCHES_ENTER_AT = 1.35;
const BUNCH_GAP = 0.07;
const RELEASE_LEAD = "h-[max(0px,calc(327px-30svh))]";
const CARD_BESIDE_TIMELINE_QUERY = "(min-width: 768px)";
const STEP_STARTS_NEAR_SCREEN_BOTTOM: ["start 0.9", "end 0.9"] = ["start 0.9", "end 0.9"];

function Headline() {
    return (
        <MotionConfig reducedMotion="user">
            <h1
                id="how-title"
                className="pt-9 text-[44px] leading-[1.02] font-normal tracking-[-0.05em] text-stone-950 md:py-0 md:text-[64px]"
            >
                {HEADLINE_LINES.map((line, index) => (
                    <span key={line} className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                        <m.span
                            className="block"
                            initial={{ transform: LINE_HIDDEN }}
                            animate={{ transform: "translateY(0%)" }}
                            transition={{
                                duration: 0.9,
                                delay: 0.7 + index * 0.08,
                                ease: EASE_OUT,
                            }}
                        >
                            {line}
                        </m.span>
                    </span>
                ))}
            </h1>
        </MotionConfig>
    );
}

export default function IssueJourneySection() {
    const track = useRef<HTMLOListElement>(null);
    const cardBesideTimeline = useMediaQuery(CARD_BESIDE_TIMELINE_QUERY, true);
    const { scrollYProgress } = useScroll({
        target: track,
        offset: cardBesideTimeline ? STEP_STARTS_NEAR_SCREEN_BOTTOM : STEP_STARTS_AT_LINE_TIP,
    });
    const [scrolledScene, setScrolledScene] = useState<JourneyScene>(() => sceneAt(0));
    useMotionValueEvent(scrollYProgress, "change", (progress) => {
        const next = sceneAt(progress);
        setScrolledScene((current) =>
            current.step === next.step && current.beat === next.beat ? current : next,
        );
    });
    const merging = scrolledScene.step === "merged";
    const [mergeBeat, setMergeBeat] = useState(0);
    useEffect(() => {
        if (!merging) return;
        const ticker = setInterval(
            () => setMergeBeat((beat) => Math.min(beat + 1, MERGE_LAST_BEAT)),
            MERGE_BEAT_MS,
        );
        return () => {
            clearInterval(ticker);
            setMergeBeat(0);
        };
    }, [merging]);
    const scene: JourneyScene = merging ? { step: "merged", beat: mergeBeat } : scrolledScene;

    return (
        <section aria-labelledby="how-title" className="bg-paper px-4 md:px-8">
            <div className="mx-auto grid max-w-page md:grid-cols-2 md:gap-16">
                <div className="flex flex-col">
                    <div className="flex-1">
                        <div className="pointer-events-none relative md:sticky md:top-0 md:flex md:h-svh md:flex-col md:pt-20 md:pb-6">
                            {STROKE_BUNCHES.map((bunch, index) => (
                                <m.svg
                                    key={bunch.left + bunch.top}
                                    viewBox={`0 0 ${BUNCH_WIDTH} ${BUNCH_HEIGHT}`}
                                    aria-hidden
                                    className="absolute hidden text-stone-800 md:block"
                                    style={{
                                        left: bunch.left,
                                        top: bunch.top,
                                        width: BUNCH_WIDTH,
                                        height: BUNCH_HEIGHT,
                                    }}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{
                                        duration: 0.6,
                                        delay: BUNCHES_ENTER_AT + index * BUNCH_GAP,
                                    }}
                                >
                                    <g stroke="currentColor" strokeLinecap="round">
                                        <Sketch drawings={bunch.drawing} />
                                    </g>
                                </m.svg>
                            ))}
                            <Headline />
                            <MotionConfig reducedMotion="user">
                                <m.div
                                    className="hidden md:flex md:flex-1 md:items-center md:justify-start"
                                    initial={{ opacity: 0, y: RISE_DISTANCE }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: RISE_SECONDS,
                                        delay: CARD_ENTERS_AT,
                                        ease: EASE_OUT,
                                    }}
                                >
                                    <div className="flex w-full justify-start">
                                        <JourneyStage scene={scene} />
                                    </div>
                                </m.div>
                            </MotionConfig>
                        </div>
                    </div>
                    <div aria-hidden className={`hidden shrink-0 md:block ${RELEASE_LEAD}`} />
                </div>
                <div className="pb-6 md:pb-0">
                    <div className="pt-10 md:pt-24">
                        <JourneyTimeline trackRef={track} activeStep={scene.step} />
                    </div>
                </div>
            </div>
        </section>
    );
}
