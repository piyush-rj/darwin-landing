import { BILLING_OFFERS, PLAN_LIMITS, type PlanKey } from "./billing";
import { formatCredits, formatStorage, formatUsd, usdPerHundredCredits } from "./billingFormat";
import { TOPUP_MIN_USD, TOPUP_PER_USD } from "./plans";

export type CompareCell = boolean | { value: string; note?: string };

export type CompareRow = { label: string; cellFor: (plan: PlanKey) => CompareCell };

export type CompareGroup = { title: string; rows: CompareRow[] };

const EVERY_PLAN = () => true;

function countCell(limit: number | null, unit = ""): CompareCell {
    return limit === null ? { value: "Unlimited" } : { value: `${formatCredits(limit)}${unit}` };
}

export const COMPARE_GROUPS: CompareGroup[] = [
    {
        title: "Plan essentials",
        rows: [
            {
                label: "Price",
                cellFor: (plan) => ({
                    value: `${formatUsd(BILLING_OFFERS[plan].priceUsd)} / month`,
                    note: "per organization",
                }),
            },
            {
                label: "Credits",
                cellFor: (plan) => ({
                    value: `${formatCredits(BILLING_OFFERS[plan].credits)} / month`,
                    note: "reset each month",
                }),
            },
            {
                label: "Cost per 100 credits",
                cellFor: (plan) => ({
                    value: usdPerHundredCredits(
                        BILLING_OFFERS[plan].priceUsd,
                        BILLING_OFFERS[plan].credits,
                    ),
                }),
            },
            {
                label: "Extra credits",
                cellFor: () => ({
                    value: `${formatUsd(100 / TOPUP_PER_USD)} per 100`,
                    note: `from ${formatUsd(TOPUP_MIN_USD)}, never expire`,
                }),
            },
        ],
    },
    {
        title: "Workspace",
        rows: [
            { label: "Members", cellFor: (plan) => countCell(PLAN_LIMITS[plan].members) },
            { label: "Projects", cellFor: (plan) => countCell(PLAN_LIMITS[plan].projects) },
            { label: "Teams", cellFor: (plan) => countCell(PLAN_LIMITS[plan].teams) },
            {
                label: "File storage",
                cellFor: (plan) => ({ value: formatStorage(PLAN_LIMITS[plan].storageBytes ?? 0) }),
            },
        ],
    },
    {
        title: "Agent",
        rows: [
            { label: "Runs on your repository", cellFor: EVERY_PLAN },
            { label: "Tested pull requests", cellFor: EVERY_PLAN },
            {
                label: "Agents running at once",
                cellFor: (plan) => ({
                    value: String(PLAN_LIMITS[plan].agentsAtOncePerProject),
                    note: "per project",
                }),
            },
            { label: "Bug proof", cellFor: EVERY_PLAN },
            { label: "Plan approval before coding", cellFor: EVERY_PLAN },
            {
                label: "Highest effort",
                cellFor: (plan) => ({ value: PLAN_LIMITS[plan].topEffort }),
            },
            { label: "Product Diff", cellFor: (plan) => PLAN_LIMITS[plan].productDiff },
            {
                label: "Issue templates",
                cellFor: (plan) => countCell(PLAN_LIMITS[plan].issueTemplates),
            },
            {
                label: "Ask Darwin",
                cellFor: (plan) => countCell(PLAN_LIMITS[plan].darwinMessagesPerMonth, " / month"),
            },
        ],
    },
    {
        title: "Board",
        rows: [
            { label: "Kanban, labels, custom columns", cellFor: EVERY_PLAN },
            {
                label: "Milestones and Gantt",
                cellFor: (plan) => countCell(PLAN_LIMITS[plan].milestones),
            },
            { label: "Project and team chat", cellFor: EVERY_PLAN },
        ],
    },
    {
        title: "Integrations",
        rows: [
            { label: "GitHub and issue import", cellFor: EVERY_PLAN },
            { label: "Slack, Telegram, Discord", cellFor: EVERY_PLAN },
            { label: "MCP server and API keys", cellFor: EVERY_PLAN },
            { label: "Figma", cellFor: (plan) => PLAN_LIMITS[plan].figma },
        ],
    },
    {
        title: "Support",
        rows: [
            { label: "In-app support", cellFor: EVERY_PLAN },
            { label: "Priority support", cellFor: (plan) => PLAN_LIMITS[plan].prioritySupport },
        ],
    },
];
