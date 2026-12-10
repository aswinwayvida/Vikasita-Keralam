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
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Database,
  Download,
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
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  UserX,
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
import { districts } from "@/data/geo";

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
          className="flex h-full w-full flex-col gap-0 border-l border-border bg-white dark:bg-slate-900 p-0 sm:max-w-[420px] z-50"
        >
          <SheetHeader className="space-y-1 border-b border-slate-100 px-5 py-4 pr-12 text-left">
            <SheetTitle className="flex items-center gap-2 text-base font-bold text-[#101828]">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{tr("Date filter", "തീയതി ഫിൽട്ടർ")}</span>
            </SheetTitle>
            <SheetDescription className="text-xs text-slate-500">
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
                          : "border-[#f2dfca] bg-[#fffaf3] text-slate-700 hover:border-primary/40 hover:bg-orange-50",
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
                          : "border-[#f2dfca] bg-[#fffaf3] text-slate-700 hover:border-primary/40 hover:bg-orange-50",
                      )}
                    >
                      {lang === "ml" ? preset.ml : preset.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mx-4 mt-3 border-t border-slate-100" />

            <div className="space-y-1.5 px-4 pt-3">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2">
                <span className="text-[11px] font-semibold text-slate-500">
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
                        : "border-transparent text-slate-500 hover:text-foreground",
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
                        : "border-transparent text-slate-500 hover:text-foreground",
                    )}
                  >
                    {tr("Date Range", "തീയതി പരിധി")}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-4 pt-3 pb-2">
              <div className="rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-slate-900 p-3.5 shadow-2xs">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[15px] font-bold tracking-tight text-[#101828]">
                    {formatMonth(viewMonth)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepViewMonth(-1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-foreground transition-colors cursor-pointer"
                      aria-label={tr("Previous month", "മുൻ മാസം")}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepViewMonth(1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-foreground transition-colors cursor-pointer"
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
                      className="pb-1 text-[10px] font-bold uppercase text-slate-400"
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
                                ? "bg-orange-50 text-primary hover:bg-orange-100"
                                : "text-[#344054] hover:bg-orange-50 hover:text-primary",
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

          <SheetFooter className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-border bg-white dark:bg-slate-900 px-4 py-3">
            <div className="mr-auto text-xs font-normal text-slate-600">
              {draftSummary}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="rounded-lg border border-slate-200 dark:border-border bg-white dark:bg-slate-800 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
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

export function AdminDashboard() {
  const { lang, setLang } = useLang();
  const navigate = useNavigate();
  const [currentRole, setCurrentRole] = useState<UserRole>("STATE_ADMIN");
  const [period, setPeriod] = useState("30d");
  const [dashboardDate, setDashboardDate] = useState<Date>(new Date(2026, 9, 1));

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
    <div className="space-y-6 pb-12 text-foreground [font-family:'Instrument_Sans',sans-serif]">
      {/* Merged Single Section Container */}
      <div className="rounded-2xl border border-border bg-card p-3 sm:p-4 shadow-xs space-y-3">
        {/* Top Header Row with Title & Period / Quick Action Controls */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between border-b border-border/80 pb-2.5">
          <div className="space-y-0.5 max-w-2xl">
            <h1 className="font-display text-[20px] font-bold text-foreground flex items-center gap-2">
              <span>{lang === "ml" ? "തിരികെ സ്വാഗതം ജയസൂര്യ!" : "Welcome Back Jayasurya!"}</span>
              <span className="inline-block text-[20px] animate-bounce hover:scale-125 transition-transform duration-300 cursor-pointer">🪷</span>
            </h1>
          </div>

          {/* Period & Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 shrink-0 self-start lg:self-center">
            {/* Date Filter */}
            <DashboardDateFilter lang={lang} />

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



      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* 2. EXECUTIVE 8 KPI CARDS (MATCHING REFERENCE DESIGN WITH 3D ICONS)       */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
        {/* Card 1: Application Received */}
        <div className="group rounded-lg border border-amber-200/50 dark:border-border relative bg-card p-2 sm:px-3 sm:py-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pr-12 sm:pr-14">
            <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {lang === "ml" ? "ലഭിച്ച അപേക്ഷകൾ" : "Application Received"}
            </span>
            <img src={received3dIcon} alt="Application Received" className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 object-contain sm:h-11 sm:w-11" />
          </div>
          <div className="mt-0 font-display text-lg sm:text-2xl font-extrabold text-foreground tracking-tight">
            63,830
          </div>
        </div>

        {/* Card 2: Submitted */}
        <div className="group rounded-lg border border-amber-200/50 dark:border-border relative bg-card p-2 sm:px-3 sm:py-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pr-12 sm:pr-14">
            <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {lang === "ml" ? "സമർപ്പിച്ച അപേക്ഷകൾ" : "Submitted"}
            </span>
            <img src={applications3dIcon} alt="Submitted" className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 object-contain sm:h-11 sm:w-11" />
          </div>
          <div className="mt-0 font-display text-lg sm:text-2xl font-extrabold text-foreground tracking-tight">
            58,410
          </div>
        </div>

        {/* Card 3: Beneficiaries */}
        <div className="group rounded-lg border border-amber-200/50 dark:border-border relative bg-card p-2 sm:px-3 sm:py-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pr-12 sm:pr-14">
            <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {lang === "ml" ? "ഗുണഭോക്താക്കൾ" : "Beneficiaries"}
            </span>
            <img src={assisted3dIcon} alt="Beneficiaries" className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 object-contain sm:h-11 sm:w-11" />
          </div>
          <div className="mt-0 font-display text-lg sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">
            48,250
          </div>
        </div>

        {/* Card 4: In Review */}
        <div className="group rounded-lg border border-amber-200/50 dark:border-border relative bg-card p-2 sm:px-3 sm:py-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pr-12 sm:pr-14">
            <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {lang === "ml" ? "പരിശോധനയിലുള്ളവ" : "In Review"}
            </span>
            <img src={inReview3dIcon} alt="In Review" className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 object-contain sm:h-11 sm:w-11" />
          </div>
          <div className="mt-0 font-display text-lg sm:text-2xl font-extrabold text-foreground tracking-tight">
            8,000
          </div>
        </div>

        {/* Card 5: Pending */}
        <div className="group rounded-lg border border-amber-200/50 dark:border-border relative bg-card p-2 sm:px-3 sm:py-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pr-12 sm:pr-14">
            <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {lang === "ml" ? "തീർപ്പുകൽപ്പിക്കാത്തവ" : "Pending"}
            </span>
            <img src={pending3dIcon} alt="Pending" className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 object-contain sm:h-11 sm:w-11" />
          </div>
          <div className="mt-0 font-display text-lg sm:text-2xl font-extrabold text-amber-600 dark:text-amber-500 tracking-tight">
            6,160
          </div>
        </div>

        {/* Card 6: Rejected */}
        <div className="group rounded-lg border border-amber-200/50 dark:border-border relative bg-card p-2 sm:px-3 sm:py-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pr-12 sm:pr-14">
            <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {lang === "ml" ? "നിരസിച്ചവ" : "Rejected"}
            </span>
            <img src={rejected3dIcon} alt="Rejected" className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 object-contain sm:h-11 sm:w-11" />
          </div>
          <div className="mt-0 font-display text-lg sm:text-2xl font-extrabold text-rose-600 dark:text-rose-500 tracking-tight">
            1,420
          </div>
        </div>

        {/* Card 7: Users */}
        <div className="group rounded-lg border border-amber-200/50 dark:border-border relative bg-card p-2 sm:px-3 sm:py-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pr-12 sm:pr-14">
            <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {lang === "ml" ? "ഉപയോക്താക്കൾ" : "Users"}
            </span>
            <img src={users3dIcon} alt="Users" className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 object-contain sm:h-11 sm:w-11" />
          </div>
          <div className="mt-0 font-display text-lg sm:text-2xl font-extrabold text-foreground tracking-tight">
            1,24,500
          </div>
        </div>

        {/* Card 8: Schemes */}
        <div className="group rounded-lg border border-amber-200/50 dark:border-border relative bg-card p-2 sm:px-3 sm:py-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pr-12 sm:pr-14">
            <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {lang === "ml" ? "പദ്ധതികൾ" : "Schemes"}
            </span>
            <img src={schemes3dIcon} alt="Schemes" className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 object-contain sm:h-11 sm:w-11" />
          </div>
          <div className="mt-0 font-display text-lg sm:text-2xl font-extrabold text-foreground tracking-tight">
            740
          </div>
        </div>
      </div>



      </div>

      {/* 5. WELFARE ANALYTICS & GRASSROOTS GROWTH (SCHEMES) */}
      <div>
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Scheme Demand & Eligibility Summary (7 Cols) */}
        <div className="lg:col-span-8 h-full">
          <DistrictOverviewChart />
        </div>

        {/* Right: Schemes by Category (5 Cols) */}
        <div className="lg:col-span-4 space-y-4 h-full">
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
