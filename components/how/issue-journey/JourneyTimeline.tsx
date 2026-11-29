import { useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { type RefObject } from "react";

import { cn } from "@/lib/utils";

import { EASE_OUT } from "../howMotion";
import {
    JOURNEY_STEPS,
    type JourneyStepId,
    LAST_STEP_STARTS_AT,
    SCREEN_HEIGHTS_TO_LAST_STEP,
} from "./issueJourney";

const LINE = "pointer-events-none absolute top-4 left-[4.5px] w-px";
const LINE_LENGTH = { height: `${SCREEN_HEIGHTS_TO_LAST_STEP * 100}svh` };
export const LINE_TIP_ON_SCREEN: ["start 0.6", "end 0.6"] = ["start 0.6", "end 0.6"];
const PULSE_SCALE = 3.4;

export default function JourneyTimeline({
    trackRef,
    activeStep,
}: {
    trackRef: RefObject<HTMLOListElement | null>;
    activeStep: JourneyStepId;
}) {
    const activeIndex = JOURNEY_STEPS.findIndex((step) => step.id === activeStep);
    const { scrollYProgress } = useScroll({ target: trackRef, offset: LINE_TIP_ON_SCREEN });
    const lineFill = useTransform(scrollYProgress, [0, LAST_STEP_STARTS_AT], [0, 1]);

    return (
        <ol ref={trackRef} className="relative">
            <li aria-hidden className={cn(LINE, "bg-stone-200")} style={LINE_LENGTH} />
            <m.li
                aria-hidden
                className={cn(LINE, "origin-top bg-stone-950")}
                style={{ ...LINE_LENGTH, scaleY: lineFill }}
            />
            {JOURNEY_STEPS.map((step, index) => {
                const active = index === activeIndex;
                const passed = index < activeIndex;
                const StatusIcon = step.marker?.icon;
                return (
                    <li
                        key={step.id}
                        aria-current={active ? "step" : undefined}
                        className="relative flex items-start gap-8 md:gap-12"
                        style={{ minHeight: `${step.screenHeights * 100}svh` }}
                    >
                        <span className="relative z-10 flex h-8 items-center py-2">
                            {active && (
                                <m.span
                                    aria-hidden
                                    className="absolute size-2.5 rounded-full bg-stone-950"
                                    initial={{ scale: 1, opacity: 0.45 }}
                                    animate={{ scale: PULSE_SCALE, opacity: 0 }}
                                    transition={{ duration: 0.9, ease: EASE_OUT }}
                                />
                            )}
                            <span
                                className={cn(
                                    "size-2.5 rounded-full transition-[scale,background-color] duration-500 motion-reduce:transition-none",
                                    active || passed ? "bg-stone-950" : "bg-stone-300",
                                    active && "scale-125",
                                )}
                            />
                        </span>
                        <div
                            className={cn(
                                "max-w-[44ch] transition-opacity duration-500",
                                active ? "opacity-100" : "opacity-25",
                            )}
                        >
                            <h3 className="flex items-center gap-2.5 text-[24px] leading-8 font-normal tracking-[-0.03em] text-stone-950">
                                {StatusIcon && (
                                    <span
                                        className={cn(
                                            "flex shrink-0 transition-[scale] duration-500 ease-out motion-reduce:transition-none",
                                            active ? "scale-100" : "scale-[0.8]",
                                        )}
                                    >
                                        <StatusIcon
                                            aria-hidden
                                            className={cn("size-[19px]", step.marker?.titleBox)}
                                        />
                                    </span>
                                )}
                                {step.name}
                            </h3>
                            <p className="mt-3 text-[16px] leading-[1.6] text-stone-600 md:text-[17px]">
                                {step.body}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
