"use client";

import {
    computeNewLineNumber,
    computeOldLineNumber,
    Decoration,
    Diff,
    getCollapsedLinesCountBetween,
    type GutterOptions,
    Hunk,
    parseDiff,
    tokenize,
} from "react-diff-view";
import refractor from "refractor/core";
import typescript from "refractor/lang/typescript";

import IconWrapper from "@/components/how/IconWrapper";
import {
    DiffExpandIcon,
    DiffFileRowIcon,
    ExternalLinkIcon,
    GithubLogoIcon,
    OptionsMenuIcon,
} from "@/components/icons";

import { codeThemeVars } from "./codeTheme";
import ReviewFileRow, { splitPath } from "./ReviewFileRow";
import { REVIEW_FILES, REVIEW_OPEN_FILE } from "./reviewMockData";

refractor.register(typescript);

const OPEN_FILE_DIFF = parseDiff(
    [
        `diff --git a/${REVIEW_OPEN_FILE.filename} b/${REVIEW_OPEN_FILE.filename}`,
        `--- a/${REVIEW_OPEN_FILE.filename}`,
        `+++ b/${REVIEW_OPEN_FILE.filename}`,
        REVIEW_OPEN_FILE.patch,
    ].join("\n"),
    { nearbySequences: "zip" },
)[0]!;

const OPEN_FILE_TOKENS = tokenize(OPEN_FILE_DIFF.hunks, {
    highlight: true,
    refractor,
    language: "typescript",
});

const TOTAL_ADDITIONS = REVIEW_FILES.reduce((sum, file) => sum + file.additions, 0);
const TOTAL_DELETIONS = REVIEW_FILES.reduce((sum, file) => sum + file.deletions, 0);

function lineNumberGutter({ change, side }: GutterOptions) {
    if (side === "old") return null;
    const lineNumber = computeNewLineNumber(change);
    return lineNumber === -1 ? computeOldLineNumber(change) : lineNumber;
}

function selectNothing() {}

function UnchangedLines({ count }: { count: number }) {
    if (count <= 0) return null;
    return (
        <Decoration>
            <div className="flex w-full items-center justify-center gap-1.5 py-1 font-headline text-[12.5px] text-neutral-500">
                <DiffExpandIcon className="size-3" />
                {count} unchanged {count === 1 ? "line" : "lines"}
            </div>
        </Decoration>
    );
}

function OpenFileDiff() {
    const { name, directory } = splitPath(REVIEW_OPEN_FILE.filename);

    return (
        <div className="relative flex min-h-0 min-w-0">
            <div
                aria-hidden
                className="pointer-events-none absolute -inset-y-1 -right-1 z-10 w-[32%] bg-linear-to-r from-transparent to-cocoa to-75%"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -inset-x-1 -bottom-1 z-10 h-[26%] bg-linear-to-b from-transparent to-cocoa to-75%"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -right-1 -bottom-1 z-10 size-[42%] bg-radial-[at_100%_100%] from-cocoa from-20% to-transparent to-70%"
            />
            <section
                style={codeThemeVars()}
                className="surface-card flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg"
            >
                <header className="flex shrink-0 items-center gap-2 px-3 py-2.5">
                    <DiffFileRowIcon className="size-3.5 shrink-0 text-neutral-500" />
                    <span className="shrink-0 font-headline text-[14px] font-medium text-neutral-100">
                        {name}
                    </span>
                    <span className="min-w-0 flex-1 truncate pb-[1.5px] font-headline text-[14px] text-overlay/60">
                        {directory}
                    </span>
                    <span className="hidden shrink-0 rounded-md px-2 py-1 font-headline text-[12px] text-neutral-500 sm:block">
                        Whole file
                    </span>
                    <span className="shrink-0 font-headline text-[12.5px] tabular-nums">
                        <span className="text-success">+{REVIEW_OPEN_FILE.additions}</span>
                        <span className="text-danger"> −{REVIEW_OPEN_FILE.deletions}</span>
                    </span>
                    <ExternalLinkIcon className="size-3.5 shrink-0 text-neutral-600" />
                </header>

                <div className="min-h-0 flex-1 overflow-hidden max-md:[&_.diff-code]:whitespace-pre!">
                    <Diff
                        viewType="unified"
                        diffType={OPEN_FILE_DIFF.type}
                        hunks={OPEN_FILE_DIFF.hunks}
                        tokens={OPEN_FILE_TOKENS}
                        renderGutter={lineNumberGutter}
                        className="review-diff"
                    >
                        {(hunks) =>
                            hunks.flatMap((hunk, index) => [
                                <UnchangedLines
                                    key={`gap-${hunk.content}`}
                                    count={getCollapsedLinesCountBetween(
                                        index === 0 ? null : hunks[index - 1]!,
                                        hunk,
                                    )}
                                />,
                                <Hunk key={`hunk-${hunk.content}`} hunk={hunk} />,
                            ])
                        }
                    </Diff>
                </div>
            </section>
        </div>
    );
}

export default function ReviewMock() {
    return (
        <div inert className="theme-playground size-full">
            <div className="flex size-full flex-col overflow-hidden text-foreground">
                <header className="flex shrink-0 items-center gap-1.5 px-4 pt-3">
                    <p className="hidden px-4 font-headline text-[12.5px] text-neutral-500 tabular-nums md:block">
                        {REVIEW_FILES.length} files changed{" "}
                        <span className="text-success">+{TOTAL_ADDITIONS}</span>{" "}
                        <span className="text-danger">−{TOTAL_DELETIONS}</span>
                    </p>
                    <div className="ml-auto hidden items-center gap-1.5 sm:flex">
                        <IconWrapper icon={OptionsMenuIcon} variant="ring" />
                        <IconWrapper icon={GithubLogoIcon} variant="outline" />
                    </div>
                </header>

                <div className="grid min-h-0 flex-1 gap-4 px-4 py-4 md:grid-cols-[20rem_minmax(0,1fr)]">
                    <aside className="hidden min-h-0 flex-col gap-2 px-1 md:flex">
                        {REVIEW_FILES.map((file) => (
                            <ReviewFileRow
                                key={file.filename}
                                file={file}
                                selected={file === REVIEW_OPEN_FILE}
                                onSelect={selectNothing}
                            />
                        ))}
                    </aside>
                    <OpenFileDiff />
                </div>
            </div>
        </div>
    );
}
