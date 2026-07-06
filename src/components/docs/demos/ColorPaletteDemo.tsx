import DocsDemoFrame from "./DocsDemoFrame";

// Each swatch reads the *actual* CSS custom property defined in `.dark`
// (index.css) via an inline style, rather than hard-coding a hex/oklch value
// here — so if the theme's underlying tokens ever change, this gallery can't
// silently drift out of sync with what the app really renders.
const swatches: { token: string; label: string; mapsTo: string }[] = [
  { token: "--background", label: "background", mapsTo: "slate-950" },
  { token: "--card", label: "card", mapsTo: "slate-900" },
  { token: "--primary", label: "primary", mapsTo: "indigo-500" },
  { token: "--secondary", label: "secondary", mapsTo: "slate-800" },
  { token: "--muted", label: "muted", mapsTo: "slate-800" },
  { token: "--border", label: "border", mapsTo: "slate-800" },
  { token: "--ring", label: "ring", mapsTo: "indigo-400" },
  { token: "--destructive", label: "destructive", mapsTo: "red (oklch)" },
];

function ColorPaletteDemo() {
  return (
    <DocsDemoFrame caption="Every swatch below reads its real CSS variable, live">
      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
        {swatches.map(({ token, label, mapsTo }) => (
          <div key={token} className="flex flex-col items-center gap-2 text-center">
            <div
              className="h-14 w-14 rounded-full border border-white/10 shadow-inner"
              style={{ background: `var(${token})` }}
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold text-white">{label}</p>
              <p className="font-mono text-[11px] text-slate-500">{token}</p>
              <p className="text-[11px] text-slate-500">{mapsTo}</p>
            </div>
          </div>
        ))}
      </div>
    </DocsDemoFrame>
  );
}

export default ColorPaletteDemo;
