import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const BASE =
    "inline-flex h-6.5 shrink-0 items-center justify-center gap-1 rounded-[4px] px-2 text-[12px] font-medium whitespace-nowrap select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3";

const VARIANT = {
    default: "bg-primary text-primary-foreground",
    glossy: "rounded-full! bg-primary bg-linear-to-b from-white/14 to-white/0 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-1px_0_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.16)] [text-shadow:0_0.5px_0_rgb(0_0_0/0.18)] [&_svg]:text-white",
    unstyled: "cursor-pointer",
};

export function Button({
    variant = "default",
    className,
    ...props
}: ComponentProps<"button"> & { variant?: keyof typeof VARIANT }) {
    return (
        <button
            type="button"
            className={cn(variant !== "unstyled" && BASE, VARIANT[variant], className)}
            {...props}
        />
    );
}
