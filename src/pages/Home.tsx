import { useRef, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform, type Variants } from "framer-motion";
import { ArrowRight, Package, RotateCcw, Star, Truck } from "lucide-react";
import { CATEGORIES, products } from "../data/products";
import { testimonials } from "../data/testimonials";
import ProductCard from "../components/ProductCard";
import TestimonialCard from "../components/TestimonialCard";
import FloatingCartButton from "../components/FloatingCartButton";
import NewsletterForm from "../components/NewsletterForm";
import { Button } from "../components/ui/button";

// Derived, not stored: "featured" is just the top-rated products at render
// time, so there's no separate list to keep in sync with the catalog.
const featuredProducts = [...products].sort((a, b) => b.rating - a.rating).slice(0, 6);
const heroProduct = featuredProducts[0];

const trustSignals = [
  { icon: Truck, text: "Free shipping over $50" },
  { icon: RotateCcw, text: "30-day returns" },
  { icon: Package, text: "10,000+ orders shipped" },
  { icon: Star, text: "4.8/5 average rating" },
];

// One representative tile image per category — the catalog's own
// highest-rated product in that category, rather than a separate set of
// picsum seeds to keep in sync by hand.
const categoryTiles = CATEGORIES.map((category) => {
  const representative = [...products]
    .filter((product) => product.category === category)
    .sort((a, b) => b.rating - a.rating)[0];
  return { category, image: representative.images[0] };
});

// motion(Link) the same way ProductCard.tsx does — Link keeps routing to
// a real <a>, motion just layers whileHover/whileInView on top of it.
const MotionCategoryLink = motion(Link);

// A parent/child variants pair for the hero. The parent just orchestrates
// timing (staggerChildren) — each child transitions from "hidden" to
// "visible" independently, but staggered 0.15s apart because the parent
// says so. Children don't need their own `initial`/`animate` props; they
// inherit "hidden"/"visible" from the parent's `animate="visible"` below.
const heroContainerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

