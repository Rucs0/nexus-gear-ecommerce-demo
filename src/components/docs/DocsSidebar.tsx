import { Link, NavLink } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { DOCS_NAV } from "../../data/docsNav";

export interface DocsSidebarProps {
  className?: string;
  onNavigate?: () => void;
}

function DocsSidebar({ className = "", onNavigate }: DocsSidebarProps) {
  return (
    <nav className={`w-72 shrink-0 overflow-y-auto border-slate-800 px-6 py-10 ${className}`}>
      <Link
        to="/"
        onClick={onNavigate}
        className="mb-8 flex items-center gap-1.5 rounded-sm text-sm text-slate-400 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:outline-none"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to store
      </Link>

      <p className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
        Documentation
      </p>
      <ul className="space-y-1">
        {DOCS_NAV.map((page) => (
          <li key={page.slug}>
            <NavLink
              to={`/docs/${page.slug}`}
              onClick={onNavigate}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:outline-none ${
                  isActive
                    ? "bg-indigo-500/15 font-medium text-indigo-300"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                }`
              }
            >
              {page.title}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default DocsSidebar;
