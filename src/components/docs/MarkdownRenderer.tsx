import { Link } from "react-router-dom";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { DOCS_DEMOS } from "./demos";

// PrismLight instead of the default Prism build — the default bundles every
// language grammar it supports (~180), which alone accounted for most of
// this app's JS bundle size. Registering only the languages these docs
// actually use in fenced code blocks keeps highlighting but drops the rest.
SyntaxHighlighter.registerLanguage("tsx", tsx);
SyntaxHighlighter.registerLanguage("typescript", typescript);
// "ts" is the fence tag actually used throughout content/docs/*.md — Prism's
// grammar is the same as "typescript", it just needs registering under both
// names since PrismLight matches the fence's language tag exactly.
SyntaxHighlighter.registerLanguage("ts", typescript);
SyntaxHighlighter.registerLanguage("jsx", jsx);
SyntaxHighlighter.registerLanguage("bash", bash);
SyntaxHighlighter.registerLanguage("json", json);
SyntaxHighlighter.registerLanguage("css", css);

export interface MarkdownRendererProps {
  content: string;
}

// react-markdown no longer passes an `inline` flag to the `code` renderer.
// A fenced block tagged with a language (```tsx) carries a `language-xxx`
// className, but a fenced block with NO language (plain ```, e.g. the
// directory-tree diagrams in these docs) carries no className either —
// indistinguishable from inline `code` by className alone. Multi-line
// content is the tell: inline code never contains a newline, so that's
// the second check below. Untagged blocks fall back to language="text",
// which PrismLight renders unhighlighted but still inside the same
// themed block chrome as a highlighted one, instead of being squeezed
// into the inline-code style meant for a few words mid-sentence.
const components: Components = {
  // Doc pages cross-link each other with root-relative paths (e.g.
  // "/docs/architecture") — routing those through react-router's Link
  // keeps navigation client-side instead of a full page reload.
  a({ href, children, ...props }) {
    if (href?.startsWith("/")) {
      return (
        <Link to={href} {...props}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  },
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className ?? "");
    const codeString = String(children).replace(/\n$/, "");
    const isFencedBlock = Boolean(match) || codeString.includes("\n");

    if (!isFencedBlock) {
      return (
        <code
          className="rounded bg-slate-800 px-1.5 py-0.5 text-[0.85em] text-indigo-300"
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <SyntaxHighlighter
        language={match?.[1] ?? "text"}
        style={oneDark}
        PreTag="div"
        customStyle={{ margin: "1.5rem 0", borderRadius: "0.75rem", fontSize: "0.875rem" }}
      >
        {codeString}
      </SyntaxHighlighter>
    );
  },
};

// A doc page embeds a live component (rather than just describing it in
// prose) by putting a `<!-- demo:some-key -->` marker — a plain HTML comment,
// so it's inert if this markdown is ever viewed somewhere that doesn't know
// about it — on its own line, with `some-key` registered in `DOCS_DEMOS`.
// Splitting on this pattern (rather than teaching ReactMarkdown's own
// `pre`/`code` renderers about it) keeps the two concerns apart: markdown
// text always goes through the normal remark/rehype pipeline unchanged, and
// a demo is a real, independent React subtree next to it, not something
// smuggled through a code-block renderer.
const DEMO_MARKER = /<!--\s*demo:([\w-]+)\s*-->/g;

function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // A regex with one capture group, split() interleaves the captured
  // group between the surrounding text: [text, key, text, key, ..., text].
  const segments = content.split(DEMO_MARKER);

  return (
    <div className="docs-prose">
      {segments.map((segment, index) => {
        const isDemoKey = index % 2 === 1;
        if (isDemoKey) {
          const Demo = DOCS_DEMOS[segment];
          return Demo ? <Demo key={`demo-${segment}-${index}`} /> : null;
        }
        if (!segment.trim()) return null;
        return (
          <ReactMarkdown key={`md-${index}`} remarkPlugins={[remarkGfm]} components={components}>
            {segment}
          </ReactMarkdown>
        );
      })}
    </div>
  );
}

export default MarkdownRenderer;
