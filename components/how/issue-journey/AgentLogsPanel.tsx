import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

import AgentLogRowFrame from "@/components/how/AgentLogRowFrame";
import { DropdownCaretIcon } from "@/components/icons";
import { DARWIN_LOGO_BRAND_COLOR, DarwinBlockLogo } from "@/components/logo/DarwinBlockLogo";
import { cn } from "@/lib/utils";

import { JOURNEY_LOGS, type JourneyScene, type LogRow, shownLogCount } from "./issueJourney";
import { STAGE_SPRING } from "./stageMotion";

const ROW_SPRING = STAGE_SPRING;

function LogLine({ row }: { row: LogRow }) {
    return (
        <AgentLogRowFrame depth={0} icon={row.icon}>
            <div className="flex h-[22px] min-w-0 items-center gap-1.5 text-[13px] leading-[22px]">
                <span className="shrink-0 text-overlay/55">{row.verb}</span>
                <span className="truncate text-overlay/70">{row.detail}</span>
            </div>
        </AgentLogRowFrame>
    );
}

function WorkingLine() {
    return (
        <AgentLogRowFrame depth={0}>
            <div className="flex h-[22px] items-center text-[13px] leading-[22px]">
                <span className="shimmer-text">Working</span>
            </div>
        </AgentLogRowFrame>
    );
}

export default function AgentLogsPanel({ scene }: { scene: JourneyScene }) {
    const live = scene.step === "progress";
    const rows = JOURNEY_LOGS.slice(0, shownLogCount(scene));
    const stillWorking = live && rows.length < JOURNEY_LOGS.length;

    return (
        <section className="surface-card overflow-hidden rounded-none">
            <div className="flex items-center gap-2 px-3 py-2.5">
                <span className={cn("size-4", DARWIN_LOGO_BRAND_COLOR)}>
                    <DarwinBlockLogo className="size-4" />
                </span>
                <span className="text-[12px] font-medium text-overlay/50">
                    {live ? "Agent logs" : `Agent logs · ${JOURNEY_LOGS.length} steps`}
                </span>
                <DropdownCaretIcon
                    aria-hidden
                    className={cn(
                        "ml-auto size-4 text-neutral-500 transition-transform",
                        live && "-rotate-180",
                    )}
                />
            </div>

            <AnimatePresence initial={false}>
                {live && (
                    <m.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={ROW_SPRING}
                        className="overflow-hidden"
                    >
                        <div className="border-t border-[var(--surface-card-border)] px-3 py-1.5">
                            <AnimatePresence initial={false}>
                                {rows.map((row) => (
                                    <m.div
                                        key={row.detail}
                                        initial={{ height: 0 }}
                                        animate={{ height: "auto" }}
                                        exit={{ height: 0 }}
                                        transition={ROW_SPRING}
                                        className="overflow-hidden"
                                    >
                                        <LogLine row={row} />
                                    </m.div>
                                ))}
                            </AnimatePresence>
                            {stillWorking && <WorkingLine />}
                        </div>
                    </m.div>
                )}
            </AnimatePresence>
        </section>
    );
}
