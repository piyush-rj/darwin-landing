import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";

import ControlFigure, { type ControlFigureName } from "./controls/ControlFigure";
import PerforatedCard from "./controls/PerforatedCard";

type Figure = { name: ControlFigureName; width: number; height: number; alt: string };

type ControlCard = { title: string; body: string; figure: Figure };

const FIGURE_SIZE = { width: 500, height: 400 };

const CARDS: ControlCard[] = [
    {
        title: "Auto Pilot or Supervised",
        body: "Let Darwin fix the issue and open the pull request on its own. Or have it write a plan first and wait for you to approve it.",
        figure: {
            ...FIGURE_SIZE,
            name: "executionMode",
            alt: "A pencil drawing of a rail track that splits in two. On the top line a book cart runs straight through. On the bottom line the same cart waits at a barrier beside a plan sheet that is being stamped.",
        },
    },
    {
        title: "Bug proof",
        body: "For bugs, Darwin writes a test that fails before the fix and passes after, and attaches the result to the pull request.",
        figure: {
            ...FIGURE_SIZE,
            name: "bugProof",
            alt: "A pencil drawing of the same test sheet shown twice. The left one is marked with a cross and the right one with a tick, with an arrow between them.",
        },
    },
    {
        title: "Product Diff",
        body: "See each changed screen before and after, side by side. Pin a comment right on the screen and send it back.",
        figure: {
            width: 400,
            height: 400,
            name: "productDiff",
            alt: "A pencil drawing of two browser windows side by side showing the same page before and after. A comment pin sits on the button that changed.",
        },
    },
];

const CARD_GAP = 0.1;
const TEXT_FOLLOWS_BY = 0.3;
const BODY_FOLLOWS_BY = 0.1;
const TEXT_RISE = 10;

function CardText({
    card,
    delay,
    className,
}: {
    card: ControlCard;
    delay: number;
    className?: string;
}) {
    return (
        <div className={className}>
            <FadeIn delay={delay + TEXT_FOLLOWS_BY} y={TEXT_RISE}>
                <h3 className="text-[21px] leading-[1.2] font-medium tracking-[-0.025em] text-stone-950">
                    {card.title}
                </h3>
            </FadeIn>
            <FadeIn delay={delay + TEXT_FOLLOWS_BY + BODY_FOLLOWS_BY} y={TEXT_RISE}>
                <p className="mt-2 text-[14px] leading-snug text-stone-600">{card.body}</p>
            </FadeIn>
        </div>
    );
}

export default function ControlsSection() {
    return (
        <section
            aria-labelledby="controls-title"
            className="min-h-[calc(100svh+10px)] w-full bg-paper px-4 py-20 md:px-8 md:py-28"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    label="In your hands"
                    titleId="controls-title"
                    title="Darwin does the work. You set the rules."
                    description="How much it does alone, when it stops to ask, and how you check what it did are all yours to decide."
                />

                <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-3 md:gap-8">
                    {CARDS.map((card, index) => (
                        <FadeIn key={card.title} delay={index * CARD_GAP}>
                            <PerforatedCard className="flex flex-col">
                                <ControlFigure {...card.figure} />
                                <CardText
                                    card={card}
                                    delay={index * CARD_GAP}
                                    className="px-2 pt-6 pb-3"
                                />
                            </PerforatedCard>
                        </FadeIn>
                    ))}
                </div>
            </div>
        </section>
    );
}
