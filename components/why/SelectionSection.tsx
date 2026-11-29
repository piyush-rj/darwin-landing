"use client";

import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";
import HairlineFigure from "@/components/utility/HairlineFigure";
import { mountSelectionTree } from "@/lib/hairline/figures/selectionTree";

const LEGEND = [
    { glyph: "h-px w-6 bg-stone-900", text: "a fix we tried" },
    { glyph: "h-px w-6 bg-stone-300", text: "failed one of your tests" },
    {
        glyph: "h-2.5 w-4 bg-leaf ring-1 ring-leaf-edge",
        text: "passed every test, became a pull request",
    },
];

export default function SelectionSection() {
    return (
        <section
            aria-labelledby="selection-title"
            className="w-full bg-paper px-4 pt-24 pb-16 md:px-8 md:pt-28 md:pb-20"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    label="Chapter four"
                    titleId="selection-title"
                    title="Don't trust the fix. Select for it."
                    description="Nature never designs the right animal. It tries many and keeps what survives. Your test suite is the environment: try a fix, run it against everything you already know is true, keep the one that lives. That loop is Darwin."
                />
                <FadeIn className="mt-8 md:mt-4">
                    <div className="mask-t-from-85% mask-b-from-85% [--figure-ground:var(--color-paper)] [--figure-ink:var(--color-cocoa)]">
                        <HairlineFigure
                            figure={mountSelectionTree}
                            value={0}
                            label="A tree grows from a patch of ground. Dead branches stop short with a tick, the lineages that survived turn blue and end in green cards."
                            className="mx-auto w-full max-w-[860px]"
                        />
                    </div>
                </FadeIn>
                <FadeIn delay={0.1}>
                    <ul className="mt-2 flex flex-wrap justify-center gap-x-10 gap-y-3 text-[13px] text-stone-500">
                        {LEGEND.map(({ glyph, text }) => (
                            <li key={text} className="flex items-center gap-3">
                                <span className={`block ${glyph}`} />
                                <span>{text}</span>
                            </li>
                        ))}
                    </ul>
                </FadeIn>
            </div>
        </section>
    );
}
