"use client";

import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";

import { ChevronDownIcon } from "@/components/icons";
import FadeIn from "@/components/new-landing/FadeIn";

export type Question = {
    question: string;
    answer: string;
};

const QUESTIONS: Question[] = [
    {
        question: "What kind of issues does Darwin take?",
        answer: "Small, well-scoped work: a bug with steps to reproduce, a UI fix, a contained feature. If an issue is vague or sprawling, Darwin leaves it on the board and asks what you meant instead of guessing.",
    },
    {
        question: "Does it ever push to main?",
        answer: "Never. Every fix comes back as a pull request with its checks attached. Someone on your team reviews it and merges it, or sends it back.",
    },
    {
        question: "Where does the code actually run?",
        answer: "In a sandboxed runner spun up for that one fix: a clean clone of your repository, your dependencies, your test suite. Nothing runs on your machines and nothing persists after the run.",
    },
    {
        question: "What happens when the tests fail?",
        answer: "Darwin keeps working the fix inside the runner. It only opens a pull request once your suite is green. If it cannot get there, it says so on the issue and shows you what it tried.",
    },
    {
        question: "What if the issue is unclear?",
        answer: "It stops and asks. The question lands on the issue and in Slack, with options to pick from or room to answer in your own words. Work resumes the moment you reply.",
    },
    {
        question: "Can I see what it did?",
        answer: "Every file read, every edit and every command lands in the agent logs on the issue, in the order they happened. The pull request links back to them.",
    },
    {
        question: "What does it need access to?",
        answer: "GitHub access per repository, which you grant and can take back at any time. Slack is optional for questions, Figma is optional for matching designs.",
    },
    {
        question: "How do I get in?",
        answer: "Join the waitlist with your email. We bring teams on in order and walk the first issues through with you.",
    },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const OPEN_BY_DEFAULT = 0;

function QuestionRow({
    entry,
    index,
    open,
    onToggle,
}: {
    entry: Question;
    index: number;
    open: boolean;
    onToggle: () => void;
}) {
    const reduceMotion = useReducedMotion();
    const panelId = `faq-answer-${index}`;
    return (
        <li className="bg-cocoa-card ring-1 ring-parchment/8">
            <h3>
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={onToggle}
                    className="group flex w-full cursor-pointer items-center justify-between gap-5 px-5 py-[18px] text-left outline-none focus-visible:ring-1 focus-visible:ring-parchment/40 md:px-6"
                >
                    <span className="text-[15px] leading-[1.35] font-semibold tracking-[-0.01em] text-parchment md:text-[16px]">
                        {entry.question}
                    </span>
                    <ChevronDownIcon
                        aria-hidden
                        className={`size-4 shrink-0 text-parchment/70 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-parchment ${open ? "rotate-180" : ""}`}
                    />
                </button>
            </h3>
            <AnimatePresence initial={false}>
                {open && (
                    <m.div
                        key="answer"
                        id={panelId}
                        role="region"
                        aria-label={entry.question}
                        className="overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={
                            reduceMotion
                                ? { duration: 0 }
                                : {
                                      height: { duration: 0.45, ease: EASE_OUT },
                                      opacity: { duration: 0.3, ease: EASE_OUT },
                                  }
                        }
                    >
                        <p className="max-w-[64ch] px-5 pb-5 text-[14px] leading-[1.6] text-parchment/65 md:px-6 md:text-[15px]">
                            {entry.answer}
                        </p>
                    </m.div>
                )}
            </AnimatePresence>
        </li>
    );
}

export default function FaqSection({
    questions = QUESTIONS,
    standalone = false,
}: {
    questions?: Question[];
    standalone?: boolean;
}) {
    const [open, setOpen] = useState<number | null>(OPEN_BY_DEFAULT);

    return (
        <section
            id="faq"
            aria-labelledby="faq-title"
            className={`w-full bg-cocoa px-4 pb-24 text-parchment md:px-8 md:pb-32 ${standalone ? "pt-24 md:pt-32" : "pt-4 md:pt-6"}`}
        >
            <div className="mx-auto max-w-[720px]">
                <FadeIn>
                    <h2
                        id="faq-title"
                        className="text-center text-[28px] leading-none font-semibold tracking-[-0.03em] text-parchment md:text-[32px]"
                    >
                        FAQs
                    </h2>
                </FadeIn>

                <FadeIn delay={0.1} className="mt-8 md:mt-10">
                    <ol className="flex flex-col gap-2.5">
                        {questions.map((entry, index) => (
                            <QuestionRow
                                key={entry.question}
                                entry={entry}
                                index={index}
                                open={open === index}
                                onToggle={() => setOpen(open === index ? null : index)}
                            />
                        ))}
                    </ol>
                </FadeIn>
            </div>
        </section>
    );
}
