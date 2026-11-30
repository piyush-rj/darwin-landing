import FadeIn from "@/components/new-landing/FadeIn";

import PlanCard from "./PlanCard";
import { PLANS } from "./plans";

const CARD_GAP = 0.1;

export default function PlansSection() {
    return (
        <section
            id="plans"
            aria-label="Plans"
            className="w-full bg-paper px-4 pb-20 md:px-8 md:pb-28"
        >
            <div className="mx-auto grid max-w-page gap-6 md:grid-cols-3 md:gap-8">
                {PLANS.map((plan, index) => (
                    <FadeIn key={plan.key} delay={index * CARD_GAP}>
                        <PlanCard plan={plan} />
                    </FadeIn>
                ))}
            </div>
        </section>
    );
}
