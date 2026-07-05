import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import type { Testimonial } from "../data/testimonials";
import StarRating from "./StarRating";

export interface TestimonialCardProps {
  testimonial: Testimonial;
  index: number;
}

// "Priya K." -> "PK", for the avatar initials.
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

// The ref is forwarded so the parent grid (Home.tsx) can measure this card's
// bounding rect and write --x/--y/--opacity onto it from a single mousemove
// handler on the whole grid, rather than this card tracking its own hover
// state — that's what lets a card glow from cursor proximity even when the
// cursor is over a neighboring card, not just literal hover on this one.
const TestimonialCard = forwardRef<HTMLDivElement, TestimonialCardProps>(
  function TestimonialCard({ testimonial, index }, ref) {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.3, delay: index * 0.1, ease: "easeOut" }}
        className="relative rounded-3xl p-px"
      >
        {/*
          The glow ring: a 1px gap left by the parent's `p-px` is the only
          part of this div's own background that's ever visible — its
          sibling below covers everything else, so the glow can never
          spill past this card's own box even though the grid conceptually
          tracks one continuous cursor "field" across every card. Both the
          gradient's position (--x/--y) and its opacity (--opacity) are
          externally-driven CSS custom properties, not this element's own
          :hover state — the grid's handler sets --opacity based on
          distance to this card, falling off to 0 past a fixed radius.
        */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-150"
          style={{
            opacity: "var(--opacity, 0)",
            background:
              "radial-gradient(350px circle at var(--x, 50%) var(--y, 50%), rgba(129, 140, 248, 0.8), transparent 70%)",
          }}
        />

        <div className="relative flex h-full flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/50 p-8 backdrop-blur-md">
          <Quote className="h-8 w-8 text-indigo-400/60" aria-hidden="true" />
          <p className="flex-1 text-base text-slate-400">{testimonial.quote}</p>
          <div className="flex items-center gap-3 pt-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-300">
              {getInitials(testimonial.name)}
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{testimonial.name}</p>
              <StarRating rating={testimonial.rating} />
            </div>
          </div>
        </div>
      </motion.div>
    );
  },
);

export default TestimonialCard;
