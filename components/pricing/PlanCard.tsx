"use client";

import { useInView } from "motion/react";
import { useRef } from "react";

import { ON_SCREEN } from "@/components/how/howMotion";
import SketchWipe from "@/components/how/SketchWipe";
import { CheckIcon } from "@/components/icons";
import {
    PILL,
    PingDot,
    ROLL_TRIGGER,
    RollingLabel,
} from "@/components/redesign/hero/TicketButtons";
import Sketch from "@/components/redesign/sketch/SketchLayer";
import { WAITLIST_EMAIL_INPUT_ID } from "@/components/redesign/WaitlistPill";
import { cn } from "@/lib/utils";

import { formatCredits, formatUsd, usdPerHundredCredits } from "./billingFormat";
import { drawStacks, STACK_HEIGHT, STACK_WIDTH } from "./creditDrawings";
import type { Plan } from "./plans";

function focusWaitlist() {
    document.getElementById(WAITLIST_EMAIL_INPUT_ID)?.focus();
}

function StackFigure({ plan }: { plan: Plan }) {
    const panel = useRef<HTMLDivElement>(null);
    const onScreen = useInView(panel, ON_SCREEN);
    const drawings = drawStacks(plan.stacks, plan.seed);

    return (
        <div
            ref={panel}
            className={cn(
                "relative overflow-hidden",
                plan.featured
                    ? "bg-cocoa-card text-parchment [--sketch-ground:var(--color-cocoa-card)]"
                    : "bg-parchment text-stone-800",
            )}
        >
            <SketchWipe shown={onScreen}>
                <svg
                    viewBox={`0 0 ${STACK_WIDTH} ${STACK_HEIGHT}`}
                    role="img"
                    aria-label={plan.alt}
                    className="block w-full"
                >
                    <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                        <Sketch drawings={drawings} />
                    </g>
                </svg>
            </SketchWipe>
            {plan.featured && (
                <span className="absolute top-3 right-3 rounded-[3px] bg-primary px-2 py-1 text-[11px] leading-none font-medium tracking-[0.08em] text-snow uppercase">
                    Most teams
                </span>
            )}
        </div>
    );
}

function PlanButton({ featured }: { featured: boolean }) {
    return (
        <button type="button" onClick={focusWaitlist} className={cn(ROLL_TRIGGER, "w-full")}>
            <span
                className={cn(
                    PILL,
                    "w-full justify-center",
                    featured
                        ? "bg-snow text-stone-950 group-hover:bg-parchment"
                        : "bg-stone-200 text-stone-900 group-hover:bg-stone-300",
                )}
            >
                <RollingLabel text="Join waitlist" />
            </span>
            {featured && <PingDot />}
        </button>
    );
}

export default function PlanCard({ plan }: { plan: Plan }) {
    const featured = plan.featured;
    const muted = featured ? "text-parchment/60" : "text-stone-500";
    const body = featured ? "text-parchment/80" : "text-stone-700";
    const strong = featured ? "text-parchment" : "text-stone-950";

    return (
        <article
            className={cn(
                "flex h-full flex-col p-5 ring-1",
                featured ? "bg-stone-950 text-parchment ring-stone-950" : "bg-white ring-stone-200",
            )}
        >
            <StackFigure plan={plan} />
            <div className="flex flex-1 flex-col px-2 pt-6 pb-3">
                <div className="flex items-baseline justify-between gap-3">
                    <h3
                        className={cn(
                            "text-[21px] leading-[1.2] font-medium tracking-[-0.025em]",
                            strong,
                        )}
                    >
                        {plan.name}
                    </h3>
                    <span className={cn("text-[12.5px] whitespace-nowrap", muted)}>
                        {plan.audience}
                    </span>
                </div>
                <p className={cn("mt-2 min-h-[2.6em] text-[14px] leading-snug", body)}>
                    {plan.tagline}
                </p>

                <p className="mt-7 flex items-baseline gap-1.5">
                    <span
                        className={cn(
                            "text-[48px] leading-none font-normal tracking-[-0.05em] tabular-nums",
                            strong,
                        )}
                    >
                        {formatUsd(plan.priceUsd)}
                    </span>
                    <span className={cn("text-[14px] whitespace-nowrap", muted)}>/ month</span>
                </p>
                <p
                    className={cn(
                        "mt-2.5 flex flex-wrap gap-x-2 gap-y-0.5 text-[13px] tabular-nums",
                        muted,
                    )}
                >
                    <span className={cn("whitespace-nowrap", body)}>
                        {formatCredits(plan.credits)} credits a month
                    </span>
                    <span aria-hidden className="hidden xl:inline">
                        ·
                    </span>
                    <span className="whitespace-nowrap">
                        about {usdPerHundredCredits(plan.priceUsd, plan.credits)} per 100
                    </span>
                </p>

                <div className="mt-6">
                    <PlanButton featured={featured} />
                </div>

                <div
                    className={cn(
                        "mt-7 border-t pt-5",
                        featured ? "border-parchment/15" : "border-stone-200",
                    )}
                >
                    <p className={cn("text-[12.5px]", muted)}>
                        {plan.baseline ?? "What is included"}
                    </p>
                    <ul className="mt-3.5 flex flex-col gap-2.5">
                        {plan.bullets.map((bullet) => (
                            <li
                                key={bullet}
                                className={cn(
                                    "flex items-start gap-2.5 text-[14px] leading-snug",
                                    body,
                                )}
                            >
                                <CheckIcon
                                    aria-hidden
                                    className={cn(
                                        "mt-[3px] size-3.5 shrink-0",
                                        featured ? "text-snow" : "text-primary",
                                    )}
                                />
                                {bullet}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </article>
    );
}
