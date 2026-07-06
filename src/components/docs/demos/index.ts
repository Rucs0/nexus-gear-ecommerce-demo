import type { ComponentType } from "react";
import TestimonialSpotlightDemo from "./TestimonialSpotlightDemo";
import CartPulseDemo from "./CartPulseDemo";
import ColorPaletteDemo from "./ColorPaletteDemo";
import ButtonVariantsDemo from "./ButtonVariantsDemo";
import QuantityStepperDemo from "./QuantityStepperDemo";
import StarRatingDemo from "./StarRatingDemo";

// Keyed by the identifier used in a doc page's `<!-- demo:key -->` marker
// (see MarkdownRenderer). Adding a new live demo means writing the component
// here and registering it under a new key — no changes needed to
// MarkdownRenderer itself.
export const DOCS_DEMOS: Record<string, ComponentType> = {
  "testimonial-spotlight": TestimonialSpotlightDemo,
  "cart-badge-pulse": CartPulseDemo,
  "color-palette": ColorPaletteDemo,
  "button-variants": ButtonVariantsDemo,
  "quantity-stepper": QuantityStepperDemo,
  "star-rating": StarRatingDemo,
};
