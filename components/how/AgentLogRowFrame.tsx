import { type ComponentType, createElement, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const NESTED_TEXT_START_PX = 32;
const NESTED_STEP_PX = 16;

export default function AgentLogRowFrame({
    depth,
    icon,
    iconClassName = "text-overlay/35 in-[.light]:text-overlay/55",
    interactive = false,
    children,
}: {
    depth: number;
    icon?: ComponentType<{ className?: string }>;
    iconClassName?: string;
    interactive?: boolean;
    children: ReactNode;
}) {
    const isNested = depth > 0;

    return (
        <div
            className={cn(
                "group/row relative -mx-1.5 flex items-start gap-x-2.5 rounded-md px-1.5 py-[3px] transition-colors duration-150",
                interactive &&
                    "hover:bg-overlay/[0.035] has-[button:focus-visible]:bg-overlay/[0.035]",
            )}
            style={{
                paddingLeft: isNested
                    ? NESTED_TEXT_START_PX + (depth - 1) * NESTED_STEP_PX + 6
                    : undefined,
            }}
        >
            {isNested ? (
                <span aria-hidden className="absolute inset-y-0 left-[17px] w-px bg-overlay/8" />
            ) : (
                <span aria-hidden className="flex size-[22px] shrink-0 items-center justify-center">
                    {icon && createElement(icon, { className: cn("size-3.5", iconClassName) })}
                </span>
            )}
            <div className="min-w-0 flex-1">{children}</div>
        </div>
    );
}
