import type { Metadata } from "next";

import BridgeSection from "@/components/how/bridge/BridgeSection";
import ControlsSection from "@/components/how/ControlsSection";
import HowHero from "@/components/how/HowHero";
import IssueJourneySection from "@/components/how/issue-journey/IssueJourneySection";
import ReviewSection from "@/components/how/review/ReviewSection";
import FaqSection from "@/components/redesign/FaqSection";
import FloatingNavbar from "@/components/redesign/FloatingNavbar";
import Footer from "@/components/redesign/Footer";
import PerforatedEdge from "@/components/redesign/PerforatedEdge";
import LenisProvider from "@/providers/LenisProvider";

export const metadata: Metadata = {
    title: "How it works · Darwin",
    description:
        "Nothing stays on the shelf. How Darwin takes a filed issue to a tested pull request.",
};

export default function HowPage() {
    return (
        <LenisProvider>
            <div className="landing-redesign w-full font-body text-stone-950">
                <FloatingNavbar />
                <main className="relative z-10 min-h-screen overflow-x-clip perforated-page-ground">
                    <HowHero />
                    <IssueJourneySection />
                    <BridgeSection />
                    <ControlsSection />
                    <PerforatedEdge sides={["top", "bottom"]} overFooter>
                        <ReviewSection />
                        <FaqSection />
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
    );
}
