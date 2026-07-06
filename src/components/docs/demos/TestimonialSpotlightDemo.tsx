import { useRef, type MouseEvent } from "react";
import TestimonialCard from "../../TestimonialCard";
import { testimonials } from "../../../data/testimonials";
import DocsDemoFrame from "./DocsDemoFrame";

// Same distance-based falloff as Home.tsx's testimonials grid (see
// Animations), just scoped to two cards instead of the full row — enough to
// still show the exact detail the docs call out: proximity, not literal
// hover, is what drives the glow, so moving toward the gap between these two
// cards lights up both at once rather than only whichever one is directly
// under the cursor.
const SPOTLIGHT_MAX_DISTANCE = 180;

function TestimonialSpotlightDemo() {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>): void => {
    const { clientX, clientY } = event;
    for (const card of cardRefs.current) {
      if (!card) continue;
      const rect = card.getBoundingClientRect();
      const dx = Math.max(rect.left - clientX, 0, clientX - rect.right);
      const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
      const distance = Math.sqrt(dx * dx + dy * dy);
      const opacity = Math.max(0, 1 - distance / SPOTLIGHT_MAX_DISTANCE);
      card.style.setProperty("--x", `${clientX - rect.left}px`);
      card.style.setProperty("--y", `${clientY - rect.top}px`);
      card.style.setProperty("--opacity", opacity.toString());
    }
  };

  const handleMouseLeave = (): void => {
    for (const card of cardRefs.current) {
      card?.style.setProperty("--opacity", "0");
    }
  };

  return (
    <DocsDemoFrame caption="Move your cursor across and between the cards">
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {testimonials.slice(0, 2).map((testimonial, index) => (
          <TestimonialCard
            key={testimonial.id}
            ref={(card) => {
              cardRefs.current[index] = card;
            }}
            testimonial={testimonial}
            index={index}
          />
        ))}
      </div>
    </DocsDemoFrame>
  );
}

export default TestimonialSpotlightDemo;
