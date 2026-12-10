import { useMemo, useState } from "react";
import { BarChart3, ChevronDown } from "lucide-react";
import { organisationalDistricts } from "@/data/geo";
import { cn } from "@/lib/utils";
import { useLang } from "@/i18n/LanguageProvider";

type Status = "beneficiaries" | "rejected" | "inReview" | "pending";

type DistrictRow = {
  id: string;
  name: string;
  total: number;
  beneficiaries: number;
  rejected: number;
  inReview: number;
  pending: number;
};

const STATUS_META: { key: Status; label: string; colour: string }[] = [
  { key: "beneficiaries", label: "Beneficiaries", colour: "#10b981" },
  { key: "rejected", label: "Rejected", colour: "#ef4444" },
  { key: "inReview", label: "In Review", colour: "#2563eb" },
  { key: "pending", label: "Pending", colour: "#f59e0b" },
];

const SHADES: Record<Status, string> = { beneficiaries: "#0f9d70", rejected: "#dc2626", inReview: "#1d4ed8", pending: "#d97706" };

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

function buildRows(lang: "en" | "ml"): DistrictRow[] {
  return organisationalDistricts.map((district) => {
    const seed = hash(district.id);
    const total = 420 + (seed % 880);
    const beneficiaries = Math.round(total * (0.46 + (seed % 7) / 100));
    const rejected = Math.max(1, Math.round(total * (0.05 + (seed % 5) / 200)));
    const inReview = Math.max(1, Math.round(total * (0.1 + (seed % 4) / 150)));
    const pending = Math.max(1, total - beneficiaries - rejected - inReview);
    return {
      id: district.id,
      name: lang === "ml" ? district.ml : district.en,
      total: beneficiaries + rejected + inReview + pending,
      beneficiaries,
      rejected,
      inReview,
      pending,
    };
  });
}

