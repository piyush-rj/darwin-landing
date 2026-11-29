"use client";

import { MotionConfig } from "motion/react";
import * as m from "motion/react-m";

import { cn } from "@/lib/utils";

import { EASE_OUT, RISE_DISTANCE, RISE_SECONDS } from "./howMotion";
import { AgentStatus, statusColumn, TaskStatus } from "./status";

const RAIL_WIDTH = 920;
const BOX_HEIGHT = 48;
const BOX_RADIUS = 8;
const PIPE_THICKNESS = 4;
const PIPE_FILLET = 8;
const OUTLINE_INSET = 1;
const BOX_PADDING = 70;
const LABEL_CHARACTER_WIDTH = 8.4;
const STEP_DELAY = 0.45;
const LIGHT_UP_LEAD = 0.35;
const ICON_POP = { type: "spring", stiffness: 420, damping: 16 } as const;

const PIPE_TOP = (BOX_HEIGHT - PIPE_THICKNESS) / 2;
const PIPE_BOTTOM = (BOX_HEIGHT + PIPE_THICKNESS) / 2;

const RAIL_STATUSES = [
    TaskStatus.Todo,
    TaskStatus.InProgress,
    AgentStatus.PrRaised,
    AgentStatus.Merged,
].map((status) => statusColumn(status));

const BOX_WIDTHS = RAIL_STATUSES.map(
    (status) => BOX_PADDING + status.title.length * LABEL_CHARACTER_WIDTH,
);
const PIPE_LENGTH =
    (RAIL_WIDTH - 2 * OUTLINE_INSET - BOX_WIDTHS.reduce((sum, width) => sum + width, 0)) /
    (RAIL_STATUSES.length - 1);

const BOXES = BOX_WIDTHS.map((width, index) => {
    const left =
        OUTLINE_INSET +
        BOX_WIDTHS.slice(0, index).reduce((sum, earlier) => sum + earlier + PIPE_LENGTH, 0);
    return { left, right: left + width };
});

function railOutline() {
    const top = OUTLINE_INSET;
    const bottom = BOX_HEIGHT - OUTLINE_INSET;
    const convex = `A${BOX_RADIUS} ${BOX_RADIUS} 0 0 1`;
    const concave = `A${PIPE_FILLET} ${PIPE_FILLET} 0 0 0`;
    const first = BOXES[0];
    const last = BOXES[BOXES.length - 1];
    const forward = BOXES.map((box, index) => {
        const next = BOXES[index + 1];
        const roof = `H${box.right - BOX_RADIUS}${convex} ${box.right} ${top + BOX_RADIUS}`;
        if (!next) return roof;
        return [
            roof,
            `V${PIPE_TOP - PIPE_FILLET}${concave} ${box.right + PIPE_FILLET} ${PIPE_TOP}`,
            `H${next.left - PIPE_FILLET}${concave} ${next.left} ${PIPE_TOP - PIPE_FILLET}`,
            `V${top + BOX_RADIUS}${convex} ${next.left + BOX_RADIUS} ${top}`,
        ].join("");
    });
    const backward = BOXES.toReversed().map((box, index, reversed) => {
        const previous = reversed[index + 1];
        const floor = `H${box.left + BOX_RADIUS}${convex} ${box.left} ${bottom - BOX_RADIUS}`;
        if (!previous) return floor;
        return [
            floor,
            `V${PIPE_BOTTOM + PIPE_FILLET}${concave} ${box.left - PIPE_FILLET} ${PIPE_BOTTOM}`,
            `H${previous.right + PIPE_FILLET}${concave} ${previous.right} ${PIPE_BOTTOM + PIPE_FILLET}`,
            `V${bottom - BOX_RADIUS}${convex} ${previous.right - BOX_RADIUS} ${bottom}`,
        ].join("");
    });
    return [
        `M${first.left + BOX_RADIUS} ${top}`,
        ...forward,
        `V${bottom - BOX_RADIUS}${convex} ${last.right - BOX_RADIUS} ${bottom}`,
        ...backward,
        `V${top + BOX_RADIUS}${convex} ${first.left + BOX_RADIUS} ${top}Z`,
    ].join("");
}

const RAIL_OUTLINE = railOutline();

export default function StatusRail() {
    return (
        <MotionConfig reducedMotion="user">
            <m.div
                className="mx-auto w-full"
                style={{ maxWidth: RAIL_WIDTH }}
                initial="dim"
                whileInView="lit"
                viewport={{ once: true, amount: 0.8 }}
                variants={{
                    dim: { opacity: 0, y: RISE_DISTANCE },
                    lit: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: RISE_SECONDS, ease: EASE_OUT },
                    },
                }}
            >
                <svg
                    viewBox={`0 0 ${RAIL_WIDTH} ${BOX_HEIGHT}`}
                    role="img"
                    aria-label="An issue moves from To do, to In progress, to PR raised, to Merged."
                    className="w-full overflow-visible"
                >
                    <path
                        d={RAIL_OUTLINE}
                        className="fill-white stroke-stone-300"
                        strokeWidth={1}
                    />
                    {RAIL_STATUSES.map((status, index) => {
                        const StatusIcon = status.icon;
                        const box = BOXES[index];
                        return (
                            <foreignObject
                                key={status.status}
                                x={box.left}
                                y={0}
                                width={box.right - box.left}
                                height={BOX_HEIGHT}
                            >
                                <m.div
                                    className="flex h-full items-center gap-2.5 pl-1.5"
                                    variants={{ dim: { opacity: 0.35 }, lit: { opacity: 1 } }}
                                    transition={{
                                        duration: 0.5,
                                        delay: LIGHT_UP_LEAD + index * STEP_DELAY,
                                    }}
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[5px] bg-stone-100">
                                        <m.span
                                            className="flex"
                                            variants={{ dim: { scale: 0.85 }, lit: { scale: 1 } }}
                                            transition={{
                                                ...ICON_POP,
                                                delay: LIGHT_UP_LEAD + index * STEP_DELAY,
                                            }}
                                        >
                                            <StatusIcon
                                                className={cn("size-[18px]", status.titleBox)}
                                            />
                                        </m.span>
                                    </span>
                                    <span className="text-[16px] tracking-[-0.01em] whitespace-nowrap text-stone-950">
                                        {status.title}
                                    </span>
                                </m.div>
                            </foreignObject>
                        );
                    })}
                </svg>
            </m.div>
        </MotionConfig>
    );
}
