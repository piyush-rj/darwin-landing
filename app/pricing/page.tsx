import type { Metadata } from "next";

import CompareSection from "@/components/pricing/CompareSection";
import CreditsSection from "@/components/pricing/CreditsSection";
import PlansSection from "@/components/pricing/PlansSection";
import PricingCta from "@/components/pricing/PricingCta";
import PricingHero from "@/components/pricing/PricingHero";
import { PRICING_QUESTIONS } from "@/components/pricing/pricingQuestions";
import FaqSection from "@/components/redesign/FaqSection";
import FloatingNavbar from "@/components/redesign/FloatingNavbar";
import Footer from "@/components/redesign/Footer";
import PerforatedEdge from "@/components/redesign/PerforatedEdge";
import LenisProvider from "@/providers/LenisProvider";
import MotionProvider from "@/providers/MotionProvider";

export const metadata: Metadata = {
    title: "Pricing",
    description:
        "One flat price for your whole organization and a monthly meter of credits Darwin spends on the issues it fixes. Start with 150 credits free.",
    alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
    return (
        <MotionProvider>
            <LenisProvider>
                <div className="theme-light landing-redesign w-full font-body text-stone-950">
                    <FloatingNavbar />
                    <main className="relative z-10 min-h-screen overflow-x-clip perforated-page-ground">
                        <PricingHero />
                        <PlansSection />
                        <PerforatedEdge sides={["top", "bottom"]}>
                            <CreditsSection />
                        </PerforatedEdge>
                        <CompareSection />
                        <PricingCta />
                        <PerforatedEdge sides={["top", "bottom"]} overFooter>
                            <FaqSection questions={PRICING_QUESTIONS} standalone />
                        </PerforatedEdge>
                        <div
                            id="footer-reveal"
                            aria-hidden
                            className="pointer-events-none absolute bottom-0 h-px w-px"
                        />
                    </main>
                    <Footer />
                </div>
            </LenisProvider>
        </MotionProvider>
    );
}
