import {
    BILLING_OFFERS,
    CREDIT_TOPUP,
    PLAN_LIMITS,
    type PlanKey,
    type PlanLimits,
} from "./billing";
import { formatCredits, formatStorage } from "./billingFormat";
import { type Stack } from "./creditDrawings";

export type Plan = {
    key: PlanKey;
    name: string;
    priceUsd: number;
    credits: number;
    tagline: string;
    audience: string;
    baseline: string | null;
    bullets: string[];
    stacks: Stack[];
    seed: number;
    alt: string;
    featured: boolean;
};

const limits = (key: PlanKey): PlanLimits => PLAN_LIMITS[key];

function count(limit: number | null, noun: string) {
    return limit === null ? `Unlimited ${noun}` : `${formatCredits(limit)} ${noun}`;
}

function agentsAtOnce(limit: number) {
    return limit === 1 ? "One agent at a time per project" : `${limit} agents at once per project`;
}

function plan(key: PlanKey, copy: Omit<Plan, "key" | "name" | "priceUsd" | "credits">): Plan {
    const offer = BILLING_OFFERS[key];
    return { key, name: offer.name, priceUsd: offer.priceUsd, credits: offer.credits, ...copy };
}

export const PLANS: Plan[] = [
    plan("starter", {
        tagline: "For one builder and a board that never empties.",
        audience: "Solo builders",
        baseline: null,
        bullets: [
            count(limits("starter").members, "members"),
            count(limits("starter").projects, "projects"),
            agentsAtOnce(limits("starter").agentsAtOncePerProject),
            `Effort up to ${limits("starter").topEffort}`,
            "Bug proof and plan approval",
            count(limits("starter").darwinMessagesPerMonth, "Ask Darwin messages a month"),
            `${formatStorage(limits("starter").storageBytes ?? 0)} of file storage`,
        ],
        stacks: [{ x: 250, coins: 5 }],
        seed: 4901,
        alt: "A pencil drawing of a single short stack of coins on a bare floor.",
        featured: false,
    }),
    plan("team", {
        tagline: "For a team that wants the small stuff gone by Monday.",
        audience: "Growing teams",
        baseline: "Everything in Starter, plus",
        bullets: [
            `${limits("team").members} members, ${limits("team").projects} projects`,
            agentsAtOnce(limits("team").agentsAtOncePerProject),
            `${limits("team").topEffort} effort on every run`,
            "Product Diff on every pull request",
            "Figma designs Darwin can match",
            count(limits("team").darwinMessagesPerMonth, "Ask Darwin messages a month"),
            "Unlimited milestones and issue templates",
            `${formatStorage(limits("team").storageBytes ?? 0)} of file storage`,
        ],
        stacks: [
            { x: 170, coins: 5 },
            { x: 250, coins: 8 },
            { x: 330, coins: 6 },
        ],
        seed: 4902,
        alt: "A pencil drawing of three stacks of coins side by side, the middle one tallest.",
        featured: true,
    }),
    plan("scale", {
        tagline: "For an organization with many boards and one standard.",
        audience: "Orgs at scale",
        baseline: "Everything in Team, plus",
        bullets: [
            "Unlimited members, projects and teams",
            agentsAtOnce(limits("scale").agentsAtOncePerProject),
            count(limits("scale").darwinMessagesPerMonth, "Ask Darwin messages a month"),
            `${formatStorage(limits("scale").storageBytes ?? 0)} of file storage`,
            "Priority support",
        ],
        stacks: [
            { x: 110, coins: 6 },
            { x: 180, coins: 9 },
            { x: 250, coins: 12 },
            { x: 320, coins: 10 },
            { x: 390, coins: 7 },
        ],
        seed: 4903,
        alt: "A pencil drawing of five stacks of coins in a row, rising toward the tallest in the middle.",
        featured: false,
    }),
];

export const TOPUP_PER_USD = CREDIT_TOPUP.creditsPerUsd;
export const TOPUP_MIN_USD = CREDIT_TOPUP.minUsd;
export const TOPUP_MAX_USD = CREDIT_TOPUP.maxUsd;
