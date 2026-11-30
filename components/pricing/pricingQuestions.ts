import type { Question } from "@/components/redesign/FaqSection";

import { CREDITS_PER_USD, MIN_CREDITS_TO_START_RUN, SIGNUP_CREDITS, TRIAL_DAYS } from "./billing";
import { TOPUP_MIN_USD, TOPUP_PER_USD } from "./plans";

export const PRICING_QUESTIONS: Question[] = [
    {
        question: "What is a credit?",
        answer: `A credit is how Darwin meters model usage: ${CREDITS_PER_USD} credits to a dollar. Every run is charged for what it actually used, from reading the issue to opening the pull request, so a one-line fix costs a fraction of a feature that touches many files.`,
    },
    {
        question: "Is pricing per seat?",
        answer: "No. One price covers your whole organization. Each plan has a member limit, and Scale has none, but nobody is billed for showing up.",
    },
    {
        question: "Do unused credits roll over?",
        answer: "Plan credits reset on each billing date. Credits you top up never expire, and Darwin only spends them once the month's plan credits are gone.",
    },
    {
        question: "What happens when the meter hits zero?",
        answer: `New runs wait until credits come back, either from a top-up or your next billing date. A run needs at least ${MIN_CREDITS_TO_START_RUN} credits to start. Nothing on your board is lost, and Darwin picks the queue back up where it stopped.`,
    },
    {
        question: "Does a run that fails still cost credits?",
        answer: "A run is charged for the model usage it took, whether or not the fix landed. A run that never did any work costs nothing. The credits page in Settings lists every charge against the issue it was spent on.",
    },
    {
        question: "Can I change plans later?",
        answer: "Yes, from Settings. An upgrade takes effect right away and adds the difference in credits for the month. A downgrade waits until the current period ends, so nothing you paid for is cut short.",
    },
    {
        question: "How does the trial work?",
        answer: `Every new organization starts with ${SIGNUP_CREDITS} credits and ${TRIAL_DAYS} days, with no card on file and Starter limits. Pick a plan whenever you are ready, or top up from $${TOPUP_MIN_USD} for ${TOPUP_MIN_USD * TOPUP_PER_USD} credits and keep going.`,
    },
    {
        question: "Who can manage billing?",
        answer: "Organization owners choose the plan, top up and see invoices. Everyone else can see the plan and its usage, and the app points them to an owner when a limit is reached.",
    },
];
