import { CheckIcon } from "@/components/icons";
import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";
import { cn } from "@/lib/utils";

import { formatUsd } from "./billingFormat";
import { COMPARE_GROUPS, type CompareCell } from "./compareRows";
import { PLANS } from "./plans";

const ROW = "grid grid-cols-[minmax(180px,1.4fr)_repeat(3,minmax(140px,1fr))]";
const CELL = "px-4 md:px-5";
const FEATURED_COLUMN = "bg-stone-900/[0.035]";
const NAVBAR_CLEARANCE = "md:-mt-[76px] md:pt-[76px]";

function Cell({ cell }: { cell: CompareCell }) {
    if (cell === true) {
        return (
            <span role="img" aria-label="Included" className="flex text-primary">
                <CheckIcon aria-hidden className="size-4" />
            </span>
        );
    }
    if (cell === false) {
        return (
            <span role="img" aria-label="Not included" className="text-stone-300">
                —
            </span>
        );
    }
    return (
        <span className="flex flex-col gap-0.5">
            <span className="font-medium text-stone-950 tabular-nums">{cell.value}</span>
            {cell.note && <span className="text-[12.5px] text-stone-500">{cell.note}</span>}
        </span>
    );
}

export default function CompareSection() {
    return (
        <section
            id="compare"
            aria-labelledby="compare-title"
            className="w-full bg-paper px-4 py-20 md:px-8 md:py-28"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    label="Compare"
                    titleId="compare-title"
                    title="Every plan, line by line."
                    description="The same table you will find in Settings once you are in. Limits count per organization, and everything Darwin does to a pull request is on every plan."
                />

                <FadeIn delay={0.1} amount={0.05} className="mt-14 md:mt-20">
                    <div
                        role="table"
                        aria-label="Plan comparison"
                        className="-mx-4 overflow-x-auto px-4 text-[15px] [scrollbar-width:thin] md:mx-0 md:overflow-visible md:px-0"
                    >
                        <div className="min-w-[640px]">
                            <div
                                role="rowgroup"
                                className={cn(
                                    "bg-paper md:sticky md:top-0 md:z-10",
                                    NAVBAR_CLEARANCE,
                                )}
                            >
                                <div role="row" className={ROW}>
                                    <div role="columnheader" className={cn(CELL, "py-4")}>
                                        <span className="sr-only">Feature</span>
                                    </div>
                                    {PLANS.map((plan) => (
                                        <div
                                            key={plan.key}
                                            role="columnheader"
                                            className={cn(
                                                CELL,
                                                "flex flex-col gap-1 py-4",
                                                plan.featured && FEATURED_COLUMN,
                                            )}
                                        >
                                            <span className="text-[18px] font-semibold tracking-[-0.02em] text-stone-950">
                                                {plan.name}
                                            </span>
                                            <span className="text-[14px] text-stone-600 tabular-nums">
                                                {formatUsd(plan.priceUsd)} / month
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {COMPARE_GROUPS.map((group, index) => (
                                <div
                                    key={group.title}
                                    role="rowgroup"
                                    className={cn(
                                        "overflow-hidden rounded-[8px] bg-white ring-1 ring-stone-200 ring-inset",
                                        index > 0 && "mt-6",
                                    )}
                                >
                                    <div role="row" className={ROW}>
                                        <div
                                            role="rowheader"
                                            className={cn(
                                                CELL,
                                                "pt-5 pb-3 text-[15px] font-semibold tracking-[-0.01em] text-stone-950",
                                            )}
                                        >
                                            {group.title}
                                        </div>
                                        {PLANS.map((plan) => (
                                            <div
                                                key={plan.key}
                                                role="cell"
                                                className={cn(plan.featured && FEATURED_COLUMN)}
                                            />
                                        ))}
                                    </div>
                                    {group.rows.map((row) => (
                                        <div
                                            key={row.label}
                                            role="row"
                                            className={cn(ROW, "border-t border-stone-200")}
                                        >
                                            <div
                                                role="rowheader"
                                                className={cn(
                                                    CELL,
                                                    "flex min-h-12 items-center py-2.5 font-medium text-stone-800",
                                                )}
                                            >
                                                {row.label}
                                            </div>
                                            {PLANS.map((plan) => (
                                                <div
                                                    key={plan.key}
                                                    role="cell"
                                                    className={cn(
                                                        CELL,
                                                        "flex min-h-12 items-center py-2.5",
                                                        plan.featured && FEATURED_COLUMN,
                                                    )}
                                                >
                                                    <Cell cell={row.cellFor(plan.key)} />
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </FadeIn>
            </div>
        </section>
    );
}
