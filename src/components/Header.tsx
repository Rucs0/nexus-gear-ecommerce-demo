import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { useCartState } from "../context/CartContext";
import { useCartPulseKey } from "../hooks/useCartPulseKey";
import GithubIcon from "./icons/GithubIcon";
import NexusGearLogo from "./icons/NexusGearLogo";

const GITHUB_REPO_URL = "https://github.com/Rucs0/nexus-gear-ecommerce-demo";

const navLinkClasses = ({ isActive }: { isActive: boolean }): string =>
  `rounded-sm text-sm font-medium transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
    isActive ? "text-white" : "text-slate-400"
  }`;

function Header() {
  // Reading from CartContext here — rather than passing cart count down as
  // a prop from some ancestor — is exactly the case Context exists for:
  // the Header has no other relationship to ProductDetail or Cart, but
  // both need to agree on the same cart state.
  const state = useCartState();

  // Bumps only on an *increase* in totalItems — the cart's own reducer has
  // no concept of "just pulsed", and it shouldn't; that's presentation, not
  // cart data. Shared with Home's floating cart button via useCartPulseKey
  // so removing an item or clearing the cart doesn't also trigger the
  // "item added" pulse in either place.
  const pulseKey = useCartPulseKey(state.totalItems);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-6">
          <NavLink
            to="/"
            className="flex items-center gap-2 rounded-sm text-lg font-bold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <NexusGearLogo className="h-6 w-6" />
            NEXUS<span className="text-indigo-400">GEAR</span>
          </NavLink>
          <NavLink to="/docs" className={navLinkClasses}>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Docs
            </span>
          </NavLink>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View source on GitHub"
            className="rounded-sm text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <GithubIcon className="h-5 w-5" />
          </a>
        </div>

        <nav className="flex items-center gap-6">
          <NavLink to="/" className={navLinkClasses} end>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClasses}>
            Shop
          </NavLink>
          <NavLink to="/cart" className={navLinkClasses}>
            <span className="inline-flex items-center gap-1.5">
              Cart
              {state.totalItems > 0 && (
                // Changing `key` forces React to unmount the old badge and
                // mount a fresh one, which replays the initial->animate
                // transition from scratch — a simple way to "retrigger" an
                // animation on a state change without AnimatePresence,
                // since there's no exit animation needed here (the badge
                // doesn't animate away, it just pops when the count grows).
                <motion.span
                  key={pulseKey}
                  initial={{ scale: 1 }}
                  animate={{ scale: [1, 1.35, 1] }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1 text-xs font-semibold text-white"
                >
                  {state.totalItems}
                </motion.span>
              )}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Header;
