import { useParams } from "react-router-dom";
import MarkdownRenderer from "../../components/docs/MarkdownRenderer";
import { DOCS_NAV } from "../../data/docsNav";

// Eagerly loads every doc's markdown source as a raw string, keyed by its
// file path, at build time — see src/content/docs/README.md for how a new
// page's file gets picked up here automatically once it's added to
// docsNav.ts.
const docModules = import.meta.glob<string>("../../content/docs/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function getContentForSlug(slug: string | undefined): string | undefined {
  if (!slug) return undefined;
  const entry = Object.entries(docModules).find(([path]) => path.endsWith(`/${slug}.md`));
  return entry?.[1];
}

function DocsPage() {
  const { slug } = useParams<{ slug: string }>();
  const page = DOCS_NAV.find((entry) => entry.slug === slug);
  const content = getContentForSlug(slug);

  if (!page || !content) {
    return (
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-white">Not found</h1>
        <p className="mt-4 text-slate-400">No doc page matches this URL.</p>
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-3xl">
      <MarkdownRenderer content={content} />
    </article>
  );
}

export default DocsPage;
