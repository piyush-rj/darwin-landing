"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const DRAW_SECONDS = 1.1;
const WIPE_EASE = [0.45, 0, 0.2, 1] as const;
const WIPE_MASK =
    "[mask-image:linear-gradient(90deg,black_45%,transparent_55%)] [mask-size:260%_100%]";

export const ON_SCREEN = { once: true, amount: 0.3 } as const;

export default function SketchWipe({
    shown,
    className,
    children,
}: {
    shown: boolean;
    className?: string;
    children: ReactNode;
}) {
    const reduceMotion = useReducedMotion();

    return (
        <m.div
            className={cn(WIPE_MASK, className)}
            initial={{ maskPosition: "100% 0%" }}
            animate={{ maskPosition: shown ? "0% 0%" : "100% 0%" }}
            transition={{ duration: reduceMotion ? 0 : DRAW_SECONDS, ease: WIPE_EASE }}
        >
            {children}
        </m.div>
    );
}
