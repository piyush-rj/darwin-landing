import * as m from "motion/react-m";

import { PointerCursorIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type PointerPhase = "away" | "hover" | "press";

const POINTER_SPRING = { type: "spring", stiffness: 140, damping: 20 } as const;

export default function StagePointer({ phase }: { phase: PointerPhase }) {
    const pressing = phase === "press";
    return (
        <m.span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 z-20"
            initial={false}
            animate={phase === "away" ? { x: 120, y: 90, opacity: 0 } : { x: 0, y: 0, opacity: 1 }}
            transition={POINTER_SPRING}
        >
            <span
                className={cn(
                    "absolute -top-3 -left-3 size-6 rounded-full bg-primary/25 transition-all duration-150",
                    pressing ? "scale-100 opacity-100" : "scale-50 opacity-0",
                )}
            />
            <PointerCursorIcon
                className={cn(
                    "relative size-6 text-white filter-[drop-shadow(0_0_1px_rgb(0_0_0))_drop-shadow(0_4px_6px_rgb(0_0_0/0.2))] transition-transform duration-100",
                    pressing && "scale-85",
                )}
            />
        </m.span>
    );
}
