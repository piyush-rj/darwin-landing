import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

import { Button } from "@/components/how/Button";
import { CAPSULE_SHELL } from "@/components/how/capsuleShell";
import { PRIORITY_OPTIONS } from "@/components/playground/Issue/issueHelpers";
import { cn } from "@/lib/utils";

import { statusGlyph } from "../status";
import {
    CREATE_PRESSED_AT,
    hasReached,
    JOURNEY_ISSUE,
    type JourneyScene,
    POINTER_ARRIVES_AT_CREATE,
    statusOf,
    typedTitle,
} from "./issueJourney";
import { STAGE_SPRING } from "./stageMotion";
import StagePointer, { type PointerPhase } from "./StagePointer";

const URGENT = PRIORITY_OPTIONS.find((option) => option.value === "urgent")!;
const STATUS_SLOT_PX = 30;

function pointerPhaseOf(scene: JourneyScene): PointerPhase {
    if (scene.step !== "create") return "away";
    if (scene.beat >= CREATE_PRESSED_AT) return "press";
    return scene.beat >= POINTER_ARRIVES_AT_CREATE ? "hover" : "away";
}

function Crumb({ creating }: { creating: boolean }) {
    return (
        <div className="relative h-5 overflow-hidden">
            <AnimatePresence initial={false}>
                <m.p
                    key={creating ? "new" : "filed"}
                    className="absolute inset-0 flex items-center text-sm text-neutral-500"
                    initial={{ y: 20 }}
                    animate={{ y: 0 }}
                    exit={{ y: -20 }}
                    transition={STAGE_SPRING}
                >
                    {creating ? (
                        <>
                            {JOURNEY_ISSUE.project}
                            <span className="mx-1.5 text-neutral-600">›</span>
                            <span className="text-neutral-300">New Issue</span>
                        </>
                    ) : (
                        <span className="font-mono text-[12px] tracking-[0.04em]">
                            {JOURNEY_ISSUE.identifier}
                        </span>
                    )}
                </m.p>
            </AnimatePresence>
        </div>
    );
}

function StatusSlot({ scene, shown }: { scene: JourneyScene; shown: boolean }) {
    const statusId = statusOf(scene);
    const status = statusGlyph(statusId);
    const StatusIcon = status.icon;
    return (
        <m.span
            className="relative h-5 shrink-0 overflow-hidden"
            initial={false}
            animate={{ width: shown ? STATUS_SLOT_PX : 0 }}
            transition={STAGE_SPRING}
        >
            <AnimatePresence initial={false}>
                <m.span
                    key={statusId}
                    className="absolute top-0 left-0"
                    initial={{ y: 22 }}
                    animate={{ y: 0 }}
                    exit={{ y: -22 }}
                    transition={STAGE_SPRING}
                >
                    <StatusIcon className={cn("size-5", status.titleBox)} />
                </m.span>
            </AnimatePresence>
        </m.span>
    );
}

export default function IssueFace({ scene }: { scene: JourneyScene }) {
    const creating = !hasReached(scene, "todo");
    const title = typedTitle(scene);
    const titleDone = title.length === JOURNEY_ISSUE.title.length;
    const pointerPhase = pointerPhaseOf(scene);
    const UrgentIcon = URGENT.icon;

    return (
        <div className="flex flex-col gap-4">
            <Crumb creating={creating} />

            <div className="flex items-start">
                <span className="flex h-[1.25em] items-center text-2xl">
                    <StatusSlot scene={scene} shown={!creating} />
                </span>
                <p className="min-h-[2.5em] flex-1 text-2xl leading-tight font-semibold text-neutral-100">
                    {title || <span className="text-neutral-600">Issue Title</span>}
                    {!titleDone && (
                        <span className="ml-0.5 inline-block h-[0.9em] w-px translate-y-[0.12em] animate-pulse bg-primary" />
                    )}
                </p>
            </div>

            <AnimatePresence initial={false}>
                {!hasReached(scene, "progress") && (
                    <m.div
                        key="description"
                        className="overflow-hidden"
                        initial={{ height: 0, marginTop: -16 }}
                        animate={{ height: "auto", marginTop: 0 }}
                        exit={{ height: 0, marginTop: -16 }}
                        transition={STAGE_SPRING}
                    >
                        <m.p
                            className="text-base leading-[1.65] text-neutral-400"
                            initial={false}
                            animate={{ opacity: titleDone ? 1 : 0, y: titleDone ? 0 : 8 }}
                            transition={STAGE_SPRING}
                        >
                            {JOURNEY_ISSUE.description}
                        </m.p>
                    </m.div>
                )}
            </AnimatePresence>

            <div className="flex h-8 items-center gap-2.5">
                <span className={CAPSULE_SHELL}>
                    <UrgentIcon className={URGENT.iconClassName} />
                    {URGENT.label}
                </span>
                <span className={CAPSULE_SHELL}>
                    <span className="size-2 rounded-full bg-danger" />
                    {JOURNEY_ISSUE.label}
                </span>
                <span className={CAPSULE_SHELL}>Auto Pilot</span>
                <AnimatePresence initial={false}>
                    {creating && (
                        <m.span
                            key="create"
                            className="relative ml-auto"
                            initial={{ scale: 0.6, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.6, opacity: 0 }}
                            transition={STAGE_SPRING}
                        >
                            <Button
                                variant="glossy"
                                tabIndex={-1}
                                className={cn(
                                    "pointer-events-none transition-transform duration-100",
                                    pointerPhase === "press" && "scale-95",
                                )}
                            >
                                Create Issue
                            </Button>
                            <StagePointer phase={pointerPhase} />
                        </m.span>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
