"use client";

import type { ReactNode } from "react";

import { usePerforatedEdge } from "@/components/redesign/usePerforatedEdge";
import { cn } from "@/lib/utils";

export default function PerforatedCard({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    const [edgeRef, edgeStyle] = usePerforatedEdge<HTMLElement>();

    return (
        <div className="h-full [filter:drop-shadow(0_0_0.5px_rgb(28_25_23/0.45))_drop-shadow(0_1px_2px_rgb(28_25_23/0.08))]">
            <article
                ref={edgeRef}
                style={edgeStyle}
                className={cn("h-full bg-white p-5", className)}
            >
                {children}
            </article>
        </div>
    );
}