function Home() {
  // Parallax float: mouseX/mouseY track the pointer's position within the
  // hero as a -0.5..0.5 fraction of its width/height. useTransform maps
  // that straight to a small, fixed [-14, 14]px range — so however far the
  // cursor roams, the card's translation can't exceed that cap. That's the
  // difference from a plain `animate` prop: `animate` targets a fixed value
  // regardless of input, whereas useMotionValue/useTransform continuously
  // re-derives the output from a live input (the pointer), which is what a
  // "follows the mouse, but only a little" effect actually requires.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const floatX = useTransform(mouseX, [-0.5, 0.5], [-14, 14]);
  const floatY = useTransform(mouseY, [-0.5, 0.5], [-14, 14]);
  // Spring-interpolate the transformed values so the card always eases
  // toward its target — including the reset to 0 on mouse-leave, which
  // would otherwise snap instantly since MotionValue.set() is a non-animated
  // assignment. This keeps a single code path for "tracking" and "resetting"
  // instead of special-casing the leave event.
  const springX = useSpring(floatX, { stiffness: 150, damping: 20, mass: 0.5 });
  const springY = useSpring(floatY, { stiffness: 150, damping: 20, mass: 0.5 });

  const handleHeroMouseMove = (event: MouseEvent<HTMLElement>): void => {
    const bounds = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    mouseY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  };

  const handleHeroMouseLeave = (): void => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Spotlight glow for the testimonials grid: one mousemove handler on the
  // whole grid (not per-card) measures every card's bounding rect and
  // writes --x/--y/--opacity straight onto its DOM node, bypassing React
  // state the same way TestimonialCard's own glow used to. The difference
  // from that per-card version is --opacity is now a continuous function of
  // distance-to-card rather than a boolean :hover — that's what makes a
  // card glow from cursor proximity even while the cursor sits over a
  // neighboring card, producing one shared "spotlight" across the grid.
  const testimonialCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const SPOTLIGHT_MAX_DISTANCE = 180;

  const handleTestimonialMouseMove = (event: MouseEvent<HTMLDivElement>): void => {
    const { clientX, clientY } = event;
    for (const card of testimonialCardRefs.current) {
      if (!card) continue;
      const rect = card.getBoundingClientRect();
      // Distance from the cursor to the nearest point of the card's rect —
      // 0 whenever the cursor is inside it, otherwise the distance to the
      // closest edge/corner.
      const dx = Math.max(rect.left - clientX, 0, clientX - rect.right);
      const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
      const distance = Math.sqrt(dx * dx + dy * dy);
      const opacity = Math.max(0, 1 - distance / SPOTLIGHT_MAX_DISTANCE);
      card.style.setProperty("--x", `${clientX - rect.left}px`);
      card.style.setProperty("--y", `${clientY - rect.top}px`);
      card.style.setProperty("--opacity", opacity.toString());
    }
  };

  const handleTestimonialMouseLeave = (): void => {
    for (const card of testimonialCardRefs.current) {
      card?.style.setProperty("--opacity", "0");
    }
  };

  return (
    <div>
      {/*
        `animate="visible"` runs unconditionally on mount (and re-runs if
        the target values ever changed) — unlike whileHover/whileInView,
        it isn't gated behind a gesture or the viewport. That's the right
        choice for a hero: it's the first thing visible on page load, so
        there's no "scroll into view" moment to wait for.
      */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950"
      >
        {/* Decorative glow via Tailwind v4's native bg-radial/from/via/to gradient utilities */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-radial-[at_50%_0%] from-indigo-500/25 via-violet-600/10 to-transparent"
        />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={heroContainerVariants}
          className="relative mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-2 lg:items-center lg:py-32"
        >
          <div className="text-center lg:text-left">
            <motion.p
              variants={heroItemVariants}
              className="text-sm font-semibold uppercase tracking-widest text-indigo-400"
            >
              Nexus Gear
            </motion.p>
            <motion.h1
              variants={heroItemVariants}
              className="mt-4 text-5xl font-bold tracking-tight text-white sm:text-6xl"
            >
              Everyday carry, <span className="text-indigo-400">engineered</span> to outlast the
              hype.
            </motion.h1>
            <motion.p
              variants={heroItemVariants}
              className="mx-auto mt-6 max-w-xl text-lg text-slate-400 lg:mx-0"
            >
              Free 2-day shipping, 30-day returns, and gear built to survive years of daily use —
              not just a product photo.
            </motion.p>
            {/*
              asChild hands rendering to the Link instead of a <button> — Radix's
              Slot mechanism merges Button's classes/props onto whatever single
              child element you give it, so this is a real <a> (good for
              routing/SEO/right-click) styled exactly like a Button.
            */}
            <motion.div
              variants={heroItemVariants}
              className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start"
            >
              <Button asChild size="lg" className="rounded-full px-8 py-5 text-base">
                <Link to="/shop">Shop Now</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full px-8 py-5 text-base"
              >
                <a href="#categories">View Categories</a>
              </Button>
            </motion.div>
          </div>

          {/*
            Hidden below lg: mouse-parallax is meaningless on touch, and the
            card would just be dead weight on a phone-width layout.
          */}
          <motion.div
            variants={heroItemVariants}
            className="relative mx-auto hidden aspect-square w-full max-w-sm lg:block"
          >
            <motion.div
              style={{ x: springX, y: springY }}
              className="absolute inset-0 overflow-hidden rounded-3xl border border-slate-700/50 bg-slate-800/50 shadow-2xl shadow-indigo-500/10 backdrop-blur"
            >
              <img
                src={heroProduct.images[0]}
                alt={heroProduct.name}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/*
        Trust signals fade in per-item on scroll, same pattern as the
        featured-products grid below: whileInView (scroll-driven) with
        viewport={{ once: true }} so it doesn't replay on scroll up/down,
        and a manual index*0.1 delay for the stagger since each item
        animates independently rather than through a shared parent.
      */}
      <section className="border-b border-slate-800 bg-slate-900/40">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-5 px-6 py-8 sm:flex sm:items-center sm:justify-between sm:gap-4">
          {trustSignals.map(({ icon: Icon, text }, index) => (
            <motion.div
              key={text}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.3,
                delay: index * 0.1,
                ease: "easeOut",
              }}
              className="flex items-center gap-2.5 text-sm text-slate-400"
            >
              <Icon className="h-4 w-4 shrink-0 text-indigo-400" aria-hidden="true" />
              <span>{text}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/*
        The heading fades in with its own whileInView (not staggered with
        the tiles below) since it isn't part of the same visual group the
        tiles' index-based stagger creates.
      */}
      <section id="categories" className="mx-auto max-w-6xl px-6 py-16">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="text-2xl font-bold text-white"
        >
          Shop by category
        </motion.h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
          {categoryTiles.map(({ category, image }, index) => (
            <MotionCategoryLink
              key={category}
              to={`/shop?category=${category}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.3, delay: index * 0.1, ease: "easeOut" }}
              whileHover={{ scale: 1.03 }}
              className="group relative block aspect-4/5 overflow-hidden rounded-2xl border border-slate-800 transition-shadow duration-200 hover:shadow-lg hover:shadow-indigo-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              <img
                src={image}
                alt=""
                className="h-full w-full object-cover brightness-75 transition-[filter,transform] duration-200 group-hover:scale-105 group-hover:brightness-50"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold text-white capitalize transition-transform duration-200 group-hover:-translate-y-1">
                {category}
              </span>
            </MotionCategoryLink>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-bold text-white">Featured products</h2>
        <p className="mt-2 text-sm text-slate-400">
          Not sure where to start? Here&apos;s what&apos;s rated highest across the store.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product, index) => (
            // whileInView animates once the element crosses into the
            // viewport — driven by scroll position, not mount time or a
            // gesture. `viewport={{ once: true }}` stops it from replaying
            // every time you scroll the card in and out of view. The
            // per-card delay (index * 0.1) is what creates the stagger,
            // since each card is animated independently here rather than
            // through a shared parent's staggerChildren like the hero.
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.3,
                delay: index * 0.1,
                ease: "easeOut",
              }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </section>

      {/*
        A soft gradient panel (not the loud multi-blob treatment testimonials
        use below) — distinct enough from the plain slate-950 sections around
        it to draw the eye toward the conversion action. Placed before
        testimonials rather than after: a visitor who's just seen concrete
        products/prices has higher intent here than at the hero, but hasn't
        reached the "convince me" section yet — testimonials should be the
        last full-page beat before the visitor converts or leaves, not
        followed by an unrelated email ask. Single whileInView entrance on
        the whole panel, since there's only one "card" here rather than a
        grid needing a per-item stagger.
      */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <NewsletterForm />
      </section>

      {/*
        Full-bleed section with fffuel-style blurred color blobs (soft,
        oversized, saturated circles at low opacity, heavily blurred) behind
        a glassmorphic card grid — the same "decorative multi-hue glow"
        idea as the hero's radial background, just louder and with a third
        hue, since this section specifically asked to pop rather than stay
        as understated as the rest of the page. Interactive/text accent
        colors (avatar badge, stars) stay indigo — only the decoration
        gets to be multi-colored. Still the same whileInView + per-card
        index*0.1 delay stagger as every other scroll-triggered grid here.
        Placed as the last full-bleed section before the footer so the
        page's closing argument is trust/social proof, not a form. Only a
        top border, not `border-y` — its bg-slate-950 already matches the
        footer directly below it, so a bottom border here would double up
        against the footer's own border-t into a visibly thicker seam.
      */}
      <section className="relative overflow-hidden border-t border-slate-800 bg-slate-950 py-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl" />
          <div className="absolute top-1/4 -right-20 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-bold text-white">What customers are saying</h2>
          {/*
            The mousemove/leave handlers live on the grid, not on each card —
            see handleTestimonialMouseMove above for why: a single pass over
            every card's rect per event is what lets the glow react to
            proximity across the whole grid instead of only the one card
            directly under the cursor.
          */}
          <div
            onMouseMove={handleTestimonialMouseMove}
            onMouseLeave={handleTestimonialMouseLeave}
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {testimonials.map((testimonial, index) => (
              <TestimonialCard
                key={testimonial.id}
                ref={(card) => {
                  testimonialCardRefs.current[index] = card;
                }}
                testimonial={testimonial}
                index={index}
              />
            ))}
          </div>

          {/*
            A visitor persuaded by the social proof above needs somewhere to
            go — without this, the page's closing argument dead-ends into a
            plain copyright footer, and the only way back to products is
            scrolling all the way back to the hero (the floating cart button
            routes to an empty /cart for a first-time visitor, not to
            discovery). whileInView here rather than a shared parent with
            the grid above, since it should settle in after the cards.
          */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.3, delay: 0.2, ease: "easeOut" }}
            className="mt-10 text-center"
          >
            <motion.div
              className="inline-block"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              <Button
                asChild
                size="lg"
                className="rounded-full bg-[linear-gradient(110deg,var(--color-indigo-500)_0%,var(--color-violet-500)_50%,var(--color-indigo-500)_100%)] bg-[length:200%_100%] bg-[position:0%_0%] px-8 py-5 text-base text-white shadow-lg shadow-indigo-500/40 transition-[background-position,box-shadow] duration-700 ease-out hover:bg-[position:100%_0%] hover:shadow-xl hover:shadow-indigo-400/60"
              >
                <Link to="/shop" className="inline-flex items-center">
                  Shop the Full Collection
                  <ArrowRight
                    className="ml-2 h-4 w-4 transition-transform duration-300 group-hover/button:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <FloatingCartButton />
    </div>
  );
}

export default Home;
