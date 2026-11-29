import {
    DoneStatusIcon,
    type IconType,
    InProgressStatusIcon,
    PrRaisedStatusIcon,
    TodoStatusIcon,
} from "@/components/icons";

export const TaskStatus = { Todo: "Todo", InProgress: "InProgress" } as const;
export const AgentStatus = { PrRaised: "PrRaised", Merged: "Merged" } as const;

export type JourneyStatus =
    (typeof TaskStatus)[keyof typeof TaskStatus] | (typeof AgentStatus)[keyof typeof AgentStatus];

export type StatusGlyph = { icon: IconType; titleBox: string };
export type StatusColumn = StatusGlyph & { status: JourneyStatus; title: string };

const LOOK: Record<JourneyStatus, Omit<StatusColumn, "status">> = {
    Todo: { title: "To Do", icon: TodoStatusIcon, titleBox: "text-[#8a8f98]" },
    InProgress: { title: "In Progress", icon: InProgressStatusIcon, titleBox: "text-yellow-400" },
    PrRaised: { title: "PR Raised", icon: PrRaisedStatusIcon, titleBox: "text-[#5F6AD3]" },
    Merged: { title: "Merged", icon: DoneStatusIcon, titleBox: "text-[#5F6AD3]" },
};

export function statusColumn(status: JourneyStatus): StatusColumn {
    return { status, ...LOOK[status] };
}

export function statusGlyph(status: JourneyStatus): StatusGlyph {
    const { icon, titleBox } = LOOK[status];
    return { icon, titleBox };
}
