import { useState } from "react";
import { TibebStrip } from "../TibebStrip";
import { DeliverySection } from "./delivery/DeliverySection";
import { GraffitiBackground } from "./graffiti/GraffitiBackground";
import { HeroSection } from "./hero/HeroSection";
import { StorySection } from "./story/StorySection";
import { WornSection } from "./worn/WornSection";
import { WordSection } from "./word/WordSection";

export function LandingPage() {
  // The pause button in the hero also stops the changing phrases.
  const [isMoving, setIsMoving] = useState(true);

  return (
    <main className="@container relative overflow-hidden">
      <GraffitiBackground />
      <HeroSection
        isMoving={isMoving}
        onToggleMoving={() => setIsMoving(!isMoving)}
      />
      <WordSection isMoving={isMoving} />
      <TibebStrip height="h-11 md:h-15" />
      <DeliverySection />
      <StorySection />
      <WornSection />
    </main>
  );
}
