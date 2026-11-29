"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { DRAW_SECONDS } from "./howMotion";

const WIPE_EASE = [0.45, 0, 0.2, 1] as const;
const WIPE_MASK =
    "[mask-image:linear-gradient(90deg,black_45%,transparent_55%)] [mask-size:260%_100%]";

export default function SketchWipe({
    shown,
    seconds = DRAW_SECONDS,
    label,
    className,
    style,
    children,
}: {
    shown: boolean;
    seconds?: number;
    label?: string;
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
}) {
    const reduceMotion = useReducedMotion();

    return (
        <m.div
            role={label ? "img" : undefined}
            aria-label={label}
            className={cn(WIPE_MASK, className)}
            style={style}
            initial={{ maskPosition: "100% 0%" }}
            animate={{ maskPosition: shown ? "0% 0%" : "100% 0%" }}
            transition={{ duration: reduceMotion ? 0 : seconds, ease: WIPE_EASE }}
        >
            {children}
        </m.div>
    );
}
