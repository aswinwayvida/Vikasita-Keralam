import React, { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Layers,
  Sprout,
  HeartPulse,
  Home,
  GraduationCap,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

export interface CategoryData {
  id: string;
  nameEn: string;
  nameMl: string;
  applicationsCount: number;
  schemesCount: number;
  beneficiariesCount: number;
  inReviewCount: number;
  pendingCount: number;
  rejectedCount: number;
  icon: React.ComponentType<{ className?: string }>;
  colorGradStart: string;
  colorGradEnd: string;
  iconBgClass: string;
  iconTextClass: string;
}

const defaultCategories: CategoryData[] = [
  {
    id: "agri",
    nameEn: "Agriculture",
    nameMl: "കൃഷി",
    applicationsCount: 18960,
    schemesCount: 5,
    beneficiariesCount: 14220,
    inReviewCount: 2370,
    pendingCount: 1840,
    rejectedCount: 530,
    icon: Sprout,
    colorGradStart: "#35D39D",
    colorGradEnd: "#07966B",
    iconBgClass: "bg-emerald-500/10 dark:bg-emerald-500/20",
    iconTextClass: "text-[#07966B] dark:text-[#35D39D]",
  },
  {
    id: "health",
    nameEn: "Health",
    nameMl: "ആരോഗ്യം",
    applicationsCount: 14280,
    schemesCount: 4,
    beneficiariesCount: 10710,
    inReviewCount: 1780,
    pendingCount: 1390,
    rejectedCount: 400,
    icon: HeartPulse,
    colorGradStart: "#FFA25B",
    colorGradEnd: "#EF6509",
    iconBgClass: "bg-orange-500/10 dark:bg-orange-500/20",
    iconTextClass: "text-[#EF6509] dark:text-[#FFA25B]",
  },
  {
    id: "housing",
    nameEn: "Housing",
    nameMl: "ഭവനം",
    applicationsCount: 12450,
    schemesCount: 3,
    beneficiariesCount: 9340,
    inReviewCount: 1550,
    pendingCount: 1210,
    rejectedCount: 350,
    icon: Home,
    colorGradStart: "#69ACF8",
    colorGradEnd: "#2859D4",
    iconBgClass: "bg-blue-500/10 dark:bg-blue-500/20",
    iconTextClass: "text-[#2859D4] dark:text-[#69ACF8]",
  },
  {
    id: "education",
    nameEn: "Education",
    nameMl: "വിദ്യാഭ്യാസം",
    applicationsCount: 9840,
    schemesCount: 3,
    beneficiariesCount: 7380,
    inReviewCount: 1230,
    pendingCount: 960,
    rejectedCount: 270,
    icon: GraduationCap,
    colorGradStart: "#FFD04D",
    colorGradEnd: "#DC9009",
    iconBgClass: "bg-amber-500/10 dark:bg-amber-500/20",
    iconTextClass: "text-[#DC9009] dark:text-[#FFD04D]",
  },
  {
    id: "social",
    nameEn: "Social Security",
    nameMl: "സാമൂഹിക സുരക്ഷ",
    applicationsCount: 8300,
    schemesCount: 3,
    beneficiariesCount: 6220,
    inReviewCount: 1040,
    pendingCount: 810,
    rejectedCount: 230,
    icon: ShieldCheck,
    colorGradStart: "#C393F9",
    colorGradEnd: "#8635CC",
    iconBgClass: "bg-purple-500/10 dark:bg-purple-500/20",
    iconTextClass: "text-[#8635CC] dark:text-[#C393F9]",
  },
];

function formatCompactNumber(num: number): string {
  if (num === 0) return "0";
  if (num >= 1000) {
    const v = num / 1000;
    return `${parseFloat(v.toFixed(1))}K`;
  }
  return num.toString();
}

function formatIndianNumber(num: number): string {
  return num.toLocaleString("en-IN");
}

interface SchemesByCategoryCardProps {
  categories?: CategoryData[];
}

export function SchemesByCategoryCard({
  categories = defaultCategories,
}: SchemesByCategoryCardProps) {
  const { lang } = useLang();
  const [hover, setHover] = useState<{
    cat: CategoryData;
    pct: string;
    x: number;
    y: number;
  } | null>(null);

  const totalApplications = useMemo(
    () => categories.reduce((sum, item) => sum + item.applicationsCount, 0),
    [categories]
  );

  const totalSchemesCount = useMemo(
    () => categories.reduce((sum, item) => sum + item.schemesCount, 0),
    [categories]
  );

  const maxApplications = useMemo(
    () => Math.max(...categories.map((item) => item.applicationsCount), 1),
    [categories]
  );

  // Dynamic scale calculation: 0, 5K, 10K, 15K, 20K
  const step = 5000;
  const maxScale = Math.ceil(maxApplications / step) * step || 20000;
  const majorTicks = [maxScale, maxScale * 0.75, maxScale * 0.5, maxScale * 0.25, 0];
  const minorTicks = [
    maxScale - maxScale * 0.125,
    maxScale - maxScale * 0.375,
    maxScale - maxScale * 0.625,
    maxScale - maxScale * 0.875,
  ];

  return (
    <section className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-2xs font-sans">
      {/* Chart Header - Category-wise Applications */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
            <Layers className="h-4 w-4 shrink-0" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground leading-tight">
              {lang === "ml" ? "വിഭാഗം തിരിച്ചുള്ള അപേക്ഷകൾ" : "Category-wise Applications"}
            </h3>
          </div>
        </div>

        {/* Total Applications Badge */}
        <span className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-2xs">
          Total: <strong className="font-semibold tabular-nums">{formatIndianNumber(totalApplications)}</strong>
        </span>
      </div>

      {/* Main Plot Area */}
      <div className="mt-4 flex-1 min-h-[360px] flex flex-col justify-between relative">
        {/* Plot Area with Y-Axis and Horizontal Dashed Gridlines */}
        <div className="relative flex-1 flex items-stretch">
          {/* Y-Axis Label Column (11px font-normal) */}
          <div className="w-9 shrink-0 flex flex-col justify-between py-0 text-right pr-2 text-[11px] font-normal text-muted-foreground select-none">
            {majorTicks.map((tick) => (
              <span key={tick} className="leading-none tabular-nums">
                {formatCompactNumber(tick)}
              </span>
            ))}
          </div>

          {/* Gridlines & Vertical Bars Container */}
          <div className="relative flex-1 border-b border-slate-300 dark:border-slate-700">
            {/* Horizontal Dashed & Solid Gridlines */}
            <svg className="absolute inset-0 h-full w-full pointer-events-none z-0 overflow-visible">
              {/* Major Gridlines */}
              {majorTicks.map((tick) => {
                const pctPos = ((maxScale - tick) / maxScale) * 100;
                const isZero = tick === 0;
                return (
                  <line
                    key={`major-${tick}`}
                    x1="0"
                    y1={`${pctPos}%`}
                    x2="100%"
                    y2={`${pctPos}%`}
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

              {/* Minor Gridlines */}
              {minorTicks.map((tick) => {
                const pctPos = ((maxScale - tick) / maxScale) * 100;
                return (
                  <line
                    key={`minor-${tick}`}
                    x1="0"
                    y1={`${pctPos}%`}
                    x2="100%"
                    y2={`${pctPos}%`}
                    className="stroke-[#64748B]/15 dark:stroke-[#64748B]/25"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                );
              })}
            </svg>

            {/* Vertical Bar Columns (Equal 5 Grid Columns) */}
            <div className="grid grid-cols-5 h-full w-full relative z-10 px-2 sm:px-3 pt-7 pb-0">
              {categories.map((cat) => {
                const barHeightPct = Math.min(100, Math.max(4, (cat.applicationsCount / maxScale) * 100));
                const pctOfTotal = ((cat.applicationsCount / totalApplications) * 100).toFixed(1);

                return (
                  <div
                    key={cat.id}
                    className="col-span-1 flex flex-col items-center justify-end h-full relative group"
                  >
                    {/* Exact Application Count Label above Bar (13px, weight 600, 8px gap) */}
                    <span className="mb-2 text-[13px] font-semibold text-foreground tabular-nums leading-none">
                      {formatIndianNumber(cat.applicationsCount)}
                    </span>

                    {/* Vertical Bar (32-36px width, max 36px, rounded 6px top corners, square bottom) */}
                    <div
                      className="w-8 sm:w-[34px] max-w-[36px] rounded-t-[6px] rounded-b-none shadow-2xs transition-all duration-200 hover:brightness-105 cursor-pointer shrink-0"
                      style={{
                        height: `${barHeightPct}%`,
                        background: `linear-gradient(to bottom, ${cat.colorGradStart}, ${cat.colorGradEnd})`,
                      }}
                      onClick={() =>
                        window.location.assign(`/admin/applications?category=${encodeURIComponent(cat.id)}`)
                      }
                      onMouseEnter={(e) =>
                        setHover({
                          cat,
                          pct: pctOfTotal,
                          x: e.clientX,
                          y: e.clientY,
                        })
                      }
                      onMouseMove={(e) =>
                        setHover((curr) =>
                          curr ? { ...curr, x: e.clientX, y: e.clientY } : curr
                        )
                      }
                      onMouseLeave={() => setHover(null)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* X-Axis Category Icons, Labels & Percentage Row (Aligned 5 Columns) */}
        <div className="flex items-start">
          <div className="w-9 shrink-0" />
          <div className="grid grid-cols-5 flex-1 px-2 sm:px-3 pt-3">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const catName = lang === "ml" ? cat.nameMl : cat.nameEn;
              const pctOfTotal = ((cat.applicationsCount / totalApplications) * 100).toFixed(1);

              return (
                <div
                  key={cat.id}
                  className="col-span-1 flex flex-col items-center text-center cursor-pointer group px-1 min-w-0"
                  onClick={() =>
                    window.location.assign(`/admin/applications?category=${encodeURIComponent(cat.id)}`)
                  }
                >
                  {/* 26px × 26px Circular Icon Container (16px icon) */}
                  <div
                    className={cn(
                      "h-[26px] w-[26px] rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110 shrink-0",
                      cat.iconBgClass,
                      cat.iconTextClass
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                  </div>

                  {/* Category Name (11-12px, weight 500, line height 14px, reserved 28px equal height for 2 lines) */}
                  <div className="mt-[6px] h-[28px] flex items-center justify-center text-center w-full">
                    <span className="text-[11px] sm:text-[12px] font-medium text-foreground leading-[14px] line-clamp-2 max-w-full break-words">
                      {catName}
                    </span>
                  </div>

                  {/* Percentage Label (11px, weight 400) */}
                  <span className="mt-1 text-[11px] font-normal text-muted-foreground tabular-nums">
                    {pctOfTotal}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Chart Footer - Matching District Overview Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-normal text-muted-foreground">
        <span>{totalSchemesCount} schemes across {categories.length} categories</span>
        <Link
          to="/admin/applications"
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline transition-colors"
        >
          <span>View Applications</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Structured Detailed Hover Tooltip Popup */}
      {hover && (
        <div
          className="pointer-events-none fixed z-50 -translate-y-full rounded-lg border border-border bg-card p-3.5 shadow-xl backdrop-blur-md text-foreground min-w-[210px]"
          style={{ left: hover.x + 12, top: hover.y - 12 }}
        >
          <div className="text-xs font-semibold text-foreground mb-1.5 border-b border-border/60 pb-1 flex items-center justify-between gap-3">
            <span>{lang === "ml" ? hover.cat.nameMl : hover.cat.nameEn}</span>
            <span className="text-[11px] font-normal text-muted-foreground">
              {hover.cat.schemesCount} schemes
            </span>
          </div>

          <div className="space-y-1 text-xs font-normal text-muted-foreground">
            <div className="flex items-center justify-between gap-4">
              <span>Total Applications:</span>
              <span className="font-semibold text-foreground tabular-nums">
                {formatIndianNumber(hover.cat.applicationsCount)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 text-emerald-600 dark:text-emerald-400">
              <span>Beneficiaries:</span>
              <span className="font-semibold tabular-nums">
                {formatIndianNumber(hover.cat.beneficiariesCount)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span>In Review:</span>
              <span className="font-semibold text-foreground tabular-nums">
                {formatIndianNumber(hover.cat.inReviewCount)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 text-amber-600 dark:text-amber-400">
              <span>Pending:</span>
              <span className="font-semibold tabular-nums">
                {formatIndianNumber(hover.cat.pendingCount)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 text-rose-600 dark:text-rose-400">
              <span>Rejected:</span>
              <span className="font-semibold tabular-nums">
                {formatIndianNumber(hover.cat.rejectedCount)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-border/50 pt-1 mt-1 text-foreground font-medium">
              <span>Share of Total:</span>
              <span className="font-semibold text-primary tabular-nums">{hover.pct}%</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
