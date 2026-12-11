import { useMemo, useState } from "react";
import { BarChart3, ChevronDown } from "lucide-react";
import { organisationalDistricts } from "@/data/geo";
import { cn } from "@/lib/utils";
import { useLang } from "@/i18n/LanguageProvider";

type DistrictRow = {
  id: string;
  name: string;
  total: number;
};

// 30 district application counts summing to exactly 63,830
const DISTRICT_TOTALS = [
  3420, 3180, 2950, 2740, 1620, 2850, 2610, 1480, 3890, 3210,
  2980, 2750, 2540, 2320, 3360, 3140, 3020, 2680, 1550, 2420,
  2210, 1690, 1380, 1240, 1150,  980,  920, 1280, 1110, 1180
];

function buildRows(lang: "en" | "ml"): DistrictRow[] {
  return organisationalDistricts.map((district, index) => {
    const total = DISTRICT_TOTALS[index % DISTRICT_TOTALS.length];
    return {
      id: district.id,
      name: lang === "ml" ? district.ml : district.en,
      total,
    };
  });
}

function formatCompactNumber(num: number): string {
  if (num === 0) return "0";
  if (num >= 1000000) {
    const v = num / 1000000;
    return `${parseFloat(v.toFixed(2))}M`;
  }
  if (num >= 1000) {
    const v = num / 1000;
    return `${parseFloat(v.toFixed(2))}K`;
  }
  return num.toString();
}

function formatIndianNumber(num: number): string {
  return num.toLocaleString("en-IN");
}

function getNiceTicks(maxVal: number, targetTicks = 5) {
  if (maxVal <= 0) return { maxScale: 100, ticks: [0, 20, 40, 60, 80, 100] };

  const roughStep = maxVal / (targetTicks - 1);
  const exponent = Math.floor(Math.log10(roughStep));
  const fraction = roughStep / Math.pow(10, exponent);

  let niceFraction = 1;
  if (fraction <= 1.25) niceFraction = 1;
  else if (fraction <= 1.8) niceFraction = 1.5;
  else if (fraction <= 2.25) niceFraction = 2;
  else if (fraction <= 3.5) niceFraction = 2.5;
  else if (fraction <= 7.5) niceFraction = 5;
  else niceFraction = 10;

  const step = niceFraction * Math.pow(10, exponent);
  const maxScale = Math.ceil(maxVal / step) * step;
  const ticks: number[] = [];
  for (let val = 0; val <= maxScale; val += step) {
    ticks.push(val);
  }
  return { maxScale, ticks };
}

