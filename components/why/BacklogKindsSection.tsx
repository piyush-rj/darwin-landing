"use client";

import * as m from "motion/react-m";

import { CheckIcon, FilterIcon, SearchIcon } from "@/components/icons";
import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";

import { appear, EASE_OUT, IssueLine, Media, Plate, PlateHeader, rise, swap } from "./stageMedia";

function BugMedia() {
    return (
        <Media label="A one-token diff turns a greater-than into greater-or-equal, and the one failing test in a strip of twelve turns green.">
            <IssueLine
                id="NOC-39"
                title="OTP lockout counter never resets"
                label="bug"
                tone="bg-red-400"
            />
            <Plate>
                <PlateHeader>
                    <span className="font-mono">auth/lockout.ts</span>
                    <span className="font-mono">
                        <span className="text-green-600">+1</span>{" "}
                        <span className="text-red-400">−1</span>
                    </span>
                </PlateHeader>
                <div className="font-mono text-[11px] leading-6 whitespace-nowrap md:text-[12px]">
                    <m.div variants={rise(0.35)} className="flex bg-red-50 text-stone-600">
                        <span className="w-7 shrink-0 text-right text-stone-400 select-none">
                            41
                        </span>
                        <span className="w-5 shrink-0 text-center text-red-400">−</span>
                        <span>
                            if (attempts{" "}
                            <span className="rounded-[2px] bg-red-200/70 px-0.5 text-red-700">
                                &gt;
                            </span>{" "}
                            MAX_ATTEMPTS) {"{"}
                        </span>
                    </m.div>
                    <m.div variants={rise(0.75)} className="flex bg-green-50 text-stone-800">
                        <span className="w-7 shrink-0 text-right text-stone-400 select-none">
                            41
                        </span>
                        <span className="w-5 shrink-0 text-center text-green-600">+</span>
                        <span>
                            if (attempts{" "}
                            <span className="rounded-[2px] bg-green-200/70 px-0.5 text-green-800">
                                &gt;=
                            </span>{" "}
                            MAX_ATTEMPTS) {"{"}
                        </span>
                    </m.div>
                </div>
            </Plate>
            <m.div variants={rise(0.2)} className="flex items-center gap-3">
                <span className="flex gap-1">
                    {Array.from({ length: 12 }, (_, index) => (
                        <span
                            key={index}
                            className="relative size-2.5 rounded-[2px] bg-green-500/80"
                        >
                            {index === 7 && (
                                <m.span
                                    variants={swap(1.25)}
                                    className="absolute inset-0 rounded-[2px] bg-red-400"
                                />
                            )}
                        </span>
                    ))}
                </span>
                <span className="relative font-mono text-[11.5px] whitespace-nowrap text-stone-500">
                    <m.span variants={swap(1.25)}>11 / 12 passing</m.span>
                    <m.span variants={appear(1.25)} className="absolute inset-0 text-green-700">
                        12 / 12 passing
                    </m.span>
                </span>
            </m.div>
        </Media>
    );
}

const BUMPS = [
    { name: "next", from: "15.1.2", to: "16.0.4" },
    { name: "react", from: "18.3.1", to: "19.2.0" },
    { name: "eslint", from: "8.57.0", to: "9.14.0" },
    { name: "typescript", from: "5.4.5", to: "5.7.2" },
];

function ChoreMedia() {
    return (
        <Media label="A manifest lists four dependency bumps. Each row is checked off in turn, then the lockfile and tests are reported clean.">
            <IssueLine
                id="NOC-44"
                title="Bump the frontend toolchain"
                label="chore"
                tone="bg-sky-400"
            />
            <Plate>
                <PlateHeader>
                    <span className="font-mono">package.json</span>
                    <span>4 updates</span>
                </PlateHeader>
                <ul className="divide-y divide-stone-100 font-mono text-[11px] whitespace-nowrap md:text-[12px]">
                    {BUMPS.map((bump, index) => (
                        <li key={bump.name} className="flex items-center gap-3 px-3 py-1.5">
                            <span className="w-20 text-stone-800 md:w-24">{bump.name}</span>
                            <span className="text-stone-400 line-through">{bump.from}</span>
                            <span className="text-stone-400">→</span>
                            <span className="text-stone-800">{bump.to}</span>
                            <m.span
                                variants={appear(0.5 + index * 0.3)}
                                className="ml-auto grid size-4 place-items-center rounded-full bg-green-500/90 text-white"
                            >
                                <CheckIcon className="size-2.5" />
                            </m.span>
                        </li>
                    ))}
                </ul>
            </Plate>
            <m.p
                variants={appear(1.9)}
                className="flex items-center gap-2 text-[11.5px] whitespace-nowrap text-stone-500"
            >
                <CheckIcon className="size-3 text-green-600" />
                lockfile regenerated · 48 tests green · opened as one pull request
            </m.p>
        </Media>
    );
}

