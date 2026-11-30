import type { Metadata } from "next";

import FloatingNavbar from "@/components/redesign/FloatingNavbar";
import Footer from "@/components/redesign/Footer";
import PerforatedEdge from "@/components/redesign/PerforatedEdge";
import RulesSection from "@/components/why/RulesSection";
import SelectionSection from "@/components/why/SelectionSection";
import ThePileSection from "@/components/why/ThePileSection";
import TrustSection from "@/components/why/TrustSection";
import WhyHero from "@/components/why/WhyHero";
import WorkflowSection from "@/components/why/WorkflowSection";
import LenisProvider from "@/providers/LenisProvider";

export const metadata: Metadata = {
    title: "Why Darwin · Darwin",
    description: "Issues go in, pull requests come out. Why we built a board that empties itself.",
};

export default function WhyPage() {
    return (
        <LenisProvider>
            <div className="landing-redesign w-full font-body text-stone-950">
                <FloatingNavbar />
                <main className="relative z-10 min-h-screen overflow-x-clip perforated-page-ground">
                    <WhyHero />
                    <ThePileSection />
                    <PerforatedEdge sides={["top", "bottom"]}>
                        <TrustSection />
                    </PerforatedEdge>
                    <SelectionSection />
                    <RulesSection />
                    <PerforatedEdge sides={["top", "bottom"]} overFooter>
                        <WorkflowSection />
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
