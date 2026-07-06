export interface DocPage {
  slug: string;
  title: string;
}

// Order here is the sidebar's display order and one of two places a new
// doc page needs to be registered — the other is adding the matching
// src/content/docs/<slug>.md file, picked up automatically by DocsPage's
// import.meta.glob.
export const DOCS_NAV: DocPage[] = [
  { slug: "overview", title: "Overview" },
  { slug: "architecture", title: "Architecture" },
  { slug: "state-management", title: "State Management" },
  { slug: "custom-hooks", title: "Custom Hooks" },
  { slug: "components", title: "Components" },
  { slug: "styling-theming", title: "Styling & Theming" },
  { slug: "features", title: "Features" },
  { slug: "animations", title: "Animations" },
  { slug: "typescript", title: "TypeScript" },
  { slug: "developer-workflow", title: "Developer Workflow" },
];
