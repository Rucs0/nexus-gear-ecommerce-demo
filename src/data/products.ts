import type { Product, ProductCategory } from "../types";

// Deterministic placeholder photos — same seed always returns the same image,
// so product cards don't flicker between different photos on re-render.
const img = (seed: string, n: number): string => `https://picsum.photos/seed/${seed}-${n}/600/600`;

export const CATEGORIES: ProductCategory[] = ["keyboards", "cases", "cables", "audio"];

export const products: Product[] = [
  {
    id: "kb-aurora-tkl",
    name: "Aurora TKL Mechanical Keyboard",
    category: "keyboards",
    price: 129.99,
    images: [img("aurora-tkl", 1), img("aurora-tkl", 2), img("aurora-tkl", 3)],
    variants: [
      { color: "Graphite", inStock: true },
      { color: "Arctic White", inStock: true },
      { color: "Midnight Blue", inStock: false },
    ],
    rating: 4.6,
    description:
      "A tenkeyless mechanical keyboard with hot-swappable switches and per-key RGB, tuned for a soft, thocky sound profile.",
    badge: "bestseller",
  },
  {
    id: "kb-vortex-60",
    name: "Vortex 60% Compact Keyboard",
    category: "keyboards",
    price: 99.99,
    images: [img("vortex-60", 1), img("vortex-60", 2)],
    variants: [
      { color: "Graphite", inStock: true },
      { color: "Coral", inStock: true },
    ],
    rating: 4.3,
    description:
      "A 60% layout keyboard built for minimal desk footprint without sacrificing a satisfying typing feel.",
  },
  {
    id: "kb-sentinel-ergo",
    name: "Sentinel Wireless Ergo Keyboard",
    category: "keyboards",
    price: 159.99,
    images: [img("sentinel-ergo", 1), img("sentinel-ergo", 2), img("sentinel-ergo", 3)],
    variants: [
      { color: "Slate Gray", inStock: true },
      { color: "Arctic White", inStock: false },
    ],
    rating: 4.8,
    description:
      "A split, contoured ergonomic keyboard with a 6-month battery life, designed for long typing sessions.",
  },
  {
    id: "kb-pulse-rgb",
    name: "Pulse RGB Gaming Keyboard",
    category: "keyboards",
    price: 89.99,
    images: [img("pulse-rgb", 1), img("pulse-rgb", 2)],
    variants: [
      { color: "Jet Black", inStock: true },
      { color: "Midnight Blue", inStock: true },
    ],
    rating: 4.1,
    description:
      "A full-size gaming keyboard with linear switches, per-key macros, and a detachable wrist rest.",
  },
  {
    id: "case-slate-magsafe",
    name: "Slate MagSafe Phone Case",
    category: "cases",
    price: 34.99,
    images: [img("slate-magsafe", 1), img("slate-magsafe", 2)],
    variants: [
      { color: "Clear", inStock: true },
      { color: "Jet Black", inStock: true },
      { color: "Coral", inStock: true },
    ],
    rating: 4.4,
    description:
      "A slim magnetic phone case with a soft-touch finish and reinforced corners for drop protection.",
  },
  {
    id: "case-aegis-sleeve",
    name: "Aegis Rugged Laptop Sleeve",
    category: "cases",
    price: 49.99,
    images: [img("aegis-sleeve", 1), img("aegis-sleeve", 2)],
    variants: [
      { color: "Graphite", inStock: true },
      { color: "Olive", inStock: true },
    ],
    rating: 4.5,
    description:
      "A water-resistant laptop sleeve with impact-absorbing foam padding and a discreet accessory pocket.",
  },
  {
    id: "case-cascade-clear",
    name: "Cascade Clear Phone Case",
    category: "cases",
    price: 24.99,
    images: [img("cascade-clear", 1), img("cascade-clear", 2)],
    variants: [
      { color: "Clear", inStock: true },
      { color: "Smoke", inStock: false },
    ],
    rating: 4.0,
    description:
      "A crystal-clear phone case with anti-yellowing coating and raised bezels to protect the screen and camera.",
  },
  {
    id: "case-vault-tablet",
    name: "Vault Hardshell Tablet Case",
    category: "cases",
    price: 44.99,
    images: [img("vault-tablet", 1), img("vault-tablet", 2)],
    variants: [
      { color: "Jet Black", inStock: true },
      { color: "Slate Gray", inStock: true },
    ],
    rating: 4.2,
    description:
      "A hardshell tablet case with a built-in kickstand and magnetic latch for secure, one-hand carrying.",
  },
  {
    id: "cable-flux-100w",
    name: "Flux 100W USB-C Braided Cable",
    category: "cables",
    price: 19.99,
    images: [img("flux-100w", 1), img("flux-100w", 2)],
    variants: [
      { color: "Jet Black", inStock: true },
      { color: "Arctic White", inStock: true },
    ],
    rating: 4.7,
    description:
      "A braided 100W USB-C cable rated for 10Gbps data transfer, built to survive years of daily bag-and-desk use.",
    badge: "new",
  },
  {
    id: "cable-link-usbc",
    name: "Link Lightning to USB-C Cable",
    category: "cables",
    price: 16.99,
    images: [img("link-usbc", 1), img("link-usbc", 2)],
    variants: [
      { color: "Arctic White", inStock: true },
      { color: "Coral", inStock: true },
    ],
    rating: 4.3,
    description:
      "An MFi-certified Lightning to USB-C cable with a reinforced strain-relief connector for fast charging.",
  },
  {
    id: "cable-weave-3in1",
    name: "Weave 3-in-1 Charging Cable",
    category: "cables",
    price: 22.99,
    images: [img("weave-3in1", 1), img("weave-3in1", 2)],
    variants: [{ color: "Graphite", inStock: true }],
    rating: 3.9,
    description:
      "A single cable with USB-C, Lightning, and Micro-USB tips, ideal for travel bags that need to cover every device.",
  },
  {
    id: "audio-echo-earbuds",
    name: "Echo ANC Wireless Earbuds",
    category: "audio",
    price: 129.0,
    images: [img("echo-earbuds", 1), img("echo-earbuds", 2), img("echo-earbuds", 3)],
    variants: [
      { color: "Jet Black", inStock: true },
      { color: "Arctic White", inStock: true },
    ],
    rating: 4.6,
    description:
      "Active noise-cancelling earbuds with adaptive transparency mode and 30 hours of total battery life with the case.",
  },
  {
    id: "audio-resonate-headphones",
    name: "Resonate Over-Ear Headphones",
    category: "audio",
    price: 199.0,
    images: [img("resonate-headphones", 1), img("resonate-headphones", 2)],
    variants: [
      { color: "Slate Gray", inStock: true },
      { color: "Jet Black", inStock: false },
    ],
    rating: 4.9,
    description:
      "Over-ear headphones with studio-tuned drivers, memory-foam ear cushions, and 40-hour ANC battery life.",
    badge: "bestseller",
  },
  {
    id: "audio-beacon-speaker",
    name: "Beacon Bluetooth Speaker",
    category: "audio",
    price: 79.0,
    images: [img("beacon-speaker", 1), img("beacon-speaker", 2)],
    variants: [
      { color: "Olive", inStock: true },
      { color: "Coral", inStock: true },
      { color: "Jet Black", inStock: true },
    ],
    rating: 4.4,
    description:
      "A rugged, IP67-rated Bluetooth speaker with 20 hours of playtime and punchy bass for outdoor listening.",
  },
];
