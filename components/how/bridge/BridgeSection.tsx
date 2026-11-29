"use client";

import { useInView } from "motion/react";
import dynamic from "next/dynamic";
import { useRef } from "react";

import SectionHeader from "@/components/redesign/SectionHeader";

import { NEAR_SCREEN_MARGIN } from "../nearScreen";
import SketchWipe from "../SketchWipe";
import StatusRail from "../StatusRail";
import { SCENE_HEIGHT, SCENE_WIDTH } from "./bridgeSpace";

const BridgeSketch = dynamic(() => import("./BridgeSketch"), { ssr: false });

const BRIDGE_DRAW_SECONDS = 2.4;

export default function BridgeSection() {
    const sketchFrame = useRef<HTMLDivElement>(null);
    const nearScreen = useInView(sketchFrame, { once: true, margin: NEAR_SCREEN_MARGIN });
    const onScreen = useInView(sketchFrame, { once: true, amount: 0.35 });

    return (
        <section aria-labelledby="bridge-title" className="w-full bg-paper pt-16 md:pt-24">
            <div className="px-4 md:px-8">
                <div className="mx-auto max-w-page">
                    <SectionHeader
                        label="The crossing"
                        titleId="bridge-title"
                        title="From filed to merged. Nothing to carry."
                        description="An issue starts on one side and a merged pull request stands on the other. Darwin is the span between them."
                    />
                </div>
            </div>
            <div>
                <div ref={sketchFrame} className="relative mt-12 overflow-hidden md:mt-16">
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[22%] bg-linear-to-b from-transparent to-paper"
                    />
                    <SketchWipe
                        shown={onScreen}
                        seconds={BRIDGE_DRAW_SECONDS}
                        label="A pencil drawing of a long suspension bridge. Its tall near tower stands on the right, and the cables and the deck run away to a small far tower on the left."
                        className="w-[190%] -translate-x-[47%] text-stone-800 [--sketch-ground:var(--color-paper)] md:w-full md:translate-x-0"
                        style={{ aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}` }}
                    >
                        {nearScreen && <BridgeSketch />}
                    </SketchWipe>
                </div>
            </div>
            <div className="hidden px-8 pt-20 md:block">
                <StatusRail />
            </div>
        </section>
    );
}
