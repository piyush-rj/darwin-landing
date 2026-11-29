import { Button } from "@/components/how/Button";
import {
    BranchMergeDirectionIcon,
    ChangedFilesIcon,
    CheckIcon,
    CommitsIcon,
    MergeIcon,
} from "@/components/icons";
import { PULL_REQUEST_STATE, ReviewState } from "@/lib/review/pullRequestState";
import { cn } from "@/lib/utils";

import {
    isMerged,
    JOURNEY_ISSUE,
    JOURNEY_PULL_REQUEST,
    type JourneyScene,
    MERGE_PRESSED_AT,
    POINTER_ARRIVES_AT_MERGE,
} from "./issueJourney";
import StagePointer, { type PointerPhase } from "./StagePointer";

const MONO = "font-mono text-[11px] text-neutral-500";

function pointerPhaseOf(scene: JourneyScene): PointerPhase {
    if (scene.step !== "merged" || isMerged(scene)) return "away";
    if (scene.beat >= MERGE_PRESSED_AT) return "press";
    return scene.beat >= POINTER_ARRIVES_AT_MERGE ? "hover" : "away";
}

export function PullRequestDetails({ scene }: { scene: JourneyScene }) {
    const state = PULL_REQUEST_STATE[isMerged(scene) ? ReviewState.Merged : ReviewState.Open];
    const StateIcon = state.icon;

    return (
        <section className="surface-card flex flex-col gap-3 rounded-none p-3">
            <div className="flex items-center gap-2">
                <span
                    className={cn(
                        "flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium transition-colors duration-300",
                        state.surface,
                        state.text,
                    )}
                >
                    <StateIcon className="size-3" />
                    {state.label}
                </span>
                <span className={cn(MONO, "truncate")}>
                    {JOURNEY_ISSUE.project}#{JOURNEY_PULL_REQUEST.number}
                </span>
            </div>

            <p className="text-[13.5px] leading-snug font-medium text-neutral-100">
                {JOURNEY_PULL_REQUEST.title}
            </p>

            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
                <span
                    className={cn(
                        MONO,
                        "flex items-center gap-0.5 rounded-full border border-border px-2 py-1",
                    )}
                >
                    {JOURNEY_PULL_REQUEST.baseBranch}
                    <BranchMergeDirectionIcon
                        aria-hidden
                        className="size-3 shrink-0 text-neutral-600"
                    />
                    {JOURNEY_PULL_REQUEST.headBranch}
                </span>
                <span className="flex items-center gap-1.5 text-[12px] text-neutral-400">
                    <ChangedFilesIcon className="size-3.5" />
                    {JOURNEY_PULL_REQUEST.changedFiles}
                    <span className="text-success">+{JOURNEY_PULL_REQUEST.additions}</span>
                    <span className="text-danger">−{JOURNEY_PULL_REQUEST.deletions}</span>
                </span>
                <span className="flex items-center gap-1.5 text-[12px] text-neutral-400">
                    <CommitsIcon className="size-3.5" />
                    {JOURNEY_PULL_REQUEST.commits}
                </span>
                <span className="flex items-center gap-1 text-[12px] text-success">
                    <CheckIcon className="size-3.5" />
                    Checks passed
                </span>
            </div>
        </section>
    );
}

export function MergeBox({ scene }: { scene: JourneyScene }) {
    const pointerPhase = pointerPhaseOf(scene);
    const merged = isMerged(scene);
    const mergedLook = PULL_REQUEST_STATE[ReviewState.Merged];

    return (
        <section className="surface-card overflow-hidden rounded-none">
            <div className="flex items-start gap-x-2.5 px-3 py-3">
                <MergeIcon
                    aria-hidden
                    className={cn(
                        "mt-px size-4 shrink-0 transition-colors duration-300",
                        merged ? mergedLook.text : "text-success",
                    )}
                />
                <div className="min-w-0">
                    <p className="text-[13px] leading-[18px] font-medium text-neutral-100">
                        {merged ? "Pull request merged" : "No conflicts with base branch"}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-neutral-500">
                        {merged
                            ? `${JOURNEY_ISSUE.identifier} is done.`
                            : `Squash and merge into ${JOURNEY_PULL_REQUEST.baseBranch}.`}
                    </p>
                </div>
            </div>
            <div className="flex items-center border-t border-border px-3 py-2.5">
                <span className="relative">
                    <Button
                        variant="default"
                        tabIndex={-1}
                        className={cn(
                            "pointer-events-none gap-x-1.5 rounded-full px-2.5 font-medium text-white transition-[scale,background-color] duration-150",
                            merged ? "bg-[#7C7EE8]" : "bg-green-700",
                            pointerPhase === "press" && "scale-95",
                        )}
                    >
                        {merged ? <MergeIcon /> : <CheckIcon />}
                        {merged ? "Merged" : "Merge pull request"}
                    </Button>
                    <StagePointer phase={pointerPhase} />
                </span>
            </div>
        </section>
    );
}
