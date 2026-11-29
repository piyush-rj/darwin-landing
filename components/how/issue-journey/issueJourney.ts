import {
    AddIcon,
    CheckIcon,
    CommitsIcon,
    type IconType,
    RunLogCommandIcon,
    RunLogFileReadIcon,
    RunLogFileWriteIcon,
} from "@/components/icons";

import { AgentStatus, type StatusGlyph, statusGlyph, TaskStatus } from "../status";

export type JourneyStepId = "intro" | "create" | "todo" | "progress" | "raised" | "merged";

export type JourneyStep = {
    id: JourneyStepId;
    name: string;
    body: string;
    marker?: StatusGlyph;
    screenHeights: number;
    beats: number;
};

export type JourneyScene = { step: JourneyStepId; beat: number };

export type LogRow = { icon: IconType; verb: string; detail: string };

export const JOURNEY_ISSUE = {
    identifier: "WEB-214",
    project: "acme/web",
    title: "Checkout total is wrong after a coupon is removed",
    description:
        "Add a coupon at checkout, then remove it. The total keeps the discount until the page is reloaded.",
    label: "Bug",
    reporter: "You",
};

export const JOURNEY_PULL_REQUEST = {
    number: 153,
    title: "fix(cart): recalculate total when a coupon is removed",
    baseBranch: "main",
    headBranch: "darwin/web-214",
    changedFiles: 14,
    additions: 84,
    deletions: 23,
    commits: 1,
};

export const JOURNEY_LOGS: LogRow[] = [
    { icon: RunLogFileReadIcon, verb: "Explored", detail: "cart/total.ts, cart/coupons.ts" },
    { icon: RunLogFileWriteIcon, verb: "Edited", detail: "cart/total.ts, cart/total.test.ts" },
    { icon: CheckIcon, verb: "Reviewed", detail: "its own change" },
    { icon: RunLogCommandIcon, verb: "Ran", detail: "bun test cart" },
    { icon: CommitsIcon, verb: "Committed", detail: JOURNEY_PULL_REQUEST.title },
];

const STEP_SCREEN_HEIGHTS = 0.36;
const LAST_STEP_SCREEN_HEIGHTS = 0.2;
const TITLE_TYPING_BEATS = 10;
export const POINTER_ARRIVES_AT_CREATE = TITLE_TYPING_BEATS + 1;
export const CREATE_PRESSED_AT = TITLE_TYPING_BEATS + 2;
export const POINTER_ARRIVES_AT_MERGE = 1;
export const MERGE_PRESSED_AT = 2;
export const MERGED_AT = 3;
export const MERGE_LAST_BEAT = MERGED_AT + 1;

export const JOURNEY_STEPS: JourneyStep[] = [
    {
        id: "intro",
        name: "Timeline",
        body: "Follow one issue from the moment it is filed to the moment it is merged. You do the first step and the last one. Darwin handles everything in between on its own.",
        screenHeights: STEP_SCREEN_HEIGHTS,
        beats: 1,
    },
    {
        id: "create",
        name: "Create an issue",
        body: "Write it the way you would for a teammate. A title, what is wrong, a priority. This is the only work you have to do. From here, Darwin takes over.",
        marker: { icon: AddIcon, titleBox: "text-[#8a8f98]" },
        screenHeights: STEP_SCREEN_HEIGHTS,
        beats: TITLE_TYPING_BEATS + 4,
    },
    {
        id: "todo",
        name: "To do",
        body: "The issue lands on the board. Nobody has to assign it, estimate it or plan a sprint around it. Darwin sees it and picks it up by itself.",
        marker: statusGlyph(TaskStatus.Todo),
        screenHeights: STEP_SCREEN_HEIGHTS,
        beats: 2,
    },
    {
        id: "progress",
        name: "In progress",
        body: "Darwin picks it up and works in a fresh copy of your repo. It reads the code, makes the change and runs your checks. Every file it opens and every command it runs shows in the logs as it happens. You do not have to watch. If something is unclear, it stops and asks you instead of guessing.",
        marker: statusGlyph(TaskStatus.InProgress),
        screenHeights: STEP_SCREEN_HEIGHTS,
        beats: JOURNEY_LOGS.length + 2,
    },
    {
        id: "raised",
        name: "PR raised",
        body: "When the checks pass, Darwin opens the pull request on its own, with the diff and the passing checks attached. You did not write a line or run a command.",
        marker: statusGlyph(AgentStatus.PrRaised),
        screenHeights: STEP_SCREEN_HEIGHTS,
        beats: 2,
    },
    {
        id: "merged",
        name: "Merged",
        body: "The last step is yours. Review it the way you would review a teammate's work, then press merge. Nothing ships until you do.",
        marker: statusGlyph(AgentStatus.Merged),
        screenHeights: LAST_STEP_SCREEN_HEIGHTS,
        beats: MERGED_AT + 2,
    },
];

const TOTAL_SCREEN_HEIGHTS = JOURNEY_STEPS.reduce((sum, step) => sum + step.screenHeights, 0);

export const SCREEN_HEIGHTS_TO_LAST_STEP =
    TOTAL_SCREEN_HEIGHTS - JOURNEY_STEPS[JOURNEY_STEPS.length - 1].screenHeights;
export const LAST_STEP_STARTS_AT = SCREEN_HEIGHTS_TO_LAST_STEP / TOTAL_SCREEN_HEIGHTS;

export function sceneAt(progress: number): JourneyScene {
    let travelled = progress * TOTAL_SCREEN_HEIGHTS;
    for (const step of JOURNEY_STEPS) {
        if (travelled < step.screenHeights) {
            return {
                step: step.id,
                beat: Math.floor((travelled / step.screenHeights) * step.beats),
            };
        }
        travelled -= step.screenHeights;
    }
    const last = JOURNEY_STEPS[JOURNEY_STEPS.length - 1];
    return { step: last.id, beat: last.beats - 1 };
}

export function hasReached(scene: JourneyScene, step: JourneyStepId) {
    const order = JOURNEY_STEPS.map(({ id }) => id);
    return order.indexOf(scene.step) >= order.indexOf(step);
}

export function typedTitle(scene: JourneyScene) {
    if (scene.step === "intro") return "";
    if (scene.step !== "create") return JOURNEY_ISSUE.title;
    const share = Math.min(1, scene.beat / TITLE_TYPING_BEATS);
    return JOURNEY_ISSUE.title.slice(0, Math.round(JOURNEY_ISSUE.title.length * share));
}

export function shownLogCount(scene: JourneyScene) {
    if (scene.step === "progress") return Math.min(JOURNEY_LOGS.length, Math.max(0, scene.beat));
    return hasReached(scene, "raised") ? JOURNEY_LOGS.length : 0;
}

export function isMerged(scene: JourneyScene) {
    return scene.step === "merged" && scene.beat >= MERGED_AT;
}

export function statusOf(scene: JourneyScene) {
    if (isMerged(scene)) return AgentStatus.Merged;
    if (hasReached(scene, "raised")) return AgentStatus.PrRaised;
    if (hasReached(scene, "progress")) return TaskStatus.InProgress;
    return TaskStatus.Todo;
}
