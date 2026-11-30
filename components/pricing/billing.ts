export type PlanKey = "starter" | "team" | "scale";

export const CREDITS_PER_USD = 30;
export const MIN_CREDITS_TO_START_RUN = 30;
export const SIGNUP_CREDITS = 150;
export const TRIAL_DAYS = 7;

export const CREDIT_TOPUP = { minUsd: 5, maxUsd: 1000, creditsPerUsd: 10 } as const;

export const BILLING_OFFERS: Record<PlanKey, { name: string; priceUsd: number; credits: number }> =
    {
        starter: { name: "Starter", priceUsd: 49, credits: 500 },
        team: { name: "Team", priceUsd: 199, credits: 2200 },
        scale: { name: "Scale", priceUsd: 599, credits: 7000 },
    };

export type PlanLimits = {
    members: number | null;
    projects: number | null;
    teams: number | null;
    milestones: number | null;
    issueTemplates: number | null;
    storageBytes: number;
    darwinMessagesPerMonth: number | null;
    agentsAtOncePerProject: number;
    topEffort: "High" | "Max";
    productDiff: boolean;
    figma: boolean;
    prioritySupport: boolean;
};

const GB = 1024 * 1024 * 1024;

export const PLAN_LIMITS: Record<PlanKey, PlanLimits> = {
    starter: {
        members: 3,
        projects: 2,
        teams: 2,
        milestones: 5,
        issueTemplates: 5,
        storageBytes: 5 * GB,
        darwinMessagesPerMonth: 200,
        agentsAtOncePerProject: 1,
        topEffort: "High",
        productDiff: false,
        figma: false,
        prioritySupport: false,
    },
    team: {
        members: 15,
        projects: 10,
        teams: 10,
        milestones: null,
        issueTemplates: null,
        storageBytes: 50 * GB,
        darwinMessagesPerMonth: 1500,
        agentsAtOncePerProject: 3,
        topEffort: "Max",
        productDiff: true,
        figma: true,
        prioritySupport: false,
    },
    scale: {
        members: null,
        projects: null,
        teams: null,
        milestones: null,
        issueTemplates: null,
        storageBytes: 250 * GB,
        darwinMessagesPerMonth: 6000,
        agentsAtOncePerProject: 6,
        topEffort: "Max",
        productDiff: true,
        figma: true,
        prioritySupport: true,
    },
};
