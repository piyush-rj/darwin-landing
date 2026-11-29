import type { IconType } from "@/components/icons";
import { cn } from "@/lib/utils";

const GLYPH = { ring: "size-3.75", outline: "size-3.5" };

export default function IconWrapper({
    icon: Icon,
    variant,
}: {
    icon: IconType;
    variant: keyof typeof GLYPH;
}) {
    return (
        <span className="inline-flex size-6.75 items-center justify-center rounded-full text-neutral-400 ring-[0.5px] ring-overlay/10">
            <Icon className={cn(GLYPH[variant])} aria-hidden />
        </span>
    );
}
