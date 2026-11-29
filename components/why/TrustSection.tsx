"use client";

import * as m from "motion/react-m";

import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";

import { appear, IssueLine, Media, Plate, PlateHeader, rise } from "./stageMedia";

const DIFF = [
    { kind: "context", number: 58, text: "const sent = markSent(digest.id);" },
    { kind: "removed", number: 59, text: "await deliver(digest);" },
    { kind: "added", number: 59, text: "if (!sent) await deliver(digest);" },
];

const DIFF_TONE: Record<string, string> = {
    context: "text-stone-500",
    removed: "bg-red-50 text-stone-600",
    added: "bg-green-50 text-stone-800",
};

function WrittenMedia() {
    return (
        <Media label="A three-line patch for a digest bug is typed out in under a second and reported as compiling.">
            <IssueLine
                id="NOC-23"
                title="Digest emails sent twice on retry"
                label="bug"
                tone="bg-red-400"
            />
            <Plate>
                <PlateHeader>
                    <span className="font-mono">mail/digest.ts</span>
                    <m.span variants={appear(1.1)} className="font-mono tabular-nums">
                        written in 0.8 s
                    </m.span>
                </PlateHeader>
                <div className="font-mono text-[11px] leading-6 whitespace-nowrap md:text-[12px]">
                    {DIFF.map((line, index) => (
                        <m.div
                            key={`${line.kind}-${line.number}`}
                            variants={rise(0.3 + index * 0.25)}
                            className={`flex ${DIFF_TONE[line.kind]}`}
                        >
                            <span className="w-7 shrink-0 text-right text-stone-400 select-none">
                                {line.number}
                            </span>
                            <span className="w-5 shrink-0 text-center">
                                {line.kind === "added" ? "+" : line.kind === "removed" ? "−" : ""}
                            </span>
                            <span>{line.text}</span>
                        </m.div>
                    ))}
                </div>
            </Plate>
            <m.p variants={appear(1.3)} className="text-[11.5px] whitespace-nowrap text-stone-500">
                compiles · types check · reads like a fix
            </m.p>
        </Media>
    );
}

const UNREAD = [
    { title: "Fix duplicate digest on retry", size: "+1 −1" },
    { title: "Debounce issue search", size: "+18 −7" },
    { title: "Retry webhooks on 502", size: "+27 −4" },
    { title: "Close picker on outside click", size: "+11 −2" },
];

function UnreadMedia() {
    return (
        <Media label="A pull request list filled by a bot. Every row waits with nobody assigned and nobody having opened it.">
            <m.div variants={rise(0)} className="flex items-baseline justify-between text-[12.5px]">
                <span>
                    Pull requests · <span className="text-stone-950">234 open</span>
                </span>
                <span className="font-mono text-[11.5px] text-stone-500">by patch-bot</span>
            </m.div>
            <Plate>
                <ul className="divide-y divide-stone-100 text-[11.5px] whitespace-nowrap md:text-[12px]">
                    {UNREAD.map((request, index) => (
                        <m.li
                            key={request.title}
                            variants={rise(0.3 + index * 0.15)}
                            className="flex items-center gap-3 px-3 py-1.5"
                        >
                            <span className="size-2 shrink-0 rounded-full border border-stone-300" />
                            <span className="truncate text-stone-800">{request.title}</span>
                            <span className="ml-auto font-mono text-stone-400">{request.size}</span>
                            <span className="w-24 text-right text-stone-400">unopened</span>
                        </m.li>
                    ))}
                </ul>
            </Plate>
            <m.p variants={appear(1.2)} className="text-[11.5px] whitespace-nowrap text-stone-500">
                and 230 more · 3 read this month · 2 merged
            </m.p>
        </Media>
    );
}

const CHECKS = [
    { name: "Clean clone of the repo", state: "not run" },
    { name: "Your test suite", state: "not run" },
    { name: "Someone read every line", state: "pending" },
];

function UnprovenMedia() {
    return (
        <Media label="The checks panel of one of those pull requests. Nothing ran, so the merge button stays disabled with proof listed as zero of three.">
            <IssueLine
                id="#412"
                title="Fix duplicate digest on retry"
                label="open"
                tone="bg-stone-400"
            />
            <Plate>
                <PlateHeader>
                    <span>Checks</span>
                    <m.span variants={appear(1.3)} className="font-mono tabular-nums">
                        0 / 3
                    </m.span>
                </PlateHeader>
                <ul className="divide-y divide-stone-100 text-[11.5px] whitespace-nowrap md:text-[12px]">
                    {CHECKS.map((check, index) => (
                        <m.li
                            key={check.name}
                            variants={rise(0.3 + index * 0.25)}
                            className="flex items-center gap-3 px-3 py-1.5"
                        >
                            <span className="size-2 shrink-0 rounded-full border border-dashed border-stone-400" />
                            <span className="truncate text-stone-800">{check.name}</span>
                            <span className="ml-auto font-mono text-stone-400">{check.state}</span>
                        </m.li>
                    ))}
                </ul>
            </Plate>
            <m.div
                variants={appear(1.3)}
                className="flex items-center justify-between text-[11.5px] whitespace-nowrap"
            >
                <span className="rounded-[3px] bg-stone-200 px-2.5 py-1 text-stone-400">Merge</span>
                <span className="text-stone-500">nothing proved it yet</span>
            </m.div>
        </Media>
    );
}

const BEATS = [
    {
        title: "Written in seconds",
        body: "By then a model could write a plausible patch for most of the pile before anyone finished reading the issue. It compiled. It looked right.",
        Art: WrittenMedia,
    },
    {
        title: "Read by nobody",
        body: "Two hundred pull requests nobody asked for is not a smaller pile. It is a second one, and this one has to be read line by line.",
        Art: UnreadMedia,
    },
    {
        title: "Proved by nothing",
        body: "A patch is a guess until something checks it. Nothing in that loop did, so the trust had to come from a person's weekend. The missing piece was not generation. It was proof.",
        Art: UnprovenMedia,
    },
];

export default function TrustSection() {
    return (
        <section
            aria-labelledby="trust-title"
            className="w-full bg-cocoa px-4 py-24 text-parchment md:px-8 md:py-36"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    label="Chapter three"
                    tone="dark"
                    titleId="trust-title"
                    title="Writing the fix was never the hard part."
                    description="We had the pile. Soon we had the patches too. What we did not have was a reason to trust any of them without reading every line, and reading every line was the weekend we were trying to get back."
                />
                <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-3 md:gap-8">
                    {BEATS.map(({ title, body, Art }, index) => (
                        <FadeIn key={title} delay={index * 0.1}>
                            <figure className="flex h-full flex-col bg-cocoa-card p-3 ring-1 ring-parchment/8">
                                <Art />
                                <figcaption className="flex flex-1 flex-col px-2 pt-6 pb-3">
                                    <p className="text-[21px] leading-[1.2] font-medium tracking-[-0.025em] text-parchment">
                                        {title}
                                    </p>
                                    <p className="mt-2 text-[14px] leading-snug text-parchment/70">
                                        {body}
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
