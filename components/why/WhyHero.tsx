"use client";

import { stagger, useAnimate, useReducedMotion } from "motion/react";
import Image from "next/image";
import { type CSSProperties, useLayoutEffect } from "react";

import { BAND_HIDDEN, EASE_OUT, LINE_HIDDEN, UNROLL } from "@/components/redesign/hero/HeroSection";
import { PAINTING_SRC } from "@/components/redesign/hero/MosaicPainting";

const BAND_WIDTH = 816;
const BAND_HEIGHT = 348;

const HEADLINE_LINES = ["Natural selection.", "For your backlog."];

type Stage = {
    src: string;
    alt: string;
    naturalWidth: number;
    naturalHeight: number;
    centerX: number;
    height: number;
};

const STAGES: Stage[] = [
    {
        src: "/why/evolution/gibbon.png",
        alt: "Gibbon skeleton",
        naturalWidth: 376,
        naturalHeight: 941,
        centerX: 62,
        height: 196,
    },
    {
        src: "/why/evolution/orang.png",
        alt: "Orangutan skeleton",
        naturalWidth: 417,
        naturalHeight: 791,
        centerX: 242,
        height: 225,
    },
    {
        src: "/why/evolution/chimpanzee.png",
        alt: "Chimpanzee skeleton",
        naturalWidth: 359,
        naturalHeight: 776,
        centerX: 410,
        height: 256,
    },
    {
        src: "/why/evolution/gorilla.png",
        alt: "Gorilla skeleton",
        naturalWidth: 477,
        naturalHeight: 906,
        centerX: 580,
        height: 293,
    },
    {
        src: "/why/evolution/man.png",
        alt: "Human skeleton",
        naturalWidth: 399,
        naturalHeight: 963,
        centerX: 752,
        height: 311,
    },
];

type Collage = {
    tint: string;
    glitchTint: string;
    glitchDuration: string;
    glitchDelay: string;
    left: number;
    top: number;
    width: number;
    height: number;
};

const COLLAGES: Collage[] = [
    {
        tint: "var(--color-collage-green)",
        glitchTint: "var(--color-collage-blue)",
        glitchDuration: "9.7s",
        glitchDelay: "-2.1s",
        left: 0,
        top: 143,
        width: 135,
        height: 68,
    },
    {
        tint: "var(--color-collage-orange)",
        glitchTint: "var(--color-collage-green)",
        glitchDuration: "7.3s",
        glitchDelay: "-5.4s",
        left: 347,
        top: 186,
        width: 120,
        height: 166,
    },
    {
        tint: "var(--color-collage-blue)",
        glitchTint: "var(--color-collage-orange)",
        glitchDuration: "11.9s",
        glitchDelay: "-0.8s",
        left: 709,
        top: -8,
        width: 113,
        height: 137,
    },
];

function percentOf(value: number, total: number) {
    return `${(value / total) * 100}%`;
}

function StageFigure({ stage }: { stage: Stage }) {
    const width = (stage.height * stage.naturalWidth) / stage.naturalHeight;
    return (
        <Image
            src={stage.src}
            alt={stage.alt}
            width={stage.naturalWidth}
            height={stage.naturalHeight}
            sizes="(min-width: 768px) 25vw, 40vw"
            priority
            data-why-figure
            className="absolute h-auto opacity-0 invert"
            style={{
                left: percentOf(stage.centerX - width / 2, BAND_WIDTH),
                bottom: 0,
                width: percentOf(width, BAND_WIDTH),
            }}
        />
    );
}

function CollageBlock({ collage }: { collage: Collage }) {
    return (
        <div
            data-why-collage
            className="collage-glitch absolute opacity-0"
            style={
                {
                    "--glitch-tint": collage.tint,
                    "--glitch-alt": collage.glitchTint,
                    "--glitch-duration": collage.glitchDuration,
                    "--glitch-delay": collage.glitchDelay,
                    left: percentOf(collage.left, BAND_WIDTH),
                    top: percentOf(collage.top, BAND_HEIGHT),
                    width: percentOf(collage.width, BAND_WIDTH),
                    height: percentOf(collage.height, BAND_HEIGHT),
                } as CSSProperties
            }
        />
    );
}

