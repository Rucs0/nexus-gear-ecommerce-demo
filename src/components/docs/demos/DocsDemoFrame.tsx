import type { ReactNode } from "react";

export interface DocsDemoFrameProps {
  caption: string;
  children: ReactNode;
}

// Wraps every live demo embedded in the docs (see MarkdownRenderer's
// `<!-- demo:key -->` marker handling) in consistent chrome — a labeled
// header plus a usage hint — so a reader can tell at a glance "this is a
// real, interactive piece of the app" rather than a static illustration.
// `not-prose` opts this subtree out of `.docs-prose`'s Tailwind Typography
// styling (prose's link/spacing overrides are meant for markdown text, not
// an embedded UI control).
function DocsDemoFrame({ caption, children }: DocsDemoFrameProps) {
  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/60">
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/60 px-4 py-2">
        <span className="text-xs font-semibold tracking-wide text-indigo-400 uppercase">
          Live demo
        </span>
        <span className="text-xs text-slate-500">{caption}</span>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-8">{children}</div>
    </div>
  );
}

export default DocsDemoFrame;