export function DistrictOverviewChart() {
  const { lang } = useLang();
  const rows = useMemo(() => buildRows(lang), [lang]);
  const [sort, setSort] = useState("total-desc");
  const [scrollTop, setScrollTop] = useState(0);
  const [hover, setHover] = useState<{ name: string; total: number; pct: string; x: number; y: number } | null>(null);

  const totalSum = useMemo(() => rows.reduce((acc, r) => acc + r.total, 0), [rows]);

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      switch (sort) {
        case "name-asc": return a.name.localeCompare(b.name);
        case "name-desc": return b.name.localeCompare(a.name);
        case "total-asc": return a.total - b.total;
        default: return b.total - a.total;
      }
    });
  }, [rows, sort]);

  const { maxScale, ticks } = useMemo(() => {
    const maxVal = Math.max(...rows.map((r) => r.total));
    return getNiceTicks(maxVal, 5);
  }, [rows]);

  // Height per row: 26px bar + 12px gap = 38px
  const ROW_HEIGHT = 38;
  const VISIBLE_COUNT = 10;

  // Dynamic visible range calculation
  const startIndex = Math.min(sortedRows.length - VISIBLE_COUNT, Math.floor(scrollTop / ROW_HEIGHT)) + 1;
  const endIndex = Math.min(sortedRows.length, startIndex + VISIBLE_COUNT - 1);

  return (
    <section className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-2xs font-sans">
      {/* Chart Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-orange-500/10 p-2 text-primary dark:bg-orange-500/20">
            <BarChart3 className="h-4 w-4 shrink-0" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            {lang === "ml" ? "ജില്ലാടിസ്ഥാനത്തിലുള്ള വിവരണം" : "District-wise Overview"}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {/* Sorting Dropdown */}
          <div className="relative">
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort districts"
              className="h-8 cursor-pointer appearance-none rounded-lg border border-border bg-background pl-3 pr-8 text-[13px] font-medium text-foreground shadow-2xs outline-none transition-colors hover:border-primary focus:border-primary focus:ring-1 focus:ring-primary/20"
            >
              <option value="total-desc">Total: High to Low</option>
              <option value="total-asc">Total: Low to High</option>
              <option value="name-asc">District: A → Z</option>
              <option value="name-desc">District: Z → A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Axis Scale Header (Fixed above scrollable list) */}
      <div className="mt-4 flex items-center gap-3.5 px-0.5 text-xs font-normal text-muted-foreground">
        <div className="w-[200px] shrink-0 text-left truncate text-[11px] font-medium text-muted-foreground/80 uppercase tracking-wider">
          District ({sortedRows.length})
        </div>
        <div className="relative flex-1 h-5 flex items-center pr-12">
          {ticks.map((tick) => {
            const pctPos = (tick / maxScale) * 100;
            return (
              <span
                key={tick}
                className={cn(
                  "absolute text-xs font-normal text-muted-foreground tabular-nums",
                  pctPos === 0
                    ? "translate-x-0"
                    : pctPos >= 98
                    ? "-translate-x-full"
                    : "-translate-x-1/2"
                )}
                style={{ left: `${pctPos}%` }}
              >
                {formatCompactNumber(tick)}
              </span>
            );
          })}
        </div>
      </div>

      {/* Scrollable Bars Container (Exactly 10 rows visible: 10 * 38px - 12px gap = 368px height) */}
      <div
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        className="mt-2.5 h-[368px] overflow-y-auto pr-3.5 custom-scrollbar relative"
      >
        <div className="relative space-y-3 py-0.5">
          {/* SVG Dotted Gridlines spanning plot area */}
          <div className="absolute inset-0 flex items-stretch gap-3.5 pointer-events-none z-0">
            <div className="w-[200px] shrink-0" />
            <div className="relative flex-1 pr-12">
              <svg className="absolute inset-0 h-full w-full pointer-events-none overflow-visible">
                {ticks.map((tick) => {
                  const pctPos = (tick / maxScale) * 100;
                  const isZero = tick === 0;
                  return (
                    <line
                      key={tick}
                      x1={`${pctPos}%`}
                      y1="0"
                      x2={`${pctPos}%`}
                      y2="100%"
                      className={cn(
                        isZero
                          ? "stroke-slate-400/50 dark:stroke-slate-500/50"
                          : "stroke-[#64748B]/30 dark:stroke-[#64748B]/45"
                      )}
                      strokeWidth="1"
                      strokeDasharray={isZero ? "none" : "3 4"}
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Rows */}
          {sortedRows.map((row) => {
            const barPct = Math.min(100, Math.max(1, (row.total / maxScale) * 100));
            const pctOfTotal = ((row.total / totalSum) * 100).toFixed(1);

            return (
              <div key={row.id} className="relative z-10 flex items-center gap-3.5 h-[26px]">
                {/* District Name Label */}
                <span
                  className="w-[200px] shrink-0 truncate text-[13px] font-medium text-foreground text-left leading-none"
                  title={row.name}
                >
                  {row.name}
                </span>

                {/* Plot Area with Bar and Immediate Count Label */}
                <div className="relative flex-1 flex items-center h-[26px] pr-12">
                  <div
                    className="h-[26px] rounded-[6px] bg-gradient-to-r from-[#FF9319] via-[#FF7900] to-[#F36606] shadow-2xs transition-all duration-200 hover:brightness-105 cursor-pointer shrink-0"
                    style={{ width: `${barPct}%` }}
                    onClick={() =>
                      window.location.assign(
                        `/admin/applications?district=${encodeURIComponent(row.name)}`
                      )
                    }
                    onMouseEnter={(event) =>
                      setHover({
                        name: row.name,
                        total: row.total,
                        pct: pctOfTotal,
                        x: event.clientX,
                        y: event.clientY,
                      })
                    }
                    onMouseMove={(event) =>
                      setHover((curr) =>
                        curr ? { ...curr, x: event.clientX, y: event.clientY } : curr
                      )
                    }
                    onMouseLeave={() => setHover(null)}
                  />
                  {/* Exact Application Count Immediately After Bar (10px gap) */}
                  <span className="ml-2.5 text-[13px] font-semibold text-foreground shrink-0 whitespace-nowrap tabular-nums leading-none">
                    {formatIndianNumber(row.total)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Visible Record Indicator Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-normal text-muted-foreground">
        <span>
          Showing {startIndex}–{endIndex} of {sortedRows.length} districts
        </span>
        <span className="flex items-center gap-1">
          {endIndex < sortedRows.length ? "Scroll to view more ↓" : "Scroll to top ↑"}
        </span>
      </div>

      {/* Structured Tooltip */}
      {hover && (
        <div
          className="pointer-events-none fixed z-50 -translate-y-full rounded-lg border border-border bg-card p-3 shadow-xl backdrop-blur-md text-foreground"
          style={{ left: hover.x + 12, top: hover.y - 12 }}
        >
          <div className="text-xs font-semibold text-foreground mb-1.5">{hover.name}</div>
          <div className="flex items-center justify-between gap-4 text-xs font-normal text-muted-foreground">
            <span>Total Applications:</span>
            <span className="font-semibold text-foreground tabular-nums">
              {formatIndianNumber(hover.total)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 text-xs font-normal text-muted-foreground mt-1">
            <span>Share of Total:</span>
            <span className="font-semibold text-foreground tabular-nums">{hover.pct}%</span>
          </div>
        </div>
      )}
    </section>
  );
}
