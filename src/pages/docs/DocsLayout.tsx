import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";
import DocsSidebar from "../../components/docs/DocsSidebar";
import GithubIcon from "../../components/icons/GithubIcon";
import NexusGearLogo from "../../components/icons/NexusGearLogo";

const GITHUB_REPO_URL = "https://github.com/Rucs0/nexus-gear-ecommerce-demo";

// A dedicated shell for /docs, separate from the storefront's Layout
// (Header/Footer) — this is a reading surface, not a shopping page, so it
// gets its own persistent sidebar nav instead of the site header/footer.
function DocsLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 py-4 backdrop-blur lg:hidden">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-sm text-sm font-semibold text-white focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:outline-none"
        >
          <NexusGearLogo className="h-5 w-5" />
          NEXUS<span className="text-indigo-400">GEAR</span> Docs
        </Link>
        <div className="flex items-center gap-3">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View source on GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-800 text-slate-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:outline-none"
          >
            <GithubIcon className="h-5 w-5" />
          </a>
          <button
            type="button"
            onClick={() => setMobileNavOpen((open) => !open)}
            aria-expanded={mobileNavOpen}
            aria-label={mobileNavOpen ? "Close docs navigation" : "Open docs navigation"}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-800 text-slate-300 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:outline-none"
          >
            {mobileNavOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-30 bg-slate-950 lg:hidden">
          <DocsSidebar className="h-full pt-8" onNavigate={() => setMobileNavOpen(false)} />
        </div>
      )}

      <div className="mx-auto flex max-w-7xl">
        <DocsSidebar className="sticky top-0 hidden h-screen border-r lg:block" />
        <main className="min-w-0 flex-1 px-6 py-10 sm:px-10 lg:py-16">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DocsLayout;
