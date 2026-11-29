"use client";

import { MotionConfig, type Variants } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const rise = (delay: number): Variants => ({
    hidden: { opacity: 0, y: 8 },
    shown: { opacity: 1, y: 0, transition: { duration: 0.5, delay, ease: EASE_OUT } },
});

export const swap = (delay: number): Variants => ({
    hidden: { opacity: 1 },
    shown: { opacity: 0, transition: { duration: 0.2, delay } },
});

export const appear = (delay: number): Variants => ({
    hidden: { opacity: 0 },
    shown: { opacity: 1, transition: { duration: 0.2, delay } },
});

export function Media({ label, children }: { label: string; children: ReactNode }) {
    return (
        <MotionConfig reducedMotion="user">
            <m.div
                role="img"
                aria-label={label}
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, amount: 0.5 }}
                className="flex h-72 flex-col justify-center gap-3 bg-parchment px-5 text-[12.5px] text-stone-700 md:h-80 md:px-6"
            >
                {children}
            </m.div>
        </MotionConfig>
    );
}

export function IssueLine({
    id,
    title,
    label,
    tone,
}: {
    id: string;
    title: string;
    label: string;
    tone: string;
}) {
    return (
        <m.div variants={rise(0)} className="flex items-center gap-2.5 text-[12.5px]">
            <span className="shrink-0 font-mono text-stone-400">{id}</span>
            <span className="truncate text-stone-800">{title}</span>
            <span className="ml-auto flex shrink-0 items-center gap-1.5 text-stone-500">
                <span className={`size-1.5 rounded-full ${tone}`} />
                {label}
            </span>
        </m.div>
    );
}

export function Plate({ children }: { children: ReactNode }) {
    return (
        <m.div
            variants={rise(0.1)}
            className="overflow-hidden rounded-[4px] bg-paper shadow-[0_8px_24px_-16px] shadow-stone-900/20 ring-1 ring-stone-200"
        >
            {children}
        </m.div>
    );
}

export function PlateHeader({ children }: { children: ReactNode }) {
    return (
        <div className="flex items-center justify-between border-b border-stone-200 px-3 py-1.5 text-[11.5px] text-stone-500">
            {children}
        </div>
    );
}