export default function WhyHero() {
    const [scope, animate] = useAnimate();
    const reduceMotion = useReducedMotion();

    useLayoutEffect(() => {
        const pace = reduceMotion ? 0 : 1;
        const sequence = animate([
            [
                "[data-why-band]",
                { clipPath: [BAND_HIDDEN, "inset(0% 0% 0% 0%)"] },
                { duration: 1.3 * pace, at: 0.15 * pace, ease: UNROLL },
            ],
            [
                "[data-why-painting]",
                { transform: ["scale(1.08)", "scale(1)"] },
                { duration: 1.9 * pace, at: 0.15 * pace, ease: EASE_OUT },
            ],
            [
                "[data-why-figure]",
                { opacity: [0, 1], transform: ["translateY(24px)", "translateY(0px)"] },
                {
                    duration: 0.8 * pace,
                    at: 0.6 * pace,
                    delay: stagger(0.12 * pace),
                    ease: EASE_OUT,
                },
            ],
            [
                "[data-why-collage]",
                { opacity: [0, 1] },
                { duration: 0.4 * pace, at: 1.4 * pace, delay: stagger(0.08 * pace) },
            ],
            [
                "[data-why-line]",
                { transform: [LINE_HIDDEN, "translateY(0%)"] },
                {
                    duration: 0.9 * pace,
                    at: 0.7 * pace,
                    delay: stagger(0.08 * pace),
                    ease: EASE_OUT,
                },
            ],
            [
                "[data-why-aside]",
                { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] },
                { duration: 0.7 * pace, at: 1 * pace, ease: EASE_OUT },
            ],
        ]);
        return () => sequence.stop();
    }, [animate, reduceMotion]);

    return (
        <section
            ref={scope}
            aria-labelledby="why-hero-title"
            className="flex min-h-svh flex-col bg-paper md:h-svh md:min-h-[640px]"
        >
            <div
                data-why-band
                className="relative h-[56svh] overflow-hidden bg-stone-900 [container-type:size] md:h-auto md:min-h-[340px] md:flex-1"
                style={{ clipPath: BAND_HIDDEN }}
            >
                <Image
                    data-why-painting
                    src={PAINTING_SRC}
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-[50%_45%] opacity-35 grayscale-[0.6] brightness-50"
                />
                <div className="absolute inset-0 bg-linear-to-b from-stone-900/70 via-stone-900/20 to-stone-900" />
                <div
                    className="absolute top-[57%] left-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{
                        aspectRatio: `${BAND_WIDTH} / ${BAND_HEIGHT}`,
                        width: `min(90cqw, calc(64cqh * ${BAND_WIDTH / BAND_HEIGHT}))`,
                    }}
                >
                    {STAGES.map((stage) => (
                        <StageFigure key={stage.src} stage={stage} />
                    ))}
                    {COLLAGES.map((collage) => (
                        <CollageBlock key={collage.tint} collage={collage} />
                    ))}
                </div>
            </div>

            <div className="px-4 md:px-8">
                <div className="mx-auto grid max-w-page gap-7 py-9 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:py-12">
                    <h1
                        id="why-hero-title"
                        className="text-[44px] leading-none font-normal tracking-[-0.05em] text-stone-950 sm:text-[56px] md:text-[64px] lg:text-[80px]"
                    >
                        {HEADLINE_LINES.map((line) => (
                            <span
                                key={line}
                                className="-mb-[0.12em] block overflow-hidden pb-[0.12em]"
                            >
                                <span
                                    data-why-line
                                    className="block"
                                    style={{ transform: LINE_HIDDEN }}
                                >
                                    {line}
                                </span>
                            </span>
                        ))}
                    </h1>
                    <p
                        data-why-aside
                        className="max-w-[360px] text-[15px] leading-[1.55] text-stone-600 opacity-0 md:pb-1.5"
                    >
                        Every issue your team files gets a shot in a sandboxed runner. Fixes that
                        survive your test suite become pull requests. The ones that don&apos;t never
                        reach your review.
                    </p>
                </div>
            </div>
        </section>
    );
}
