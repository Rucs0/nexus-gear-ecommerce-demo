export interface Testimonial {
  id: string;
  name: string;
  rating: number;
  quote: string;
}

// Static placeholder content — this app has no backend, so there's no
// reviews API to source these from (same reasoning as the static product
// catalog in products.ts).
export const testimonials: Testimonial[] = [
  {
    id: "testimonial-priya",
    name: "Priya K.",
    rating: 5,
    quote:
      "The Sentinel keyboard has completely changed my WFH setup. Six months in and the battery still lasts weeks, not days.",
  },
  {
    id: "testimonial-marcus",
    name: "Marcus T.",
    rating: 5,
    quote:
      "Ordered on a Tuesday, had it by Thursday. The Aegis sleeve looks and feels twice its price — zero regrets.",
  },
  {
    id: "testimonial-sofia",
    name: "Sofia R.",
    rating: 4,
    quote:
      "Echo earbuds are my go-to for flights now. Noise cancellation is legit, and the case fits in the smallest pocket of my bag.",
  },
  {
    id: "testimonial-devon",
    name: "Devon L.",
    rating: 5,
    quote:
      "Customer support swapped my cable under the return window with zero hassle. That alone earned my repeat business.",
  },
  {
    id: "testimonial-anika",
    name: "Anika P.",
    rating: 4,
    quote:
      "The Resonate headphones sound incredible for the price. Only wish they came in more colors, but the audio quality wins.",
  },
];
