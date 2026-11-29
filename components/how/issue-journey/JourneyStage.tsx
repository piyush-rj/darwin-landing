import { AnimatePresence, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { AgentStatus, type StatusGlyph, statusGlyph, TaskStatus } from "../status";
import AgentLogsPanel from "./AgentLogsPanel";
import IssueFace from "./IssueFace";
import { hasReached, isMerged, type JourneyScene } from "./issueJourney";
import { MergeBox, PullRequestDetails } from "./PullRequestPanel";
import { STAGE_SPRING } from "./stageMotion";

function Unroll({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <m.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={STAGE_SPRING}
            className="overflow-hidden"
        >
            <m.div
                initial={{ y: 18 }}
                animate={{ y: 0 }}
                exit={{ y: 18 }}
                transition={STAGE_SPRING}
                className={className}
            >
                {children}
            </m.div>
        </m.div>
    );
}

function ActivityNote({
    glyph,
    actor,
    children,
}: {
    glyph: StatusGlyph;
    actor: string;
    children: ReactNode;
}) {
    const Icon = glyph.icon;
    return (
        <Unroll className="flex items-start gap-x-2.5 py-0.5">
            <span className="flex size-[22px] shrink-0 items-center justify-center">
                <Icon className={cn("size-3.5", glyph.titleBox)} />
            </span>
            <p className="text-[13px] leading-[22px] text-neutral-500">
                <span className="font-medium text-overlay/60">{actor}</span> {children}
            </p>
        </Unroll>
    );
}

function StatusPill({ children }: { children: ReactNode }) {
    return (
        <span className="rounded-none bg-overlay/6 px-1.5 py-0.5 text-[12px] font-medium text-neutral-300">
            {children}
        </span>
    );
}

export default function JourneyStage({ scene }: { scene: JourneyScene }) {
    const created = scene.step === "todo" ? scene.beat >= 1 : hasReached(scene, "progress");
    const pickedUp = hasReached(scene, "progress");
    const raised = hasReached(scene, "raised");
    const merging = scene.step === "merged";

    return (
        <MotionConfig reducedMotion="user">
            <div
                data-theme-pinned
                className="theme-playground light w-full max-w-[580px] text-foreground"
            >
                <div className="rounded-none border border-overlay/8 bg-graphite p-6 shadow-[0_1px_2px_rgb(16_24_40/0.05),0_18px_40px_-18px_rgb(16_24_40/0.18)]">
                    <IssueFace scene={scene} />

                    <AnimatePresence initial={false}>
                        {created && (
                            <Unroll key="activity" className="pt-4">
                                <div>
                                    <AnimatePresence initial={false}>
                                        <ActivityNote
                                            key="created"
                                            glyph={statusGlyph(TaskStatus.Todo)}
                                            actor="You"
                                        >
                                            created the issue
                                        </ActivityNote>
                                        {pickedUp && (
                                            <ActivityNote
                                                key="picked-up"
                                                glyph={statusGlyph(TaskStatus.InProgress)}
                                                actor="Darwin"
                                            >
                                                moved this from <StatusPill>To do</StatusPill> to{" "}
                                                <StatusPill>In progress</StatusPill>
                                            </ActivityNote>
                                        )}
                                        {raised && (
                                            <ActivityNote
                                                key="raised"
                                                glyph={statusGlyph(AgentStatus.PrRaised)}
                                                actor="Darwin"
                                            >
                                                opened a pull request
                                            </ActivityNote>
                                        )}
                                        {isMerged(scene) && (
                                            <ActivityNote
                                                key="merged"
                                                glyph={statusGlyph(AgentStatus.Merged)}
                                                actor="You"
                                            >
                                                merged the pull request
                                            </ActivityNote>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </Unroll>
                        )}
                        {pickedUp && !merging && (
                            <Unroll key="logs" className="pt-4">
                                <AgentLogsPanel scene={scene} />
                            </Unroll>
                        )}
                        {raised && (
                            <Unroll key="pull-request" className="pt-3">
                                <PullRequestDetails scene={scene} />
                            </Unroll>
                        )}
                        {merging && (
                            <Unroll key="merge" className="pt-3">
                                <MergeBox scene={scene} />
                            </Unroll>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </MotionConfig>
    );
}