const ROWS = [
    { id: "NOC-51", title: "Issue search misses hyphenated titles" },
    { id: "NOC-47", title: "Label picker loses focus on Escape" },
    { id: "NOC-42", title: "Kanban avatars flash on first paint" },
];

function FeatureMedia() {
    return (
        <Media label="An issue list gets a label filter. The empty state gives way to a filter chip and three matching rows sliding in.">
            <IssueLine
                id="NOC-58"
                title="Filter the board by label"
                label="feature"
                tone="bg-violet-400"
            />
            <Plate>
                <div className="flex items-center gap-2 border-b border-stone-200 px-3 py-1.5 text-[11.5px]">
                    <span className="flex items-center gap-1.5 text-stone-400">
                        <SearchIcon className="size-3" />
                        Search
                    </span>
                    <m.span
                        variants={{
                            hidden: { opacity: 0, scale: 0.9 },
                            shown: {
                                opacity: 1,
                                scale: 1,
                                transition: { duration: 0.35, delay: 0.6, ease: EASE_OUT },
                            },
                        }}
                        className="ml-auto flex items-center gap-1.5 rounded-[3px] bg-primary/10 px-1.5 py-0.5 text-primary"
                    >
                        <FilterIcon className="size-3" />
                        label: frontend
                    </m.span>
                </div>
                <div className="relative min-h-[88px]">
                    <m.div
                        variants={swap(0.6)}
                        className="absolute inset-0 m-2 grid place-items-center rounded-[3px] border border-dashed border-stone-300 text-[11.5px] text-stone-400"
                    >
                        No filter yet. Showing everything.
                    </m.div>
                    <ul className="divide-y divide-stone-100">
                        {ROWS.map((row, index) => (
                            <m.li
                                key={row.id}
                                variants={{
                                    hidden: { opacity: 0, x: -6 },
                                    shown: {
                                        opacity: 1,
                                        x: 0,
                                        transition: {
                                            duration: 0.4,
                                            delay: 0.9 + index * 0.12,
                                            ease: EASE_OUT,
                                        },
                                    },
                                }}
                                className="flex items-center gap-2.5 px-3 py-1.5 text-[12px]"
                            >
                                <span className="size-2 rounded-full border border-stone-400" />
                                <span className="font-mono text-stone-400">{row.id}</span>
                                <span className="truncate text-stone-800">{row.title}</span>
                                <span className="ml-auto rounded-[3px] bg-violet-100 px-1.5 text-[11px] text-violet-700">
                                    frontend
                                </span>
                            </m.li>
                        ))}
                    </ul>
                </div>
            </Plate>
        </Media>
    );
}

const KINDS = [
    {
        name: "Bugs",
        body: "The small, well-understood ones. A null check, an off-by-one, a flaky test nobody has had a free afternoon for.",
        tags: ["Null checks", "Off-by-one", "Flaky tests", "Race conditions"],
        Art: BugMedia,
    },
    {
        name: "Chores",
        body: "The work that keeps a codebase honest and never makes a roadmap. Bumps, renames, dead code, lint debt.",
        tags: ["Dependency bumps", "Renames", "Dead code", "Lint debt"],
        Art: ChoreMedia,
    },
    {
        name: "Small features",
        body: "The asks that are obvious to everyone and urgent to no one. Empty states, a filter, an export, a shortcut.",
        tags: ["Empty states", "Filters", "Exports", "Keyboard shortcuts"],
        Art: FeatureMedia,
    },
];

export default function BacklogKindsSection() {
    return (
        <section
            aria-labelledby="kinds-title"
            className="w-full bg-cocoa px-4 py-24 md:px-8 md:py-36"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    label="What goes on the board"
                    tone="dark"
                    titleId="kinds-title"
                    title="What you hand it. The pile, as it is."
                    description="Nothing changes about how your team files work. Bugs, chores and small asks go on the board the way they always did. Darwin takes the ones it can prove."
                />
                <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-3 md:gap-8">
                    {KINDS.map(({ name, body, tags, Art }, index) => (
                        <FadeIn key={name} delay={index * 0.1}>
                            <figure className="flex h-full flex-col bg-cocoa-card p-3 ring-1 ring-parchment/8">
                                <Art />
                                <figcaption className="flex flex-1 flex-col px-2 pt-6 pb-3">
                                    <p className="text-[21px] leading-[1.2] font-medium tracking-[-0.025em] text-parchment">
                                        {name}
                                    </p>
                                    <p className="mt-2 text-[14px] leading-snug text-parchment/70">
                                        {body}
                                    </p>
                                    <ul className="mt-5 flex flex-wrap gap-1.5">
                                        {tags.map((tag) => (
                                            <li
                                                key={tag}
                                                className="rounded-[3px] px-2 py-1 text-[12.5px] text-parchment/80 ring-1 ring-parchment/15"
                                            >
                                                {tag}
                                            </li>
                                        ))}
                                    </ul>
                                </figcaption>
                            </figure>
                        </FadeIn>
                    ))}
                </div>
            </div>
        </section>
    );
}
