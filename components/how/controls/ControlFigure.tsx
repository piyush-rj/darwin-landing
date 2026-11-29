"use client";

import { useInView } from "motion/react";
import { useEffect, useState } from "react";

import type { Drawing } from "@/components/redesign/sketch/sketch";
import Sketch from "@/components/redesign/sketch/SketchLayer";
import { usePerforatedEdge } from "@/components/redesign/usePerforatedEdge";
import { cn } from "@/lib/utils";
import type { SketchLabel } from "@/types/sketch.type";

import { ON_SCREEN } from "../howMotion";
import { NEAR_SCREEN_MARGIN } from "../nearScreen";
import SketchWipe from "../SketchWipe";

type FigureArt = { drawing: Drawing[]; labels: SketchLabel[] };

const FIGURE_ART_LOADERS = {
    executionMode: () =>
        import("./executionModeDrawing").then((art) => ({
            drawing: art.EXECUTION_MODE_DRAWING,
            labels: art.EXECUTION_MODE_LABELS,
        })),
    bugProof: () =>
        import("./bugProofDrawing").then((art) => ({
            drawing: art.BUG_PROOF_DRAWING,
            labels: art.BUG_PROOF_LABELS,
        })),
    productDiff: () =>
        import("./productDiffDrawing").then((art) => ({
            drawing: art.PRODUCT_DIFF_DRAWING,
            labels: art.PRODUCT_DIFF_LABELS,
        })),
} satisfies Record<string, () => Promise<FigureArt>>;

export type ControlFigureName = keyof typeof FIGURE_ART_LOADERS;

export default function ControlFigure({
    name,
    width,
    height,
    alt,
    className,
}: {
    name: ControlFigureName;
    width: number;
    height: number;
    alt: string;
    className?: string;
}) {
    const [panel, panelEdge] = usePerforatedEdge<HTMLDivElement>();
    const nearScreen = useInView(panel, { once: true, margin: NEAR_SCREEN_MARGIN });
    const onScreen = useInView(panel, ON_SCREEN);
    const [art, setArt] = useState<FigureArt | null>(null);

    useEffect(() => {
        if (!nearScreen) return;
        let cancelled = false;
        FIGURE_ART_LOADERS[name]().then((loaded) => {
            if (!cancelled) setArt(loaded);
        });
        return () => {
            cancelled = true;
        };
    }, [nearScreen, name]);

    return (
        <div
            ref={panel}
            style={panelEdge}
            className={cn("overflow-hidden bg-parchment", className)}
        >
            <SketchWipe shown={onScreen && art !== null}>
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    role="img"
                    aria-label={alt}
                    preserveAspectRatio="xMidYMid slice"
                    className="block aspect-[5/4] w-full text-stone-800"
                >
                    {art && (
                        <>
                            <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                                <Sketch drawings={art.drawing} />
                            </g>
                            {art.labels.map((label) => (
                                <text
                                    key={`${label.text}-${label.x}-${label.y}`}
                                    x={label.x}
                                    y={label.y}
                                    textAnchor={label.anchor ?? "middle"}
                                    fontSize={label.size ?? 11}
                                    letterSpacing={1.2}
                                    className="fill-stone-700 font-mono"
                                >
                                    {label.text}
                                </text>
                            ))}
                        </>
                    )}
                </svg>
            </SketchWipe>
        </div>
    );
}
