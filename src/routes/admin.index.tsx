import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Database,
  Download,
  Eye,
  FileText,
  FileCheck2,
  HeartHandshake,
  Layers,
  LineChart,
  MapPin,
  Maximize2,
  MessageCircle,
  MessageSquare,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  User,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
  Zap,
  Smartphone,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import beneficiaries3dIcon from "@/assets/kpi-3d/beneficiaries.png";
import applications3dIcon from "@/assets/kpi-3d/applications.png";
import received3dIcon from "@/assets/kpi-3d/received.png";
import inReview3dIcon from "@/assets/kpi-3d/in-review.png";
import assisted3dIcon from "@/assets/kpi-3d/assisted.png";
import pending3dIcon from "@/assets/kpi-3d/pending.png";
import rejected3dIcon from "@/assets/kpi-3d/rejected.png";
import schemes3dIcon from "@/assets/kpi-3d/schemes.png";
import users3dIcon from "@/assets/kpi-3d/users.png";
import coveredBooth3dIcon from "@/assets/kpi-3d/covered-booth.png";
import { SchemesByCategoryCard } from "@/components/admin/SchemesByCategoryCard";
import { DistrictOverviewChart } from "@/components/admin/DistrictOverviewChart";
import { LeaderboardCard } from "@/components/admin/LeaderboardCard";
import { AdminMobileAppBottomNav, AdminMobileTab } from "@/components/admin/AdminMobileAppBottomNav";
import { AdminMobilePreviewModal } from "@/components/admin/AdminMobilePreviewModal";
import {
  OrgLevel,
  UserRole,
  roleConfigs,
  serviceTrendData,
  orgPerformanceData,
} from "@/data/admin-dashboard-metrics";
import { districts, organisationalDistricts, regions } from "@/data/geo";
import { schemes } from "@/data/schemes";
import { desktopApplicantCreatorDesignations } from "@/data/desktop-applicant-creators";
import { adminApplications } from "@/data/admin-applications";

import { DatePickerModal } from "@/components/admin/DatePickerModal";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});


type DashboardDatePreset =
  | "allTime"
  | "today"
  | "thisWeek"
  | "thisMonth"
  | "thisYear"
  | "yesterday"
  | "lastWeek"
  | "lastMonth"
  | "lastYear";

type DashboardDateFilterMode = "single" | "range";

const DASHBOARD_DATE_REFERENCE = new Date(2026, 9, 8);

const DASHBOARD_DATE_PRESETS_ROW1: { key: DashboardDatePreset; en: string; ml: string }[] = [
  { key: "allTime", en: "All time", ml: "എല്ലാ സമയവും" },
  { key: "today", en: "Today", ml: "ഇന്ന്" },
  { key: "yesterday", en: "Yesterday", ml: "ഇന്നലെ" },
  { key: "thisWeek", en: "This week", ml: "ഈ ആഴ്ച" },
  { key: "lastWeek", en: "Last week", ml: "കഴിഞ്ഞ ആഴ്ച" },
];

const DASHBOARD_DATE_PRESETS_ROW2: { key: DashboardDatePreset; en: string; ml: string }[] = [
  { key: "thisMonth", en: "This month", ml: "ഈ മാസം" },
  { key: "lastMonth", en: "Last month", ml: "കഴിഞ്ഞ മാസം" },
  { key: "thisYear", en: "This year", ml: "ഈ വർഷം" },
  { key: "lastYear", en: "Last year", ml: "കഴിഞ്ഞ വർഷം" },
];

function isSameDashboardDate(a: Date | null | undefined, b: Date | null | undefined) {
  return Boolean(
    a &&
      b &&
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate(),
  );
}

