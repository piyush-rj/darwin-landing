import FadeIn from "@/components/new-landing/FadeIn";
import WaitlistPill from "@/components/redesign/WaitlistPill";

import { SIGNUP_CREDITS, TRIAL_DAYS } from "./billing";

export default function PricingCta() {
    return (
        <section
            aria-labelledby="pricing-cta-title"
            className="w-full bg-paper px-4 py-24 md:px-8 md:py-32"
        >
            <div className="mx-auto flex max-w-page flex-col items-center text-center">
                <FadeIn>
                    <p className="text-[13px] text-stone-500">Get started</p>
                    <h2
                        id="pricing-cta-title"
                        className="mt-6 text-[36px] leading-[1.02] font-normal tracking-[-0.05em] text-balance text-stone-950 md:text-[56px]"
                    >
                        Start with {SIGNUP_CREDITS} credits on us.
                    </h2>
                    <p className="mx-auto mt-5 max-w-[44ch] text-[16px] leading-[1.6] text-stone-500 md:text-[17px]">
                        {TRIAL_DAYS} days, no card. Hand Darwin a few real issues and pick a plan
                        when the pile gets bigger.
                    </p>
                </FadeIn>
                <FadeIn delay={0.12} className="mt-9">
                    <WaitlistPill />
                </FadeIn>
            </div>
        </section>
    );
}