export function DistrictOverviewChart() {
  const { lang } = useLang();
  const rows = useMemo(() => buildRows(lang), [lang]);
  const [view, setView] = useState<"count" | "percent">("count");
  const [sort, setSort] = useState("total-desc");
  
  const [showAll, setShowAll] = useState(false);
  const [hidden, setHidden] = useState<Status[]>([]);
  const [showTotal, setShowTotal] = useState(false);
  const [hover, setHover] = useState<{ label: string; x: number; y: number } | null>(null);

  const visible = useMemo(() => {
    const list = rows

      .sort((a, b) => {
        switch (sort) {
          case "name-asc": return a.name.localeCompare(b.name);
          case "name-desc": return b.name.localeCompare(a.name);
          case "total-asc": return a.total - b.total;
          case "ben-desc": return b.beneficiaries - a.beneficiaries;
          case "ben-asc": return a.beneficiaries - b.beneficiaries;
          case "rej-desc": return b.rejected - a.rejected;
          case "rej-asc": return a.rejected - b.rejected;
          case "rev-desc": return b.inReview - a.inReview;
          case "rev-asc": return a.inReview - b.inReview;
          case "pend-desc": return b.pending - a.pending;
          case "pend-asc": return a.pending - b.pending;
          default: return b.total - a.total;
        }
      });
    return showAll ? list : list.slice(0, 8);
  }, [rows, sort, showAll]);

  const maxTotal = useMemo(() => Math.max(1500, Math.ceil(Math.max(...rows.map((row) => row.total)) / 300) * 300), [rows]);



  return (
    <section className="flex h-full flex-col rounded-xl border border-border bg-card p-4 shadow-2xs">
      <div className="flex flex-wrap items-center gap-2 border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-orange-500/10 p-1 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
            <BarChart3 className="h-4 w-4 shrink-0" />
          </div>
          <h3 className="text-sm font-bold text-foreground">Organisational District-wise Overview</h3>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          
          <div className="relative">
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-primary" />
            <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort districts"
            className="h-8 w-44 cursor-pointer appearance-none rounded-lg border border-orange-200 bg-white px-3 pr-8 text-[11px] font-semibold text-foreground shadow-xs outline-none transition-colors hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="total-desc">Total: High to Low</option>
            <option value="total-asc">Total: Low to High</option>
            <option value="name-asc">District: A → Z</option>
            <option value="name-desc">District: Z → A</option>
            <option value="ben-desc">Beneficiaries: High to Low</option>
            <option value="ben-asc">Beneficiaries: Low to High</option>
            <option value="rej-desc">Rejected: High to Low</option>
            <option value="rej-asc">Rejected: Low to High</option>
            <option value="rev-desc">In Review: High to Low</option>
            <option value="rev-asc">In Review: Low to High</option>
            <option value="pend-desc">Pending: High to Low</option>
            <option value="pend-asc">Pending: Low to High</option>
          </select>
            </div>
            <div className="flex h-8 overflow-hidden rounded-lg border border-border">
              {(["count", "percent"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setView(mode)}
                  className={cn(
                    "px-2.5 text-[10.5px] font-semibold capitalize",
                    view === mode ? "bg-primary text-primary-foreground" : "bg-white text-muted-foreground dark:bg-slate-900"
                  )}
                >
                  {mode === "count" ? "Count" : "%"}
                </button>
              ))}
            </div>
          
          
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" aria-pressed={showTotal} onClick={() => setShowTotal(true)} className={cn("flex items-center gap-1.5 text-[10.5px] font-medium", !showTotal && "opacity-60")}>
          <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
          Total Applications
        </button>
        {STATUS_META.map((meta) => {
          const off = hidden.includes(meta.key);
          return (
            <button
              key={meta.key}
              type="button"
              onClick={() => {
                if (showTotal) {
                  setShowTotal(false);
                  setHidden([]);
                  return;
                }
                setHidden((current) =>
                  current.includes(meta.key)
                    ? current.filter((key) => key !== meta.key)
                    : [...current, meta.key]
                );
              }}
              className={cn("flex items-center gap-1.5 text-[10.5px] font-medium", (showTotal || off) && "opacity-40", !showTotal && off && "line-through")}
            >
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: meta.colour }} />
              {meta.label}
            </button>
          );
        })}
      </div>

      <div className={cn("mt-2", showAll && "max-h-[420px] overflow-y-auto pr-1")}>
        <div className="relative">
          {view === "count" && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-6 top-0 z-10 flex gap-3">
              <div className="w-56 shrink-0" />
              <div className="relative flex-1">
              {Array.from({ length: maxTotal / 300 + 1 }, (_, index) => index * 300).map((tick) => (
                <div key={tick} className={cn("absolute bottom-0 top-0 border-l", tick === 0 ? "border-solid border-slate-500 dark:border-slate-300" : "border-dashed border-slate-400/80 dark:border-slate-400/80")} style={{ left: `${(tick / maxTotal) * 100}%` }} />
              ))}
              </div>
            </div>
          )}
        <div className="relative space-y-5">
          {visible.map((row) => {
            const scale = view === "percent" ? row.total : maxTotal;
            return (
              <div key={row.id} className="flex items-center gap-3">
                <span className="w-56 shrink-0 truncate text-[12.5px] font-bold text-foreground">{row.name} <span className="font-semibold text-muted-foreground">({row.total.toLocaleString()})</span></span>
                <div className={cn("flex h-7 flex-1 overflow-visible rounded-sm", view === "percent" && "bg-muted")}>
                  {showTotal ? (
                    <div
                      className="flex items-center justify-center bg-primary text-[9px] font-bold text-primary-foreground"
                      style={{ width: `${(row.total / scale) * 100}%` }}
                      title={`${row.name} · Total Applications: ${row.total.toLocaleString()}`}
                    >
                      {view === "percent" ? "100%" : row.total.toLocaleString()}
                    </div>
                  ) : STATUS_META.filter((meta) => !hidden.includes(meta.key)).map((meta) => {
                    const value = row[meta.key];
                    const pct = (value / scale) * 100;
                    return (
                      <button
                        key={meta.key}
                        type="button"
                        onMouseEnter={(event) => setHover({ label: `${row.name} · ${meta.label}: ${value.toLocaleString()} (${((value / row.total) * 100).toFixed(1)}%) · Total ${row.total.toLocaleString()}`, x: event.clientX, y: event.clientY })}
                        onMouseMove={(event) => setHover((current) => current ? { ...current, x: event.clientX, y: event.clientY } : current)}
                        onMouseLeave={() => setHover(null)}
                        onClick={() =>
                          window.location.assign(
                            `/admin/applications?district=${encodeURIComponent(row.name)}&status=${meta.key}`
                          )
                        }
                        className="relative flex items-center justify-center overflow-visible text-[9px] font-bold text-white transition-opacity hover:opacity-90"
                        style={{ width: `${pct}%`, backgroundColor: meta.colour, backgroundImage: `linear-gradient(180deg, ${meta.colour} 0%, ${SHADES[meta.key]} 100%)`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5), 0 0 10px ${SHADES[meta.key]}66, 0 1px 2px rgba(15,23,42,0.2)`, filter: "saturate(1.15)" }}
                      >
                        <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[8.5px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]">{view === "percent" ? `${Math.round((value / row.total) * 100)}%` : value.toLocaleString()}</span>
                      </button>
                    );
                  })}
                </div>
                
              </div>
            );
          })}
        </div>
        {view === "count" && (
          <div aria-label="Application count scale" className="mt-2 flex h-4 gap-3 text-[10px] text-slate-500 dark:text-slate-400">
            <div className="w-56 shrink-0" />
            <div className="relative flex-1">
            {Array.from({ length: maxTotal / 300 + 1 }, (_, index) => index * 300).map((tick) => (
              <span key={tick} className={cn("absolute", tick === 0 ? "translate-x-0" : tick === maxTotal ? "-translate-x-full" : "-translate-x-1/2")} style={{ left: `${(tick / maxTotal) * 100}%` }}>{tick}</span>
            ))}
            </div>
          </div>
        )}
        </div>
      </div>

      {!showAll && rows.length > 8 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-2 text-[11px] font-semibold text-primary hover:underline"
        >
          View all {rows.length} districts
        </button>
      )}
      {hover && (
        <div
          className="pointer-events-none fixed z-50 -translate-y-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-[10.5px] font-medium text-foreground shadow-lg"
          style={{ left: hover.x + 12, top: hover.y - 10 }}
        >
          {hover.label}
        </div>
      )}
    </section>
  );
}