function DashboardDateFilter({ lang }: { lang: "en" | "ml" }) {
  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);
  const locale = lang === "ml" ? "ml-IN" : "en-GB";
  const [isOpen, setIsOpen] = useState(false);
  const [appliedDate, setAppliedDate] = useState(() => new Date(DASHBOARD_DATE_REFERENCE));
  const [appliedPreset, setAppliedPreset] = useState<DashboardDatePreset | null>("thisMonth");
  const [draftDate, setDraftDate] = useState(() => new Date(DASHBOARD_DATE_REFERENCE));
  const [draftPreset, setDraftPreset] = useState<DashboardDatePreset | null>("thisMonth");
  const [draftMode, setDraftMode] = useState<DashboardDateFilterMode>("single");
  const [draftRangeStart, setDraftRangeStart] = useState<Date | null>(null);
  const [draftRangeEnd, setDraftRangeEnd] = useState<Date | null>(null);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(DASHBOARD_DATE_REFERENCE.getFullYear(), DASHBOARD_DATE_REFERENCE.getMonth(), 1),
  );

  const formatMonth = (date: Date) =>
    date.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const formatFullDate = (date: Date) =>
    date.toLocaleDateString(locale, {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  const formatShortDate = (date: Date) =>
    date.toLocaleDateString(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const weekdayLabels = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) =>
        new Date(2026, 9, 4 + index).toLocaleDateString(locale, { weekday: "narrow" }),
      ),
    [locale],
  );

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const leadingDays = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = Array.from({ length: leadingDays }, () => null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewMonth]);

  const presetDate = (preset: DashboardDatePreset) => {
    const reference = new Date(DASHBOARD_DATE_REFERENCE);
    const year = reference.getFullYear();
    const month = reference.getMonth();
    const day = reference.getDate();
    const startOfWeek = new Date(year, month, day - reference.getDay());

    switch (preset) {
      case "today":
        return reference;
      case "yesterday":
        return new Date(year, month, day - 1);
      case "thisWeek":
        return startOfWeek;
      case "lastWeek":
        return new Date(year, month, day - reference.getDay() - 7);
      case "thisMonth":
        return reference;
      case "lastMonth":
        return new Date(year, month - 1, day);
      case "thisYear":
        return new Date(year, 0, day);
      case "lastYear":
        return new Date(year - 1, 0, day);
      case "allTime":
      default:
        return reference;
    }
  };

  const resetDraft = () => {
    setDraftDate(new Date(appliedDate));
    setDraftPreset(appliedPreset);
    setDraftMode("single");
    setDraftRangeStart(null);
    setDraftRangeEnd(null);
    setViewMonth(new Date(appliedDate.getFullYear(), appliedDate.getMonth(), 1));
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) resetDraft();
    setIsOpen(nextOpen);
  };

  const handlePresetSelect = (preset: DashboardDatePreset) => {
    const nextDate = presetDate(preset);
    setDraftPreset(preset);
    setDraftDate(nextDate);
    setDraftMode("single");
    setDraftRangeStart(nextDate);
    setDraftRangeEnd(null);
    setViewMonth(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
  };

  const handleModeChange = (mode: DashboardDateFilterMode) => {
    setDraftMode(mode);
    setDraftPreset(null);
    if (mode === "range") {
      setDraftRangeStart(null);
      setDraftRangeEnd(null);
    }
  };

  const handleDaySelect = (date: Date) => {
    if (draftMode === "single") {
      setDraftDate(date);
      setDraftPreset(null);
      return;
    }

    if (!draftRangeStart || draftRangeEnd) {
      setDraftRangeStart(date);
      setDraftRangeEnd(null);
      return;
    }

    if (date.getTime() < draftRangeStart.getTime()) {
      setDraftRangeStart(date);
      setDraftRangeEnd(null);
      return;
    }

    setDraftRangeEnd(date);
  };

  const stepAppliedMonth = (offset: number) => {
    setAppliedDate((current) => {
      const targetMonth = new Date(current.getFullYear(), current.getMonth() + offset, 1);
      const lastDay = new Date(
        targetMonth.getFullYear(),
        targetMonth.getMonth() + 1,
        0,
      ).getDate();
      return new Date(
        targetMonth.getFullYear(),
        targetMonth.getMonth(),
        Math.min(current.getDate(), lastDay),
      );
    });
    setAppliedPreset(null);
  };

  const stepViewMonth = (offset: number) => {
    setViewMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  const applySelection = () => {
    if (draftMode === "single") {
      setAppliedDate(draftDate);
      setAppliedPreset(draftPreset);
    } else if (draftRangeStart && draftRangeEnd) {
      setAppliedDate(draftRangeEnd);
      setAppliedPreset(null);
    }
    setIsOpen(false);
  };

  const rangeStart = draftRangeStart;
  const rangeEnd = draftRangeEnd;
  const rangeStartTime = rangeStart?.getTime() ?? null;
  const rangeEndTime = rangeEnd?.getTime() ?? null;
  const appliedDateLabel =
    appliedPreset === "thisMonth" ? formatMonth(appliedDate) : formatShortDate(appliedDate);
  const draftSummary =
    draftMode === "single"
      ? formatFullDate(draftDate)
      : `${rangeStart ? formatShortDate(rangeStart) : tr("Start date", "ആരംഭ തീയതി")} – ${
          rangeEnd ? formatShortDate(rangeEnd) : tr("End date", "അവസാന തീയതി")
        }`;

  return (
    <div className="flex h-8 items-center rounded-md border border-border bg-white dark:bg-slate-900 p-0.5 shadow-2xs shrink-0">
      <button
        type="button"
        onClick={() => stepAppliedMonth(-1)}
        aria-label={tr("Previous month", "മുൻ മാസം")}
        title={tr("Previous month", "മുൻ മാസം")}
        className="flex h-7 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
      </button>

      <Sheet open={isOpen} onOpenChange={handleOpenChange}>
        <button
          type="button"
          onClick={() => handleOpenChange(true)}
          className="inline-flex h-7 items-center gap-1.5 rounded-md px-1.5 text-[12px] font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
          title={tr("Select date", "തീയതി തിരഞ്ഞെടുക്കുക")}
        >
          <Calendar className="h-3.5 w-3.5 text-primary" />
          <span className="whitespace-nowrap">{appliedDateLabel}</span>
        </button>

        <SheetContent
          side="right"
          className="flex h-full w-full flex-col gap-0 border-l border-border bg-white dark:bg-slate-900 p-0 sm:max-w-[420px] z-[100]"
        >
          <SheetHeader className="space-y-1 border-b border-slate-100 dark:border-slate-800 px-5 py-4 pr-14 text-left">
            <SheetTitle className="flex items-center gap-2 text-base font-bold text-[#101828] dark:text-white">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{tr("Date filter", "തീയതി ഫിൽട്ടർ")}</span>
            </SheetTitle>
            <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
              {tr(
                "Choose a preset, single date, or date range.",
                "ഒരു പ്രീസെറ്റ്, ഒരു തീയതി അല്ലെങ്കിൽ തീയതി പരിധി തിരഞ്ഞെടുക്കുക.",
              )}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto">
            <div className="px-4 pt-4 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {DASHBOARD_DATE_PRESETS_ROW1.map((preset) => {
                  const isActive = draftPreset === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => handlePresetSelect(preset.key)}
                      className={cn(
                        "rounded-full border px-2.5 py-[3px] text-[10.5px] leading-4 font-semibold transition-colors cursor-pointer",
                        isActive
                          ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                          : "border-[#f2dfca] dark:border-slate-700 bg-[#fffaf3] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-primary/40 hover:bg-orange-50 dark:hover:bg-slate-700",
                      )}
                    >
                      {lang === "ml" ? preset.ml : preset.en}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {DASHBOARD_DATE_PRESETS_ROW2.map((preset) => {
                  const isActive = draftPreset === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => handlePresetSelect(preset.key)}
                      className={cn(
                        "rounded-full border px-2.5 py-[3px] text-[10.5px] leading-4 font-semibold transition-colors cursor-pointer",
                        isActive
                          ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                          : "border-[#f2dfca] dark:border-slate-700 bg-[#fffaf3] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-primary/40 hover:bg-orange-50 dark:hover:bg-slate-700",
                      )}
                    >
                      {lang === "ml" ? preset.ml : preset.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mx-4 mt-3 border-t border-slate-100 dark:border-slate-800" />

            <div className="space-y-1.5 px-4 pt-3">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {tr("Select date", "തീയതി തിരഞ്ഞെടുക്കുക")}
                </span>
                <div className="flex items-center gap-4 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => handleModeChange("single")}
                    className={cn(
                      "border-b-2 pb-0.5 transition-colors cursor-pointer",
                      draftMode === "single"
                        ? "border-primary text-primary font-bold"
                        : "border-transparent text-slate-500 dark:text-slate-400 hover:text-foreground",
                    )}
                  >
                    {tr("Single Date", "ഒരു തീയതി")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange("range")}
                    className={cn(
                      "border-b-2 pb-0.5 transition-colors cursor-pointer",
                      draftMode === "range"
                        ? "border-primary text-primary font-bold"
                        : "border-transparent text-slate-500 dark:text-slate-400 hover:text-foreground",
                    )}
                  >
                    {tr("Date Range", "തീയതി പരിധി")}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-4 pt-3 pb-2">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-2xs">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[15px] font-bold tracking-tight text-[#101828] dark:text-white">
                    {formatMonth(viewMonth)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepViewMonth(-1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground transition-colors cursor-pointer"
                      aria-label={tr("Previous month", "മുൻ മാസം")}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepViewMonth(1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground transition-colors cursor-pointer"
                      aria-label={tr("Next month", "അടുത്ത മാസം")}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-y-1 text-center">
                  {weekdayLabels.map((label, index) => (
                    <span
                      key={`${label}-${index}`}
                      className="pb-1 text-[10px] font-bold uppercase text-slate-400 dark:text-slate-400"
                    >
                      {label}
                    </span>
                  ))}

                  {calendarDays.map((day, index) => {
                    if (!day) return <span key={`empty-${index}`} className="h-10" />;

                    const dayTime = day.getTime();
                    const isSelected =
                      draftMode === "single"
                        ? isSameDashboardDate(day, draftDate)
                        : isSameDashboardDate(day, rangeStart) || isSameDashboardDate(day, rangeEnd);
                    const isInRange =
                      draftMode === "range" &&
                      rangeStartTime !== null &&
                      rangeEndTime !== null &&
                      dayTime > Math.min(rangeStartTime, rangeEndTime) &&
                      dayTime < Math.max(rangeStartTime, rangeEndTime);

                    return (
                      <div key={day.toISOString()} className="flex h-[34px] items-center justify-center">
                        <button
                          type="button"
                          onClick={() => handleDaySelect(day)}
                          aria-label={formatFullDate(day)}
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-semibold transition-colors cursor-pointer",
                            isSelected
                              ? "bg-primary text-primary-foreground shadow-sm"
                              : isInRange
                                ? "bg-orange-50 dark:bg-orange-950/40 text-primary dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/60"
                                : "text-[#344054] dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-800 hover:text-primary dark:hover:text-primary",
                          )}
                        >
                          {day.getDate()}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <SheetFooter className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
            <div className="mr-auto text-xs font-normal text-slate-600 dark:text-slate-400">
              {draftSummary}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {tr("Cancel", "റദ്ദാക്കുക")}
              </button>
              <button
                type="button"
                onClick={applySelection}
                disabled={draftMode === "range" && (!rangeStart || !rangeEnd)}
                className="inline-flex h-8 min-w-16 items-center justify-center rounded-lg bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
              >
                {tr("Done", "പൂർത്തിയായി")}
              </button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <button
        type="button"
        onClick={() => stepAppliedMonth(1)}
        aria-label={tr("Next month", "അടുത്ത മാസം")}
        title={tr("Next month", "അടുത്ത മാസം")}
        className="flex h-7 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      >
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

type AppLocationLevel =
  | "state"
  | "region"
  | "org_district"
  | "mandalam"
  | "area"
  | "local_body"
  | "ward"
  | "booth";

function DrawerSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const selectedOpt = options.find((o) => o.value === value) ?? options[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "w-full h-9 px-3 rounded-lg border bg-white dark:bg-slate-900 flex items-center justify-between gap-2 text-xs font-semibold text-foreground shadow-2xs transition-colors cursor-pointer text-left",
            open
              ? "border-[#FF6900] ring-2 ring-[#FF6900]/15"
              : "border-border hover:border-slate-300 dark:hover:border-slate-700"
          )}
        >
          <span className="truncate">{selectedOpt?.label ?? ""}</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200",
              open && "rotate-180 text-[#FF6900]"
            )}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={4}
        className="w-[var(--radix-popover-trigger-width)] p-1.5 bg-white dark:bg-slate-900 border border-border rounded-xl shadow-xl z-50 max-h-64 overflow-y-auto space-y-0.5"
      >
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={cn(
                "w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer",
                isSelected
                  ? "bg-slate-100 dark:bg-slate-800 text-[#FF6900] font-bold"
                  : "text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800/60"
              )}
            >
              <span className="truncate">{opt.label}</span>
              {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#FF6900]" />}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}

export function AdminDashboard() {
  const { lang, setLang } = useLang();
  const navigate = useNavigate();
  const [currentRole, setCurrentRole] = useState<UserRole>("STATE_ADMIN");
  const [period, setPeriod] = useState("30d");
  const [dashboardDate, setDashboardDate] = useState<Date>(new Date(2026, 9, 1));

  // Dashboard Filter State
  const [isDashboardFilterOpen, setIsDashboardFilterOpen] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<"location" | "view" | "scheme">("location");

  // Applied Filter State
  const [locationLevel, setLocationLevel] = useState<AppLocationLevel>("state");
  const [regionFilter, setRegionFilter] = useState("all");
  const [orgDistrictFilter, setOrgDistrictFilter] = useState("all");
  const [mandalamFilter, setMandalamFilter] = useState("all");
  const [areaFilter, setAreaFilter] = useState("all");
  const [localBodyFilter, setLocalBodyFilter] = useState("all");
  const [wardFilter, setWardFilter] = useState("all");
  const [boothFilter, setBoothFilter] = useState("all");
  const [viewScope, setViewScope] = useState<"my_view" | "team">("my_view");
  const [viewDesignation, setViewDesignation] = useState("all");
  const [viewOfficers, setViewOfficers] = useState<string[]>([]);
  const [schemeDepartment, setSchemeDepartment] = useState("all");
  const [schemeCategory, setSchemeCategory] = useState("all");
  const [schemeIdFilters, setSchemeIdFilters] = useState<string[]>([]);

  // Draft Filter State
  const [draftLocationLevel, setDraftLocationLevel] = useState<AppLocationLevel>("state");
  const [draftRegionFilter, setDraftRegionFilter] = useState("all");
  const [draftOrgDistrictFilter, setDraftOrgDistrictFilter] = useState("all");
  const [draftMandalamFilter, setDraftMandalamFilter] = useState("all");
  const [draftAreaFilter, setDraftAreaFilter] = useState("all");
  const [draftLocalBodyFilter, setDraftLocalBodyFilter] = useState("all");
  const [draftWardFilter, setDraftWardFilter] = useState("all");
  const [draftBoothFilter, setDraftBoothFilter] = useState("all");
  const [draftViewScope, setDraftViewScope] = useState<"my_view" | "team">("my_view");
  const [draftViewDesignation, setDraftViewDesignation] = useState("all");
  const [draftViewOfficers, setDraftViewOfficers] = useState<string[]>([]);
  const [draftSchemeDepartment, setDraftSchemeDepartment] = useState("all");
  const [draftSchemeCategory, setDraftSchemeCategory] = useState("all");
  const [draftSchemeIdFilters, setDraftSchemeIdFilters] = useState<string[]>([]);

  // Search states inside filter drawer
  const [teamMemberSearchOpen, setTeamMemberSearchOpen] = useState(false);
  const [teamMemberSearchQuery, setTeamMemberSearchQuery] = useState("");
  const [schemeSearchOpen, setSchemeSearchOpen] = useState(false);
  const [schemeSearchQuery, setSchemeSearchQuery] = useState("");

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (locationLevel !== "state") count++;
    if (regionFilter !== "all") count++;
    if (orgDistrictFilter !== "all") count++;
    if (mandalamFilter !== "all") count++;
    if (areaFilter !== "all") count++;
    if (localBodyFilter !== "all") count++;
    if (wardFilter !== "all") count++;
    if (boothFilter !== "all") count++;
    if (viewScope !== "my_view") count++;
    if (viewDesignation !== "all") count++;
    if (viewOfficers.length > 0) count++;
    if (schemeDepartment !== "all") count++;
    if (schemeCategory !== "all") count++;
    if (schemeIdFilters.length > 0) count++;
    return count;
  }, [
    locationLevel,
    regionFilter,
    orgDistrictFilter,
    mandalamFilter,
    areaFilter,
    localBodyFilter,
    wardFilter,
    boothFilter,
    viewScope,
    viewDesignation,
    viewOfficers,
    schemeDepartment,
    schemeCategory,
    schemeIdFilters,
  ]);

  const openDashboardFilter = (tab: "location" | "view" | "scheme" = "location") => {
    setDraftLocationLevel(locationLevel);
    setDraftRegionFilter(regionFilter);
    setDraftOrgDistrictFilter(orgDistrictFilter);
    setDraftMandalamFilter(mandalamFilter);
    setDraftAreaFilter(areaFilter);
    setDraftLocalBodyFilter(localBodyFilter);
    setDraftWardFilter(wardFilter);
    setDraftBoothFilter(boothFilter);
    setDraftViewScope(viewScope);
    setDraftViewDesignation(viewDesignation);
    setDraftViewOfficers([...viewOfficers]);
    setDraftSchemeDepartment(schemeDepartment);
    setDraftSchemeCategory(schemeCategory);
    setDraftSchemeIdFilters([...schemeIdFilters]);
    setActiveFilterTab(tab);
    setTeamMemberSearchOpen(false);
    setTeamMemberSearchQuery("");
    setSchemeSearchOpen(false);
    setSchemeSearchQuery("");
    setIsDashboardFilterOpen(true);
  };

  const resetDraftFilters = () => {
    setDraftLocationLevel("state");
    setDraftRegionFilter("all");
    setDraftOrgDistrictFilter("all");
    setDraftMandalamFilter("all");
    setDraftAreaFilter("all");
    setDraftLocalBodyFilter("all");
    setDraftWardFilter("all");
    setDraftBoothFilter("all");
    setDraftViewScope("my_view");
    setDraftViewDesignation("all");
    setDraftViewOfficers([]);
    setDraftSchemeDepartment("all");
    setDraftSchemeCategory("all");
    setDraftSchemeIdFilters([]);
    setTeamMemberSearchQuery("");
    setSchemeSearchQuery("");
  };

  const applyDashboardFilter = () => {
    setLocationLevel(draftLocationLevel);
    setRegionFilter(draftRegionFilter);
    setOrgDistrictFilter(draftOrgDistrictFilter);
    setMandalamFilter(draftMandalamFilter);
    setAreaFilter(draftAreaFilter);
    setLocalBodyFilter(draftLocalBodyFilter);
    setWardFilter(draftWardFilter);
    setBoothFilter(draftBoothFilter);
    setViewScope(draftViewScope);
    setViewDesignation(draftViewDesignation);
    setViewOfficers([...draftViewOfficers]);
    setSchemeDepartment(draftSchemeDepartment);
    setSchemeCategory(draftSchemeCategory);
    setSchemeIdFilters([...draftSchemeIdFilters]);
    setIsDashboardFilterOpen(false);
  };

  const clearAllFilters = () => {
    setLocationLevel("state");
    setRegionFilter("all");
    setOrgDistrictFilter("all");
    setMandalamFilter("all");
    setAreaFilter("all");
    setLocalBodyFilter("all");
    setWardFilter("all");
    setBoothFilter("all");
    setViewScope("my_view");
    setViewDesignation("all");
    setViewOfficers([]);
    setSchemeDepartment("all");
    setSchemeCategory("all");
    setSchemeIdFilters([]);
  };

  const activeFilterChips = useMemo(() => {
    const chips: Array<{
      id: string;
      label: string;
      tab: "location" | "view" | "scheme";
      onRemove: () => void;
    }> = [];

    if (locationLevel !== "state") {
      const locLabel = locationLevel === "region" ? `Region: ${regionFilter}`
        : locationLevel === "org_district" ? `District: ${orgDistrictFilter}`
        : locationLevel === "mandalam" ? `Mandalam: ${mandalamFilter}`
        : locationLevel === "area" ? `Area: ${areaFilter}`
        : locationLevel === "local_body" ? `Local Body: ${localBodyFilter}`
        : locationLevel === "ward" ? `Ward: ${wardFilter}`
        : `Booth: ${boothFilter}`;
      
      chips.push({
        id: "location",
        label: locLabel,
        tab: "location",
        onRemove: () => {
          setLocationLevel("state");
          setRegionFilter("all");
          setOrgDistrictFilter("all");
          setMandalamFilter("all");
          setAreaFilter("all");
          setLocalBodyFilter("all");
          setWardFilter("all");
          setBoothFilter("all");
        },
      });
    }

    if (viewScope !== "my_view" || viewDesignation !== "all" || viewOfficers.length > 0) {
      const viewLabel = viewScope === "team"
        ? viewOfficers.length > 0 ? `Team (${viewOfficers.length})` : "Team View"
        : "My View";
      chips.push({
        id: "view",
        label: viewLabel,
        tab: "view",
        onRemove: () => {
          setViewScope("my_view");
          setViewDesignation("all");
          setViewOfficers([]);
        },
      });
    }

    if (schemeDepartment !== "all") {
      chips.push({
        id: "dept",
        label: `Dept: ${schemeDepartment}`,
        tab: "scheme",
        onRemove: () => setSchemeDepartment("all"),
      });
    }

    if (schemeCategory !== "all") {
      chips.push({
        id: "category",
        label: `Category: ${schemeCategory}`,
        tab: "scheme",
        onRemove: () => setSchemeCategory("all"),
      });
    }

    if (schemeIdFilters.length > 0) {
      chips.push({
        id: "schemes",
        label: `Schemes (${schemeIdFilters.length})`,
        tab: "scheme",
        onRemove: () => setSchemeIdFilters([]),
      });
    }

    return chips;
  }, [
    locationLevel,
    regionFilter,
    orgDistrictFilter,
    mandalamFilter,
    areaFilter,
    localBodyFilter,
    wardFilter,
    boothFilter,
    viewScope,
    viewDesignation,
    viewOfficers,
    schemeDepartment,
    schemeCategory,
    schemeIdFilters,
  ]);

  const reviewerDesignations = desktopApplicantCreatorDesignations;
  const availableCreatedBys = useMemo(
    () => Array.from(new Set(Object.keys(reviewerDesignations))).sort(),
    [reviewerDesignations]
  );

  const availableDepartmentsList = useMemo(
    () => Array.from(new Set(schemes.map((s) => s.ministry.en))).sort(),
    []
  );

  const filteredSchemeOptions = useMemo(() => {
    return schemes.filter((s) => {
      if (draftSchemeDepartment !== "all" && s.ministry.en !== draftSchemeDepartment) return false;
      if (draftSchemeCategory !== "all" && s.category !== draftSchemeCategory) return false;
      return true;
    });
  }, [draftSchemeDepartment, draftSchemeCategory]);

  const orgDistMatchesRecord = (orgDistId: string, record: any) => {
    const od = organisationalDistricts.find((o) => o.id === orgDistId);
    if (!od) return true;
    const odLower = od.en.toLowerCase();
    const recDist = (record.districtEn || record.orgDistrict || "").toLowerCase();
    if (odLower.includes(recDist) || recDist.includes(odLower)) return true;
    return false;
  };

  const draftLocationRecords = useMemo(() => {
    return adminApplications.filter((rec) => {
      if (draftOrgDistrictFilter !== "all" && !orgDistMatchesRecord(draftOrgDistrictFilter, rec)) return false;
      return true;
    });
  }, [draftOrgDistrictFilter]);

  const availableMandalamsForDraft = useMemo(() => {
    return Array.from(new Set(draftLocationRecords.map((r: any) => r.mandalamEn).filter(Boolean))).sort() as string[];
  }, [draftLocationRecords]);

  const availableAreasForDraft = useMemo(() => {
    return Array.from(
      new Set(
        draftLocationRecords
          .filter((r: any) => draftMandalamFilter === "all" || r.mandalamEn === draftMandalamFilter)
          .map((r: any) => r.area)
          .filter(Boolean)
      )
    ).sort() as string[];
  }, [draftLocationRecords, draftMandalamFilter]);

  const availableLocalBodiesForDraft = useMemo(() => {
    return Array.from(
      new Set(
        draftLocationRecords
          .filter(
            (r: any) =>
              (draftMandalamFilter === "all" || r.mandalamEn === draftMandalamFilter) &&
              (draftAreaFilter === "all" || r.area === draftAreaFilter)
          )
          .map((r: any) => r.localBodyEn)
          .filter(Boolean)
      )
    ).sort() as string[];
  }, [draftLocationRecords, draftMandalamFilter, draftAreaFilter]);

  const availableWardsForDraft = useMemo(() => {
    return Array.from(
      new Set(
        draftLocationRecords
          .filter(
            (r: any) =>
              (draftMandalamFilter === "all" || r.mandalamEn === draftMandalamFilter) &&
              (draftAreaFilter === "all" || r.area === draftAreaFilter) &&
              (draftLocalBodyFilter === "all" || r.localBodyEn === draftLocalBodyFilter)
          )
          .map((r: any) => r.wardEn)
          .filter(Boolean)
      )
    ).sort() as string[];
  }, [draftLocationRecords, draftMandalamFilter, draftAreaFilter, draftLocalBodyFilter]);

  const availableBoothsForDraft = useMemo(() => {
    return ["Booth 101", "Booth 102", "Booth 103", "Booth 104", "Booth 105"];
  }, []);

  const handleStepMonth = (direction: -1 | 1) => {
    setDashboardDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  };

  const formatDashboardMonth = (date: Date, language: "en" | "ml") => {
    const monthNamesEn = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const monthNamesMl = [
      "ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ", "മേയ്", "ജൂൺ",
      "ജൂലൈ", "ഓഗസ്റ്റ്", "സെപ്റ്റംബർ", "ഒക്ടോബർ", "നവംബർ", "ഡിസംബർ"
    ];
    const monthStr = language === "ml" ? monthNamesMl[date.getMonth()] : monthNamesEn[date.getMonth()];
    return `${monthStr} ${date.getFullYear()}`;
  };
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [beneficiaryTab, setBeneficiaryTab] = useState<"district" | "recent">("district");

  // Mobile App Preview State
  const [mobileTab, setMobileTab] = useState<AdminMobileTab>("overview");
  const [isMobileFrameActive, setIsMobileFrameActive] = useState(false);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);

  const handleMobileTabChange = (tab: AdminMobileTab) => {
    setMobileTab(tab);
    if ((tab as string) === "users" || tab === "schemes" || tab === "applications") {
      setIsMobileModalOpen(true);
    }
  };

  const quickActions = [
    {
      id: "create-application",
      label: lang === "ml" ? "അപേക്ഷ സൃഷ്ടിക്കുക" : "Create Application",
      description: lang === "ml" ? "പുതിയ അപേക്ഷ രേഖപ്പെടുത്തുക" : "Submit a new citizen application",
      icon: FileText,
      onSelect: () => navigate({ to: "/admin/applications/new" }),
    },
    {
      id: "create-user",
      label: lang === "ml" ? "ഉപയോക്താവിനെ സൃഷ്ടിക്കുക" : "Create User",
      description: lang === "ml" ? "പുതിയ അഡ്മിൻ അല്ലെങ്കിൽ ടീം അംഗം" : "Add a new user account",
      icon: UserPlus,
      onSelect: () => navigate({ to: "/admin/settings/new-user", search: { editUserId: undefined } }),
    },
    {
      id: "create-role",
      label: lang === "ml" ? "റോൾ സൃഷ്ടിക്കുക" : "Create Role",
      description: lang === "ml" ? "പുതിയ അനുമതി റോൾ നിർവചിക്കുക" : "Define a new access role",
      icon: ShieldCheck,
      onSelect: () => navigate({ to: "/admin/settings/new-role", search: { editRoleId: undefined, returnTo: "/admin" } }),
    },
    {
      id: "create-designations",
      label: lang === "ml" ? "തസ്തിക സൃഷ്ടിക്കുക" : "Create Designations",
      description: lang === "ml" ? "പുതിയ ഓർഗനൈസേഷൻ തസ്തിക ചേർക്കുക" : "Add a new designation",
      icon: Award,
      onSelect: () =>
        navigate({
          to: "/admin/settings",
          search: { tab: "designations", mode: undefined, openCreate: "true", returnTo: "/admin" },
        }),
    },
  ];

  return (
    <div className="space-y-5 pb-12 text-foreground [font-family:'Instrument_Sans',sans-serif]">
      {/* Top Header & Executive KPI Section Wrapper */}
      <div className="space-y-3">
        {/* Top Header Row with Title & Period / Quick Action Controls */}
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-0.5 max-w-2xl">
            <h1 className="font-display text-[19px] sm:text-[20px] font-bold text-foreground flex items-center gap-2">
              <span>{lang === "ml" ? "തിരികെ സ്വാഗതം ജയസൂര്യ!" : "Welcome Back Jayasurya!"}</span>
              <span className="inline-block text-[19px] sm:text-[20px] animate-bounce hover:scale-125 transition-transform duration-300 cursor-pointer">🪷</span>
            </h1>
          </div>

          {/* Period & Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-start lg:self-center">
            {/* Date Filter */}
            <DashboardDateFilter lang={lang} />

            {/* Filter & Sort Dashboard Button */}
            <button
              type="button"
              onClick={() => openDashboardFilter("location")}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 bg-white dark:bg-slate-900 text-foreground hover:bg-muted",
                activeFilterCount > 0
                  ? "border-[#FF6900] bg-[#FF6900]/10 text-[#FF6900] font-bold"
                  : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-muted"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF6900]" />
              <span>{lang === "ml" ? "ഫിൽട്ടർ" : "Filter"}</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-[#FF6900] text-[10px] font-bold text-white leading-none">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Filter & Sort Dashboard Drawer Sheet */}
            <Sheet open={isDashboardFilterOpen} onOpenChange={setIsDashboardFilterOpen}>
              <SheetContent
                side="right"
                hideCloseButton
                className="w-full sm:w-[600px] sm:max-w-[600px] flex flex-col h-full p-0 gap-0 bg-white dark:bg-slate-900 border-l border-border z-50"
              >
                {/* Fixed Header */}
                <SheetHeader className="px-5 py-4 border-b border-border bg-white dark:bg-slate-900 flex flex-row items-center justify-between space-y-0 shrink-0">
                  <SheetTitle className="text-base font-extrabold text-foreground flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[#FF6900] shrink-0" />
                    <span>
                      {lang === "ml"
                        ? "ഡാഷ്‌ബോർഡ് ഫിൽട്ടറും ക്രമീകരണവും"
                        : "Filter & Sort Dashboard"}
                    </span>
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    {lang === "ml"
                      ? "ഡാഷ്‌ബോർഡ് ഡാറ്റ ഫിൽട്ടർ ചെയ്യുകയും ക്രമീകരിക്കുകയും ചെയ്യുക."
                      : "Filter and sort dashboard data."}
                  </SheetDescription>
                  <button
                    type="button"
                    onClick={() => setIsDashboardFilterOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
                    aria-label={lang === "ml" ? "അടയ്ക്കുക" : "Close"}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </SheetHeader>

                {/* Main 2-Column Area */}
                <div className="flex-1 flex min-h-0 overflow-hidden">
                  {/* Left-Side Category Navigation (33%) - Location, View, Scheme ONLY */}
                  <nav
                    aria-label="Dashboard filter categories"
                    className="w-[33%] bg-slate-50 dark:bg-slate-800/40 border-r border-border flex flex-col shrink-0"
                  >
                    {(
                      [
                        { id: "location", label: lang === "ml" ? "സ്ഥലം" : "Location", icon: MapPin },
                        { id: "view", label: lang === "ml" ? "കാഴ്ച" : "View", icon: Eye },
                        { id: "scheme", label: lang === "ml" ? "പദ്ധതി" : "Scheme", icon: FileText },
                      ] as const
                    ).map((tab) => {
                      const IconComponent = tab.icon;
                      const isActive = activeFilterTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveFilterTab(tab.id)}
                          className={cn(
                            "w-full text-left px-4 py-3.5 border-b border-border/60 transition-colors cursor-pointer flex items-center gap-2.5 border-l-4",
                            isActive
                              ? "bg-white dark:bg-slate-900 border-l-[#FF6900] font-bold text-[#FF6900]"
                              : "border-l-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 font-semibold"
                          )}
                        >
                          <IconComponent
                            className={cn(
                              "h-4 w-4 shrink-0",
                              isActive ? "text-[#FF6900]" : "text-slate-400 dark:text-slate-500"
                            )}
                          />
                          <span className="text-xs truncate">{tab.label}</span>
                        </button>
                      );
                    })}
                  </nav>

                  {/* Right-Side Configuration Panel (67%, independently scrollable) */}
                  <div className="w-[67%] flex-1 overflow-y-auto p-5 space-y-4 min-h-0 bg-white dark:bg-slate-900">
                    {/* Location Tab */}
                    {activeFilterTab === "location" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {lang === "ml" ? "ലൊക്കേഷൻ ലെവൽ തിരഞ്ഞെടുക്കുക" : "Select Location Level"}
                          </label>
                          <DrawerSelect
                            value={draftLocationLevel}
                            onChange={(val) => {
                              const nextLevel = val as AppLocationLevel;
                              setDraftLocationLevel(nextLevel);
                              if (nextLevel !== "region") setDraftRegionFilter("all");
                              if (nextLevel === "state" || nextLevel === "region") setDraftOrgDistrictFilter("all");
                              if (["state", "region", "org_district"].includes(nextLevel)) setDraftMandalamFilter("all");
                              if (["state", "region", "org_district", "mandalam"].includes(nextLevel)) setDraftAreaFilter("all");
                              if (["state", "region", "org_district", "mandalam", "area"].includes(nextLevel)) setDraftLocalBodyFilter("all");
                              if (["state", "region", "org_district", "mandalam", "area", "local_body"].includes(nextLevel)) setDraftWardFilter("all");
                              if (nextLevel !== "booth") setDraftBoothFilter("all");
                            }}
                            options={[
                              { value: "state", label: lang === "ml" ? "സംസ്ഥാനം" : "State" },
                              { value: "region", label: lang === "ml" ? "മേഖല" : "Region" },
                              { value: "org_district", label: lang === "ml" ? "സംഘടനാ ജില്ല" : "Organisational District" },
                              { value: "mandalam", label: lang === "ml" ? "അസംബ്ലി മണ്ഡലം" : "Assembly Mandalam" },
                              { value: "area", label: lang === "ml" ? "ഏരിയ" : "Area" },
                              { value: "local_body", label: lang === "ml" ? "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം" : "Local Body" },
                              { value: "ward", label: lang === "ml" ? "വാർഡ്" : "Ward" },
                              { value: "booth", label: lang === "ml" ? "ബൂത്ത്" : "Booth" },
                            ]}
                          />
                        </div>

                        {/* Region dropdown */}
                        {draftLocationLevel === "region" && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {lang === "ml" ? "മേഖല" : "Region"}
                            </label>
                            <DrawerSelect
                              value={draftRegionFilter}
                              onChange={setDraftRegionFilter}
                              options={[
                                { value: "all", label: lang === "ml" ? "എല്ലാ മേഖലകളും" : "All Regions" },
                                ...regions.map((r) => ({ value: r.id, label: lang === "ml" ? r.ml : r.en })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Organisational District dropdown */}
                        {["org_district", "mandalam", "area", "local_body", "ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {lang === "ml" ? "സംഘടനാ ജില്ല" : "Organisational District"}
                            </label>
                            <DrawerSelect
                              value={draftOrgDistrictFilter}
                              onChange={(val) => {
                                setDraftOrgDistrictFilter(val);
                                setDraftMandalamFilter("all");
                                setDraftAreaFilter("all");
                                setDraftLocalBodyFilter("all");
                                setDraftWardFilter("all");
                                setDraftBoothFilter("all");
                              }}
                              options={[
                                { value: "all", label: lang === "ml" ? "എല്ലാ സംഘടനാ ജില്ലകളും" : "All Organisational Districts" },
                                ...organisationalDistricts.map((od) => ({
                                  value: od.id,
                                  label: lang === "ml" ? od.ml : od.en,
                                })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Assembly Mandalam dropdown */}
                        {["mandalam", "area", "local_body", "ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {lang === "ml" ? "അസംബ്ലി മണ്ഡലം" : "Assembly Mandalam"}
                            </label>
                            <DrawerSelect
                              value={draftMandalamFilter}
                              onChange={(val) => {
                                setDraftMandalamFilter(val);
                                setDraftAreaFilter("all");
                                setDraftLocalBodyFilter("all");
                                setDraftWardFilter("all");
                                setDraftBoothFilter("all");
                              }}
                              options={[
                                { value: "all", label: lang === "ml" ? "എല്ലാ മണ്ഡലങ്ങളും" : "All Mandalams" },
                                ...availableMandalamsForDraft.map((m) => ({ value: m, label: m })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Area dropdown */}
                        {["area", "local_body", "ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {lang === "ml" ? "ഏരിയ" : "Area"}
                            </label>
                            <DrawerSelect
                              value={draftAreaFilter}
                              onChange={(val) => {
                                setDraftAreaFilter(val);
                                setDraftLocalBodyFilter("all");
                                setDraftWardFilter("all");
                                setDraftBoothFilter("all");
                              }}
                              options={[
                                { value: "all", label: lang === "ml" ? "എല്ലാ ഏരിയകളും" : "All Areas" },
                                ...availableAreasForDraft.map((a) => ({ value: a, label: a })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Local Body dropdown */}
                        {["local_body", "ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {lang === "ml" ? "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം" : "Local Body"}
                            </label>
                            <DrawerSelect
                              value={draftLocalBodyFilter}
                              onChange={(val) => {
                                setDraftLocalBodyFilter(val);
                                setDraftWardFilter("all");
                                setDraftBoothFilter("all");
                              }}
                              options={[
                                { value: "all", label: lang === "ml" ? "എല്ലാ തദ്ദേശ സ്ഥാപനങ്ങളും" : "All Local Bodies" },
                                ...availableLocalBodiesForDraft.map((lb) => ({ value: lb, label: lb })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Ward dropdown */}
                        {["ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {lang === "ml" ? "വാർഡ്" : "Ward"}
                            </label>
                            <DrawerSelect
                              value={draftWardFilter}
                              onChange={(val) => {
                                setDraftWardFilter(val);
                                setDraftBoothFilter("all");
                              }}
                              options={[
                                { value: "all", label: lang === "ml" ? "എല്ലാ വാർഡുകളും" : "All Wards" },
                                ...availableWardsForDraft.map((w) => ({ value: w, label: w })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Booth dropdown */}
                        {draftLocationLevel === "booth" && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {lang === "ml" ? "ബൂത്ത്" : "Booth"}
                            </label>
                            <DrawerSelect
                              value={draftBoothFilter}
                              onChange={setDraftBoothFilter}
                              options={[
                                { value: "all", label: lang === "ml" ? "എല്ലാ ബൂത്തുകളും" : "All Booths" },
                                ...availableBoothsForDraft.map((b) => ({ value: b, label: b })),
                              ]}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* View Tab */}
                    {activeFilterTab === "view" && (
                      <div className="space-y-5">
                        <div className="space-y-2">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {lang === "ml" ? "കാഴ്ച തിരഞ്ഞെടുക്കുക" : "Select View"}
                          </label>
                          <div role="radiogroup" className="grid grid-cols-2 gap-2">
                            {(
                              [
                                { id: "my_view", label: lang === "ml" ? "എന്റെ കാഴ്ച" : "My View" },
                                { id: "team", label: lang === "ml" ? "ടീം" : "Team" },
                              ] as const
                            ).map((opt) => {
                              const isSelected = draftViewScope === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={isSelected}
                                  onClick={() => {
                                    setDraftViewScope(opt.id);
                                    if (opt.id === "my_view") {
                                      setDraftViewDesignation("all");
                                      setDraftViewOfficers([]);
                                    }
                                  }}
                                  className={cn(
                                    "flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left transition-all cursor-pointer",
                                    isSelected
                                      ? "border-[#FF6900] bg-white dark:bg-slate-900 text-[#FF6900] dark:text-orange-400 font-extrabold"
                                      : "border-border bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                  )}
                                >
                                  <span className="text-xs truncate">{opt.label}</span>
                                  {isSelected ? (
                                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#FF6900] bg-[#FF6900]">
                                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                    </span>
                                  ) : (
                                    <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {draftViewScope === "team" && (() => {
                          const allDesignations = Array.from(new Set(Object.values(reviewerDesignations))).sort();
                          const membersForDesignation = availableCreatedBys.filter(
                            (officer) =>
                              draftViewDesignation === "all" ||
                              reviewerDesignations[officer] === draftViewDesignation
                          );
                          const visibleMembers = teamMemberSearchQuery.trim()
                            ? membersForDesignation.filter(
                                (officer) =>
                                  officer.toLowerCase().includes(teamMemberSearchQuery.toLowerCase()) ||
                                  (reviewerDesignations[officer] || "").toLowerCase().includes(teamMemberSearchQuery.toLowerCase())
                              )
                            : membersForDesignation;
                          const allSelected =
                            visibleMembers.length > 0 &&
                            visibleMembers.every((m) => draftViewOfficers.includes(m));

                          return (
                            <div className="space-y-4 pt-3 border-t border-border">
                              <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {lang === "ml" ? "പദവി തിരഞ്ഞെടുക്കുക" : "Select Designation"}
                                </label>
                                <DrawerSelect
                                  value={draftViewDesignation}
                                  onChange={(val) => {
                                    setDraftViewDesignation(val);
                                    setDraftViewOfficers([]);
                                  }}
                                  options={[
                                    { value: "all", label: lang === "ml" ? "എല്ലാ പദവികളും" : "All Designations" },
                                    ...allDesignations.map((desig) => ({ value: desig, label: desig })),
                                  ]}
                                />
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                    {lang === "ml" ? "ഉപയോക്താവിനെ / ടീം അംഗത്തെ തിരഞ്ഞെടുക്കുക" : "Select User / Team Member"}
                                  </label>
                                  <span className="text-[11px] font-semibold text-muted-foreground">
                                    {draftViewOfficers.length === 0
                                      ? lang === "ml" ? "എല്ലാം" : "All"
                                      : `${draftViewOfficers.length}/${membersForDesignation.length}`}
                                  </span>
                                </div>

                                <div className="rounded-lg border border-border divide-y divide-border/60 bg-white dark:bg-slate-900 max-h-[660px] overflow-y-auto">
                                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-border/60">
                                    {teamMemberSearchOpen ? (
                                      <div className="flex items-center gap-2 flex-1 min-w-0">
                                        <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                        <input
                                          type="text"
                                          value={teamMemberSearchQuery}
                                          onChange={(e) => setTeamMemberSearchQuery(e.target.value)}
                                          placeholder={lang === "ml" ? "ടീം അംഗത്തെ തിരയുക..." : "Search team member..."}
                                          autoFocus
                                          className="flex-1 min-w-0 h-7 text-xs bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setTeamMemberSearchQuery("");
                                            setTeamMemberSearchOpen(false);
                                          }}
                                          className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                                          aria-label={lang === "ml" ? "തിരയൽ റദ്ദാക്കുക" : "Cancel search"}
                                        >
                                          <X className="h-3.5 w-3.5" />
                                        </button>
                                      </div>
                                    ) : (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (allSelected) {
                                              setDraftViewOfficers([]);
                                            } else {
                                              setDraftViewOfficers([...visibleMembers]);
                                            }
                                          }}
                                          className={cn(
                                            "flex-1 text-left text-xs py-0.5 cursor-pointer",
                                            allSelected || draftViewOfficers.length === 0
                                              ? "text-[#FF6900] dark:text-orange-400 font-bold"
                                              : "text-foreground font-semibold"
                                          )}
                                        >
                                          {lang === "ml" ? "എല്ലാം തിരഞ്ഞെടുക്കുക" : "Select All"}
                                        </button>
                                        <div className="flex items-center gap-2 shrink-0">
                                          <button
                                            type="button"
                                            onClick={() => setTeamMemberSearchOpen(true)}
                                            className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                                            aria-label={lang === "ml" ? "ടീം അംഗങ്ങളെ തിരയുക" : "Search team members"}
                                          >
                                            <Search className="h-3.5 w-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (allSelected) {
                                                setDraftViewOfficers([]);
                                              } else {
                                                setDraftViewOfficers([...visibleMembers]);
                                              }
                                            }}
                                            className={cn(
                                              "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer",
                                              allSelected
                                                ? "border-[#FF6900] bg-[#FF6900] text-white"
                                                : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                                            )}
                                            aria-label={lang === "ml" ? "എല്ലാം തിരഞ്ഞെടുക്കുക" : "Select All"}
                                          >
                                            {allSelected && <Check className="h-3 w-3 stroke-[3]" />}
                                          </button>
                                        </div>
                                      </>
                                    )}
                                  </div>

                                  {visibleMembers.length === 0 ? (
                                    <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                                      {lang === "ml" ? "പൊരുത്തപ്പെടുന്ന ടീം അംഗങ്ങളില്ല" : "No matching team members"}
                                    </div>
                                  ) : (
                                    visibleMembers.map((officer) => {
                                      const isChecked = draftViewOfficers.includes(officer);
                                      return (
                                        <button
                                          key={officer}
                                          type="button"
                                          onClick={() => {
                                            if (isChecked) {
                                              setDraftViewOfficers(draftViewOfficers.filter((m) => m !== officer));
                                            } else {
                                              setDraftViewOfficers([...draftViewOfficers, officer]);
                                            }
                                          }}
                                          className={cn(
                                            "w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer bg-white dark:bg-slate-900",
                                            isChecked
                                              ? "text-[#FF6900] dark:text-orange-400 font-bold"
                                              : "hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200 font-medium"
                                          )}
                                        >
                                          <span className="flex items-center gap-2.5 min-w-0 pr-2">
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                              <User className="h-3.5 w-3.5" />
                                            </span>
                                            <span className="min-w-0">
                                              <span className="text-xs block truncate">{officer}</span>
                                              {reviewerDesignations[officer] && (
                                                <span className="text-[10px] text-muted-foreground block truncate">
                                                  {reviewerDesignations[officer]}
                                                </span>
                                              )}
                                            </span>
                                          </span>
                                          <span
                                            className={cn(
                                              "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                                              isChecked
                                                ? "border-[#FF6900] bg-[#FF6900] text-white"
                                                : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                                            )}
                                          >
                                            {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                                          </span>
                                        </button>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* Scheme Tab */}
                    {activeFilterTab === "scheme" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {lang === "ml" ? "വകുപ്പ്" : "Department"}
                          </label>
                          <DrawerSelect
                            value={draftSchemeDepartment}
                            onChange={(val) => {
                              setDraftSchemeDepartment(val);
                              setDraftSchemeIdFilters([]);
                            }}
                            options={[
                              { value: "all", label: lang === "ml" ? "എല്ലാ വകുപ്പുകളും" : "All Departments" },
                              ...availableDepartmentsList.map((dept) => ({ value: dept, label: dept })),
                            ]}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {lang === "ml" ? "പദ്ധതി വിഭാഗം" : "Scheme Category"}
                          </label>
                          <DrawerSelect
                            value={draftSchemeCategory}
                            onChange={(val) => {
                              setDraftSchemeCategory(val);
                              setDraftSchemeIdFilters([]);
                            }}
                            options={[
                              { value: "all", label: lang === "ml" ? "എല്ലാ വിഭാഗങ്ങളും" : "All Categories" },
                              { value: "agriculture", label: lang === "ml" ? "കൃഷി" : "Agriculture" },
                              { value: "health", label: lang === "ml" ? "ആരോഗ്യം" : "Health" },
                              { value: "housing", label: lang === "ml" ? "ഭവനനിർമ്മാണം" : "Housing" },
                              { value: "welfare", label: lang === "ml" ? "സാമൂഹിക ക്ഷേമം" : "Welfare" },
                              { value: "women", label: lang === "ml" ? "വനിതാ-ശിശു" : "Women & Child" },
                              { value: "education", label: lang === "ml" ? "വിദ്യാഭ്യാസം" : "Education" },
                              { value: "employment", label: lang === "ml" ? "തൊഴിൽ" : "Employment" },
                              { value: "msme", label: lang === "ml" ? "എം.എസ്.എം.ഇ" : "MSME" },
                            ]}
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {lang === "ml" ? "പദ്ധതി തിരഞ്ഞെടുപ്പ്" : "Scheme Selection"}
                            </label>
                            <span className="text-[11px] font-semibold text-muted-foreground">
                              {draftSchemeIdFilters.length === 0
                                ? lang === "ml" ? "എല്ലാം" : "All"
                                : `${draftSchemeIdFilters.length}/${filteredSchemeOptions.length}`}
                            </span>
                          </div>
                          {(() => {
                            const visibleSchemes = schemeSearchQuery.trim()
                              ? filteredSchemeOptions.filter((s) =>
                                  (lang === "ml" ? s.ml : s.en)
                                    .toLowerCase()
                                    .includes(schemeSearchQuery.toLowerCase())
                                )
                              : filteredSchemeOptions;
                            const allSchemesSelected =
                              visibleSchemes.length > 0 &&
                              visibleSchemes.every((s) => draftSchemeIdFilters.includes(s.id));
                            return (
                              <div className="rounded-lg border border-border divide-y divide-border/60 bg-white dark:bg-slate-900 max-h-[660px] overflow-y-auto">
                                <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-border/60">
                                  {schemeSearchOpen ? (
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                      <input
                                        type="text"
                                        value={schemeSearchQuery}
                                        onChange={(e) => setSchemeSearchQuery(e.target.value)}
                                        placeholder={lang === "ml" ? "പദ്ധതി തിരയുക..." : "Search scheme..."}
                                        autoFocus
                                        className="flex-1 min-w-0 h-7 text-xs bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSchemeSearchQuery("");
                                          setSchemeSearchOpen(false);
                                        }}
                                        className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                                        aria-label={lang === "ml" ? "തിരയൽ റദ്ദാക്കുക" : "Cancel search"}
                                      >
                                        <X className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (allSchemesSelected) {
                                            setDraftSchemeIdFilters([]);
                                          } else {
                                            setDraftSchemeIdFilters(visibleSchemes.map((s) => s.id));
                                          }
                                        }}
                                        className={cn(
                                          "flex-1 text-left text-xs py-0.5 cursor-pointer",
                                          allSchemesSelected || draftSchemeIdFilters.length === 0
                                            ? "text-[#FF6900] dark:text-orange-400 font-bold"
                                            : "text-foreground font-semibold"
                                        )}
                                      >
                                        {lang === "ml" ? "എല്ലാം തിരഞ്ഞെടുക്കുക" : "Select All"}
                                      </button>
                                      <div className="flex items-center gap-2 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() => setSchemeSearchOpen(true)}
                                          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                                          aria-label={lang === "ml" ? "പദ്ധതികൾ തിരയുക" : "Search schemes"}
                                        >
                                          <Search className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (allSchemesSelected) {
                                              setDraftSchemeIdFilters([]);
                                            } else {
                                              setDraftSchemeIdFilters(visibleSchemes.map((s) => s.id));
                                            }
                                          }}
                                          className={cn(
                                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer",
                                            allSchemesSelected
                                              ? "border-[#FF6900] bg-[#FF6900] text-white"
                                              : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                                          )}
                                          aria-label={lang === "ml" ? "എല്ലാം തിരഞ്ഞെടുക്കുക" : "Select All"}
                                        >
                                          {allSchemesSelected && <Check className="h-3 w-3 stroke-[3]" />}
                                        </button>
                                      </div>
                                    </>
                                  )}
                                </div>
                                {visibleSchemes.length === 0 ? (
                                  <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                                    {lang === "ml" ? "പൊരുത്തപ്പെടുന്ന പദ്ധതികളില്ല" : "No matching schemes"}
                                  </div>
                                ) : (
                                  visibleSchemes.map((s) => {
                                    const isChecked = draftSchemeIdFilters.includes(s.id);
                                    return (
                                      <button
                                        key={s.id}
                                        type="button"
                                        onClick={() => {
                                          if (isChecked) {
                                            setDraftSchemeIdFilters(draftSchemeIdFilters.filter((id) => id !== s.id));
                                          } else {
                                            setDraftSchemeIdFilters([...draftSchemeIdFilters, s.id]);
                                          }
                                        }}
                                        className={cn(
                                          "w-full flex items-center justify-between px-3 py-2.5 text-left transition-colors cursor-pointer bg-white dark:bg-slate-900",
                                          isChecked
                                            ? "text-[#FF6900] dark:text-orange-400 font-bold"
                                            : "hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200 font-medium"
                                        )}
                                      >
                                        <span className="text-xs truncate pr-2">
                                          {lang === "ml" ? s.ml : s.en}
                                        </span>
                                        <span
                                          className={cn(
                                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                                            isChecked
                                              ? "border-[#FF6900] bg-[#FF6900] text-white"
                                              : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                                          )}
                                        >
                                          {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                                        </span>
                                      </button>
                                    );
                                  })
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Fixed Footer */}
                <SheetFooter className="px-5 py-3.5 border-t border-border bg-white dark:bg-slate-900 flex flex-row items-center justify-end gap-2.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetDraftFilters}
                    className="h-9 px-3.5 text-xs font-bold border-orange-300 dark:border-orange-700 bg-white dark:bg-slate-900 text-[#EA580C] dark:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{lang === "ml" ? "എല്ലാം റീസെറ്റ് ചെയ്യുക" : "Reset All"}</span>
                  </Button>
                  <Button
                    type="button"
                    onClick={applyDashboardFilter}
                    className="h-9 px-4 text-xs font-bold bg-[#FF6900] hover:bg-[#FF6900]/90 text-white cursor-pointer"
                  >
                    {lang === "ml" ? "ഫിൽട്ടറുകൾ പ്രയോഗിക്കുക" : "Apply Filters"}
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            {/* Quick Action Multipurpose Button */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-bold text-primary-foreground shadow-2xs hover:bg-primary/90 transition-all cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{lang === "ml" ? "ക്വിക്ക് ആക്ഷൻ" : "Quick Action"}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-90" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-xl p-1.5">
                <DropdownMenuLabel className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {lang === "ml" ? "വേഗത്തിലുള്ള പ്രവർത്തനങ്ങൾ" : "Quick Actions"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <DropdownMenuItem
                      key={action.id}
                      onSelect={() => {
                        void action.onSelect();
                      }}
                      className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 cursor-pointer"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-foreground leading-tight">
                          {action.label}
                        </span>
                        <span className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                          {action.description}
                        </span>
                      </div>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {activeFilterChips.map((chip) => (
              <div
                key={chip.id}
                onClick={() => openDashboardFilter(chip.tab)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openDashboardFilter(chip.tab);
                  }
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#FF6900]/25 bg-[#FF6900]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF6900] dark:text-orange-400 hover:bg-[#FF6900]/15 transition-colors cursor-pointer select-none"
              >
                <span className="whitespace-nowrap">{chip.label}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    chip.onRemove();
                  }}
                  className="flex h-3.5 w-3.5 items-center justify-center rounded-full hover:bg-[#FF6900]/20 transition-colors cursor-pointer"
                  aria-label={`Remove filter ${chip.label}`}
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="shrink-0 text-xs font-bold text-[#FF6900] dark:text-orange-400 hover:underline cursor-pointer whitespace-nowrap pr-1"
            >
              {lang === "ml" ? "എല്ലാം മായ്‌ക്കുക" : "Clear all"}
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. EXECUTIVE 8 KPI CARDS (MATCHING REFERENCE DESIGN WITH 3D ICONS)       */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            { id: "applicants", labelEn: "Applicants", labelMl: "അപേക്ഷകർ", value: "52,000", icon: users3dIcon, valueClass: "text-foreground" },
            { id: "applications", labelEn: "Applications", labelMl: "അപേക്ഷകൾ", value: "63,830", icon: received3dIcon, valueClass: "text-foreground" },
            { id: "submitted", labelEn: "Submitted", labelMl: "സമർപ്പിച്ചു", value: "58,410", icon: applications3dIcon, valueClass: "text-foreground" },
            { id: "beneficiaries", labelEn: "Beneficiaries", labelMl: "ഗുണഭോക്താക്കൾ", value: "48,250", icon: assisted3dIcon, valueClass: "text-emerald-600 dark:text-emerald-400" },
            { id: "in_review", labelEn: "In Review", labelMl: "പരിശോധനയിൽ", value: "8,000", icon: inReview3dIcon, valueClass: "text-foreground" },
            { id: "rejected", labelEn: "Rejected", labelMl: "നിരസിച്ചു", value: "1,420", icon: rejected3dIcon, valueClass: "text-rose-600 dark:text-rose-500" },
            { id: "pending", labelEn: "Pending", labelMl: "തീർപ്പുകൽപ്പിക്കാത്തത്", value: "6,160", icon: pending3dIcon, valueClass: "text-amber-600 dark:text-amber-500" },
            { id: "schemes", labelEn: "Schemes", labelMl: "പദ്ധതികൾ", value: "18", icon: schemes3dIcon, valueClass: "text-foreground" },
          ].map((card) => (
            <button type="button" key={card.id} onClick={() => {
              if (card.id === "applicants") navigate({ to: "/admin/Applicants" });
              else if (card.id === "beneficiaries") navigate({ to: "/admin/beneficiaries-list" });
              else if (card.id === "schemes") navigate({ to: "/admin/schemes" });
              else navigate({ to: "/admin/applications", search: { stage: undefined, filter: ({ submitted: "applied", in_review: "review", rejected: "rejected", pending: "pending" } as Record<string, string>)[card.id] } });
            }} className="group text-left cursor-pointer rounded-xl border border-border relative bg-card p-2 sm:px-3 sm:py-2 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 pr-11 sm:pr-12">
                <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
                  {lang === "ml" ? card.labelMl : card.labelEn}
                </span>
                <img src={card.icon} alt={card.labelEn} className="absolute right-2.5 top-1/2 h-9 w-9 -translate-y-1/2 object-contain sm:h-10 sm:w-10" />
              </div>
              <div className={`mt-0.5 font-display text-lg sm:text-xl font-extrabold ${card.valueClass} tracking-tight`}>
                {card.value}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 5. WELFARE ANALYTICS & GRASSROOTS GROWTH (SCHEMES) */}
      <div>
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: District-wise Overview (7 Cols) */}
        <div className="lg:col-span-7 h-full">
          <DistrictOverviewChart />
        </div>

        {/* Right: Category-wise Applications (5 Cols) */}
        <div className="lg:col-span-5 space-y-4 h-full">
          {/* Schemes by Category Card (3D Donut Chart) */}
          <SchemesByCategoryCard />
        </div>
      </section>



      {/* ========================================================================= */}
      
      </div>

      {/* Sticky Mobile Navigation Footer (Visible on Mobile screens) */}
      <AdminMobileAppBottomNav
        activeTab={mobileTab}
        onTabChange={handleMobileTabChange}
        className="md:hidden"
      />

      {/* Interactive Mobile Device Frame Preview Modal */}
      <AdminMobilePreviewModal
        isOpen={isMobileModalOpen}
        onClose={() => setIsMobileModalOpen(false)}
      />

      
    </div>
  );
}
