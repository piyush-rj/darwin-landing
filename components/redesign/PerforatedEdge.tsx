"use client";

import type { ReactNode } from "react";

import { type EdgeSide, STRIP_DEPTH, usePerforatedEdge } from "./usePerforatedEdge";

export default function PerforatedEdge({
    sides,
    overFooter = false,
    children,
}: {
    sides: EdgeSide[];
    overFooter?: boolean;
    children: ReactNode;
}) {
    const [edgeRef, edgeStyle] = usePerforatedEdge<HTMLDivElement>(sides);
    const hang = overFooter ? { marginBottom: -STRIP_DEPTH } : undefined;
    return (
        <div ref={edgeRef} style={{ ...edgeStyle, ...hang }}>
            {children}
        </div>
    );
}
