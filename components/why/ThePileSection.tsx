"use client";

import { type MotionValue, useMotionValueEvent, useScroll } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import FadeIn from "@/components/new-landing/FadeIn";
import type { FigureHandle } from "@/lib/hairline/core/stage";
import { inject } from "@/lib/hairline/core/styles";
import { actAt, dayAt, filedAt, fixedAt, mountLedgerWall } from "@/lib/hairline/figures/ledgerWall";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

type Progress = MotionValue<number>;

function LedgerWall({ progress }: { progress: Progress }) {
    const host = useRef<HTMLDivElement>(null);
    const figure = useRef<FigureHandle | null>(null);

    useEffect(() => {
        const stage = host.current!;
        inject(stage.ownerDocument);
        stage.setAttribute("data-hairline", "");
        const svg = stage.ownerDocument.createElementNS(SVG_NAMESPACE, "svg");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("class", "h-full w-full");
        stage.appendChild(svg);
        figure.current = mountLedgerWall(
            { stage, svg, read: { textContent: null } },
            progress.get(),
        );
        return () => {
            figure.current?.destroy();
            figure.current = null;
            svg.remove();
        };
    }, [progress]);

    useMotionValueEvent(progress, "change", (value) => figure.current?.set(value));

    return (
        <div className="absolute inset-x-0 top-0 h-[55%] mask-t-from-72% mask-b-from-88% [--figure-ground:var(--color-paper)] [--figure-ink:var(--color-cocoa)] md:inset-0 md:h-auto">
            <div
                ref={host}
                role="img"
                aria-label="A board of issue cards fills in day by day, then the cards pile into three towers while only a few turn blue."
                className="h-full w-full"
            />
        </div>
    );
}

function Stat({ label, value, tone = "" }: { label: string; value: number; tone?: string }) {
    return (
        <div>
            <dt className="text-stone-500">{label}</dt>
            <dd
                className={`mt-1 text-[28px] leading-none tracking-[-0.03em] tabular-nums md:text-[40px] ${tone}`}
            >
                {value}
            </dd>
        </div>
    );
}

function Counter({ progress }: { progress: Progress }) {
    const [at, setAt] = useState(0);
    useMotionValueEvent(progress, "change", (value) => setAt(value));
    return (
        <dl className="grid grid-cols-3 gap-5 text-[13px] md:flex md:gap-12">
            <Stat label="Day" value={dayAt(at)} />
            <Stat label="Filed" value={filedAt(at)} />
            <Stat label="Fixed" value={fixedAt(at)} tone="text-primary" />
        </dl>
    );
}

type Placement = "shown" | "above" | "below";

const LINE_SHIFT: Record<Placement, string> = {
    shown: "translate-y-0",
    above: "-translate-y-[105%]",
    below: "translate-y-[105%]",
};

function SlidingLine({
    placement,
    delay,
    className,
    children,
}: {
    placement: Placement;
    delay: number;
    className?: string;
    children: ReactNode;
}) {
    return (
        <span className={`-mb-[0.12em] block overflow-hidden pb-[0.12em] ${className ?? ""}`}>
            <span
                className={`block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${LINE_SHIFT[placement]}`}
                style={{ transitionDelay: `${delay}ms` }}
            >
                {children}
            </span>
        </span>
    );
}

function Chapter({
    placement,
    label,
    lines,
    titleId,
    children,
}: {
    placement: Placement;
    label: string;
    lines: string[];
    titleId: string;
    children: ReactNode;
}) {
    const shown = placement === "shown";
    return (
        <div aria-hidden={!shown} className="absolute right-0 bottom-0 left-0">
            <SlidingLine placement={placement} delay={0} className="text-[13px] text-stone-500">
                {label}
            </SlidingLine>
            <h2
                id={titleId}
                className="mt-6 text-[44px] leading-[1.02] font-normal tracking-[-0.05em] md:text-[64px]"
            >
                {lines.map((line, index) => (
                    <SlidingLine key={line} placement={placement} delay={80 + index * 90}>
                        {line}
                    </SlidingLine>
                ))}
            </h2>
            <p
                className={`mt-8 max-w-[46ch] text-[16px] leading-[1.6] text-stone-500 transition-[opacity,transform] duration-700 ease-out md:text-[17px] ${shown ? "opacity-100" : "translate-y-3 opacity-0"}`}
                style={{ transitionDelay: shown ? "320ms" : "0ms" }}
            >
                {children}
            </p>
        </div>
    );
}

export default function ThePileSection() {
    const track = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({
        target: track,
        offset: ["start start", "end end"],
    });
    const [act, setAct] = useState(0);
    useMotionValueEvent(scrollYProgress, "change", (value) => setAct(actAt(value)));
    const placementOf = (index: number): Placement =>
        act === index ? "shown" : act > index ? "above" : "below";

    return (
        <section
            ref={track}
            aria-labelledby="the-pile-title"
            className="relative h-[520svh] bg-paper text-stone-950"
        >
            <div className="sticky top-0 h-svh overflow-hidden">
                <LedgerWall progress={scrollYProgress} />

                <div className="relative mx-auto flex h-full max-w-page flex-col justify-between px-4 py-24 md:px-8 md:py-28">
                    <FadeIn className="md:self-end">
                        <Counter progress={scrollYProgress} />
                    </FadeIn>

                    <div className="relative h-[340px] md:h-[380px]">
                        <Chapter
                            placement={placementOf(0)}
                            label="Chapter one"
                            lines={["Every team", "has a pile."]}
                            titleId="the-pile-title"
                        >
                            It starts the week the product ships. Someone files the first bug. By
                            month three there are two hundred: small, well understood, and
                            nobody&apos;s job. The pile does not shrink on sprint day. It shrinks
                            when a senior engineer gives up a weekend.
                        </Chapter>
                        <Chapter
                            placement={placementOf(1)}
                            label="Chapter two"
                            lines={["We threw everything", "at it except time."]}
                            titleId="the-attempts-title"
                        >
                            More hands, and the roadmap took them back. More process, and we got
                            better at describing the pile. More bots, good at pointing at a line and
                            never at finishing one. The pile grew taller. The number that mattered
                            did not move.
                        </Chapter>
                    </div>
                </div>
            </div>
        </section>
    );
}
