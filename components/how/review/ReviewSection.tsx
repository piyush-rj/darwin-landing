"use client";

import { useInView } from "motion/react";
import dynamic from "next/dynamic";
import { useRef } from "react";

import FadeIn from "@/components/new-landing/FadeIn";
import SectionHeader from "@/components/redesign/SectionHeader";

import { NEAR_SCREEN_MARGIN } from "../nearScreen";

const ReviewMock = dynamic(() => import("./ReviewMock"), { ssr: false });

export default function ReviewSection() {
    const windowFrame = useRef<HTMLDivElement>(null);
    const nearScreen = useInView(windowFrame, { once: true, margin: NEAR_SCREEN_MARGIN });

    return (
        <section
            aria-labelledby="review-title"
            className="w-full bg-cocoa px-4 pt-20 pb-8 md:px-8 md:py-28"
        >
            <div className="mx-auto max-w-page">
                <SectionHeader
                    tone="dark"
                    label="The review"
                    titleId="review-title"
                    title="Review it like a teammate's pull request."
                    description="Read the changes line by line, see what changed on screen, leave a comment, and merge. All of it in one place."
                />
                <FadeIn className="mt-14 md:mt-20">
                    <div
                        ref={windowFrame}
                        role="img"
                        aria-label="Darwin's review screen. A list of fourteen changed files on the left, and the code changes for the cart total file on the right, with removed lines in red and added lines in green."
                        className="h-[640px] md:h-[780px]"
                    >
                        {nearScreen && <ReviewMock />}
                    </div>
                </FadeIn>
            </div>
        </section>
    );
}
