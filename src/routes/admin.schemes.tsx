import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronRight,
  ExternalLink,
  Filter,
  Download,
  Upload,
  LayoutGrid,
  List,
  Plus,
  Power,
  MoreVertical,
  Pencil,
  Share2,
  Trash2,
  Sprout,
  Users,
  HeartPulse,
  GraduationCap,
  Home,
  BriefcaseBusiness,
  HandHeart,
  Building2,
  Columns3,
  GripVertical,
  Search,
  ChevronDown,
  Check,
  X,
  Calendar,
  ChevronLeft,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  FileText,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { schemes, type Scheme } from "@/data/schemes";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import schemeLogoFallback from "@/assets/kpi-3d/schemes.png";
import { useAdminTopSearch } from "@/lib/admin-search-store";

export const Route = createFileRoute("/admin/schemes")({
  head: () => ({ meta: [{ title: "Schemes · Admin" }] }),
  component: SchemesPage,
});

const modes = [
  "Apply here",
  "Connected service",
  "Download form",
  "Other government website",
] as const;

const categoryLabels: Record<Scheme["category"], { en: string; ml: string }> = {
  agriculture: { en: "Agriculture", ml: "കൃഷി" },
  women: { en: "Women & Child", ml: "വനിതകളും കുട്ടികളും" },
  health: { en: "Health", ml: "ആരോഗ്യം" },
  education: { en: "Education", ml: "വിദ്യാഭ്യാസം" },
  housing: { en: "Housing", ml: "ഭവനം" },
  employment: { en: "Skills & Employment", ml: "തൊഴിലും നൈപുണ്യവും" },
  welfare: { en: "Social Welfare", ml: "സാമൂഹിക സുരക്ഷ" },
  msme: { en: "Business & MSME", ml: "സംരംഭകത്വം" },
};

const categoryIcons: Record<Scheme["category"], typeof Sprout> = {
  agriculture: Sprout,
  women: Users,
  health: HeartPulse,
  education: GraduationCap,
  housing: Home,
  employment: BriefcaseBusiness,
  welfare: HandHeart,
  msme: Building2,
};

type SchemeColumnKey =
  | "scheme"
  | "category"
  | "portal"
  | "website"
  | "status"
  | "applications"
  | "approved"
  | "rejected"
  | "inReview"
  | "pending"
  | "actions";

const SCHEME_COLUMNS: { key: SchemeColumnKey; en: string; ml: string }[] = [
  { key: "scheme", en: "Name", ml: "പേര്" },
  { key: "category", en: "Category", ml: "വിഭാഗം" },
  { key: "applications", en: "Applications", ml: "അപേക്ഷകൾ" },
  { key: "approved", en: "Beneficiaries", ml: "ഗുണഭോക്താക്കൾ" },
  { key: "rejected", en: "Rejected", ml: "നിരസിച്ചത്" },
  { key: "inReview", en: "In Review", ml: "പരിശോധനയിൽ" },
  { key: "pending", en: "Pending", ml: "തീർപ്പുകൽപ്പിക്കാത്തത്" },
  { key: "website", en: "Official Website", ml: "ഔദ്യോഗിക വെബ്‌സൈറ്റ്" },
  { key: "actions", en: "Actions", ml: "നടപടികൾ" },
  { key: "portal", en: "Apply Link", ml: "പോർട്ടൽ തുറക്കുക" },
  { key: "status", en: "Status", ml: "സ്റ്റാറ്റസ്" },
];

const DEFAULT_VISIBLE_COLUMNS = new Set<SchemeColumnKey>([
  "scheme",
  "category",
  "applications",
  "approved",
  "rejected",
  "inReview",
  "pending",
  "website",
  "actions",
]);

const CATEGORY_OPTIONS = [
  "Agriculture",
  "Housing",
  "Healthcare",
  "Education",
  "Employment",
  "Women & Child",
  "Social Welfare",
  "Financial Assistance",
  "Others",
];

const STATUS_OPTIONS = ["Active", "Inactive"];

const BENEFICIARY_OPTIONS = [
  "Farmers",
  "Women",
  "Students",
  "Senior Citizens",
  "Persons with Disabilities",
  "Workers",
  "General Public",
];

const PRESET_MINISTRIES = [
  "Agriculture & Farmers Welfare",
  "Rural Development",
  "Health & Family Welfare",
  "Education",
  "Finance",
  "Housing & Urban Affairs",
  "Petroleum & Natural Gas",
  "Skill Development & Entrepreneurship",
  "Labour & Employment",
  "Women & Child Development",
  "Jal Shakti",
  "Social Justice & Empowerment",
];

function CategoryTag({ category, lang }: { category: Scheme["category"]; lang: "en" | "ml" }) {
  const CategoryIcon = categoryIcons[category];
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-border bg-transparent px-1.5 py-1 text-[10px] font-bold text-muted-foreground">
      <CategoryIcon className="h-3 w-3 shrink-0 text-primary" />
      {categoryLabels[category][lang]}
    </span>
  );
}

function getCategoryDisplay(category: Scheme["category"]): string {
  switch (category) {
    case "agriculture":
      return "Agriculture";
    case "housing":
      return "Housing";
    case "health":
      return "Healthcare";
    case "education":
      return "Education";
    case "employment":
      return "Employment";
    case "women":
      return "Women & Child";
    case "welfare":
      return "Social Welfare";
    case "msme":
      return "Financial Assistance";
    default:
      return "Others";
  }
}

function getBeneficiariesForScheme(record: Scheme): string[] {
  const text = `${record.en} ${record.eligibility.en} ${record.benefit.en} ${record.category}`.toLowerCase();
  const list: string[] = [];
  if (text.includes("farmer") || text.includes("kisan") || text.includes("crop") || record.category === "agriculture")
    list.push("Farmers");
  if (text.includes("women") || text.includes("girl") || text.includes("mother") || text.includes("matru") || record.category === "women")
    list.push("Women");
  if (text.includes("student") || text.includes("school") || text.includes("child") || text.includes("education") || record.category === "education")
    list.push("Students");
  if (text.includes("60") || text.includes("pension") || text.includes("senior") || text.includes("age 18"))
    list.push("Senior Citizens");
  if (text.includes("disability") || text.includes("handicapped") || text.includes("special"))
    list.push("Persons with Disabilities");
  if (text.includes("worker") || text.includes("labour") || text.includes("entrepreneur") || text.includes("skill") || record.category === "employment" || record.category === "msme")
    list.push("Workers");
  if (list.length === 0 || text.includes("bpl") || text.includes("household") || text.includes("insurance"))
    list.push("General Public");
  return Array.from(new Set(list));
}

const schemeLogoUrls: Record<string, string> = {
  pmkisan: "/images/popular-schemes/pm_kisan.png",
  pmjjby: "/images/popular-schemes/pmjjby.png",
  pmsby: "/images/popular-schemes/pmsby.png",
  apy: "/images/popular-schemes/atal_pension.png",
  pmay: "/images/popular-schemes/pm_awas.png",
  ujjwala: "/images/popular-schemes/pm_ujjwala.png",
  mudra: "/images/popular-schemes/mudra.png",
  pmjay: "/images/popular-schemes/pm_jay.png",
  standup: "/images/popular-schemes/stand_up_india.png",
  pmmvy: "/images/popular-schemes/pm_matru_vandana.png",
  midday: "/images/popular-schemes/mid_day_meal.png",
  pmkvy: "/images/popular-schemes/pmkvy.png",
};

function ModePill({ mode }: { mode: string }) {
  if (mode === "Apply here") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-600 border border-emerald-500/20">
        Apply here
      </span>
    );
  }
  if (mode === "Connected service") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-600 border border-sky-500/20">
        Connected
      </span>
    );
  }
  if (mode === "Download form") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-700 border border-amber-500/20">
        Download form
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-extrabold text-muted-foreground border border-border">
      External portal
    </span>
  );
}

function getPageNumbers(current: number, total: number): (number | string)[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "...", total];
  }
  if (current >= total - 3) {
    return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "...", current - 1, current, current + 1, "...", total];
}

function DrawerSelect({
  value,
  onChange,
  options,
  searchable = false,
  searchPlaceholder = "Search...",
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  searchable?: boolean;
  searchPlaceholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selectedOpt = options.find((o) => o.value === value) ?? options[0];

  const visibleOptions = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    return options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
  }, [options, searchable, query]);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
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
        className="w-[var(--radix-popover-trigger-width)] p-1.5 bg-white dark:bg-slate-900 border border-border rounded-xl shadow-xl z-50 space-y-1"
      >
        {searchable && (
          <div className="relative px-1 pt-0.5 pb-1 border-b border-border/60">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-7.5 pl-7 pr-2 text-xs rounded-md border border-border bg-slate-50 dark:bg-slate-800 text-foreground outline-none focus:border-[#FF6900]"
            />
          </div>
        )}
        <div className="max-h-60 overflow-y-auto space-y-0.5">
          {visibleOptions.length === 0 ? (
            <div className="px-2.5 py-2 text-xs text-muted-foreground text-center">No matches</div>
          ) : (
            visibleOptions.map((opt) => {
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
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Exactly matching the FilterDropdownSelector UI used for User Filter in RoleAccessSettings.tsx
function FilterDropdownSelector({
  title,
  placeholder,
  options,
  selectedValues,
  onChange,
  tr,
}: {
  title: string;
  placeholder: string;
  options: string[];
  selectedValues: string[];
  onChange: (newValues: string[]) => void;
  tr: (en: string, ml: string) => string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    return options.filter((opt) =>
      opt.toLowerCase().includes(search.toLowerCase()),
    );
  }, [options, search]);

  const toggleOption = (val: string) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter((item) => item !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  const getLabelText = () => {
    if (selectedValues.length === 0) return placeholder;
    if (selectedValues.length === 1) return selectedValues[0];
    return `${selectedValues.length} ${tr("Selected", "തിരഞ്ഞെടുത്തു")}`;
  };

  if (options.length === 0) return null;

  return (
    <div className="space-y-1">
      <label className="font-bold text-slate-500 text-[10px] uppercase tracking-wider block">
        {title}
      </label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "w-full h-9 px-3 rounded-lg border flex items-center justify-between text-xs font-semibold transition-all bg-white cursor-pointer select-none text-left shadow-2xs",
              selectedValues.length > 0
                ? "border-amber-400 bg-[#FFF8F0] text-amber-950 font-bold"
                : "border-border text-slate-800 hover:border-amber-300 hover:bg-slate-50/50",
            )}
          >
            <span className="truncate pr-2">{getLabelText()}</span>
            <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200", isOpen && "rotate-180")} />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 p-2 text-xs bg-white shadow-xl border border-amber-200 rounded-xl space-y-2 z-50">
          {options.length > 4 && (
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr("Search...", "തിരയുക...")}
                className="w-full h-8 pl-8 pr-2 text-xs rounded-md border border-border bg-slate-50 focus:border-amber-500 focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center justify-between px-1.5 py-1 border-b border-slate-100 text-[11px]">
            <span className="font-bold text-slate-500">
              {selectedValues.length > 0 ? `${selectedValues.length} ${tr("selected", "തിരഞ്ഞെടുത്തു")}` : tr("All", "എല്ലാം")}
            </span>
            {selectedValues.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-amber-600 hover:text-amber-700 font-bold cursor-pointer hover:underline"
              >
                {tr("Clear", "നീക്കം ചെയ്യുക")}
              </button>
            )}
          </div>

          <div className="max-h-60 overflow-y-auto pr-1 space-y-0.5 custom-scrollbar">
            <div
              onClick={() => onChange([])}
              className={cn(
                "flex items-center justify-between py-1.5 px-2 rounded-md cursor-pointer text-xs transition-colors font-medium",
                selectedValues.length === 0
                  ? "bg-amber-50 text-amber-900 font-bold"
                  : "hover:bg-slate-100 text-slate-700",
              )}
            >
              <span>{tr("All", "എല്ലാം")}</span>
              {selectedValues.length === 0 && <Check className="h-3.5 w-3.5 text-amber-600 stroke-[2.5]" />}
            </div>

            {filteredOptions.map((opt) => {
              const isChecked = selectedValues.includes(opt);
              return (
                <div
                  key={opt}
                  onClick={() => toggleOption(opt)}
                  className={cn(
                    "flex items-center gap-2.5 py-1.5 px-2 rounded-md cursor-pointer text-xs transition-colors select-none",
                    isChecked
                      ? "bg-[#FFF8F0] text-amber-950 font-bold"
                      : "hover:bg-slate-100 text-slate-700 font-medium",
                  )}
                >
                  <div
                    className={cn(
                      "h-4 w-4 rounded-md border shrink-0 flex items-center justify-center transition-colors",
                      isChecked
                        ? "border-amber-500 bg-amber-500 text-white"
                        : "border-slate-300 bg-white",
                    )}
                  >
                    {isChecked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </div>
                  <span className="truncate flex-1">{opt}</span>
                </div>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

type SchemeDatePreset =
  | "allTime"
  | "today"
  | "thisWeek"
  | "thisMonth"
  | "thisYear"
  | "yesterday"
  | "lastWeek"
  | "lastMonth"
  | "lastYear";

type SchemeDateFilterMode = "single" | "range";

const SCHEME_DATE_REFERENCE = new Date(2026, 9, 8);

const SCHEME_DATE_PRESETS_ROW1: Array<{
  key: SchemeDatePreset;
  en: string;
  ml: string;
}> = [
  { key: "allTime", en: "All time", ml: "എല്ലാ സമയവും" },
  { key: "today", en: "Today", ml: "ഇന്ന്" },
  { key: "yesterday", en: "Yesterday", ml: "ഇന്നലെ" },
  { key: "thisWeek", en: "This week", ml: "ഈ ആഴ്ച" },
  { key: "lastWeek", en: "Last week", ml: "കഴിഞ്ഞ ആഴ്ച" },
];

const SCHEME_DATE_PRESETS_ROW2: Array<{
  key: SchemeDatePreset;
  en: string;
  ml: string;
}> = [
  { key: "thisMonth", en: "This month", ml: "ഈ മാസം" },
  { key: "lastMonth", en: "Last month", ml: "കഴിഞ്ഞ മാസം" },
  { key: "thisYear", en: "This year", ml: "ഈ വർഷം" },
  { key: "lastYear", en: "Last year", ml: "കഴിഞ്ഞ വർഷം" },
];

function isSameSchemeDate(a: Date | null | undefined, b: Date | null | undefined) {
  return Boolean(
    a &&
      b &&
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate(),
  );
}

function SchemesDateFilter({
  lang,
  tr,
}: {
  lang: "en" | "ml";
  tr: (en: string, ml: string) => string;
}) {
  const locale = lang === "ml" ? "ml-IN" : "en-GB";
  const [isOpen, setIsOpen] = useState(false);
  const [appliedDate, setAppliedDate] = useState(() => new Date(SCHEME_DATE_REFERENCE));
  const [appliedPreset, setAppliedPreset] = useState<SchemeDatePreset | null>("thisMonth");
  const [draftDate, setDraftDate] = useState(() => new Date(SCHEME_DATE_REFERENCE));
  const [draftPreset, setDraftPreset] = useState<SchemeDatePreset | null>("thisMonth");
  const [draftMode, setDraftMode] = useState<SchemeDateFilterMode>("single");
  const [draftRangeStart, setDraftRangeStart] = useState<Date | null>(null);
  const [draftRangeEnd, setDraftRangeEnd] = useState<Date | null>(null);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(SCHEME_DATE_REFERENCE.getFullYear(), SCHEME_DATE_REFERENCE.getMonth(), 1),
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

  const presetDate = (preset: SchemeDatePreset) => {
    const reference = new Date(SCHEME_DATE_REFERENCE);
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

  const handlePresetSelect = (preset: SchemeDatePreset) => {
    const nextDate = presetDate(preset);
    setDraftPreset(preset);
    setDraftDate(nextDate);
    setDraftMode("single");
    setDraftRangeStart(nextDate);
    setDraftRangeEnd(null);
    setViewMonth(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
  };

  const handleModeChange = (mode: SchemeDateFilterMode) => {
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
    <div className="hidden md:flex h-8 items-center rounded-lg border border-border bg-white dark:bg-slate-800 p-0.5 shadow-2xs shrink-0">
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
          className="flex h-full w-full flex-col gap-0 border-l border-border bg-white p-0 sm:max-w-[420px] z-50"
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
                {SCHEME_DATE_PRESETS_ROW1.map((preset) => {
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
                {SCHEME_DATE_PRESETS_ROW2.map((preset) => {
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
                    {tr("Date Range", "തീയതി পরিധി")}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-4 pt-3 pb-2">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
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
                        ? isSameSchemeDate(day, draftDate)
                        : isSameSchemeDate(day, rangeStart) || isSameSchemeDate(day, rangeEnd);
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

          <SheetFooter className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-100 bg-white px-4 py-3">
            <div className="mr-auto text-xs font-normal text-slate-600">
              {draftSummary}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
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

function SchemesPage() {
  const { lang } = useLang();
  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);
  const navigate = useNavigate();
  const topSearchQuery = useAdminTopSearch();
  const [disabledSchemeIds, setDisabledSchemeIds] = useState<Set<string>>(() => new Set());
  const [deletedSchemeIds, setDeletedSchemeIds] = useState<Set<string>>(() => new Set());
  const [selectedSchemeIds, setSelectedSchemeIds] = useState<Set<string>>(() => new Set());
  const [visibleColumns, setVisibleColumns] = useState<Set<SchemeColumnKey>>(
    () => new Set(DEFAULT_VISIBLE_COLUMNS),
  );
  const [columnOrder, setColumnOrder] = useState<SchemeColumnKey[]>(() =>
    SCHEME_COLUMNS.map((column) => column.key),
  );
  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(null);
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const handleDragStartColumn = (index: number) => {
    setDraggedColumnIndex(index);
  };

  const handleDragOverColumn = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropColumn = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedColumnIndex === null || draggedColumnIndex === dropIndex) return;
    const nextOrder = [...columnOrder];
    const [moved] = nextOrder.splice(draggedColumnIndex, 1);
    nextOrder.splice(dropIndex, 0, moved);
    setColumnOrder(nextOrder);
    setDraggedColumnIndex(null);
  };

  type SchemeFilterTab = "scheme" | "status" | "sort";
  type SchemeAppStatusFilter =
    | "all"
    | "beneficiary"
    | "rejected"
    | "review"
    | "pending"
    | "applied"
    | "application_received"
    | "follow_up";
  type SchemeGroupBy = "none" | "department" | "category";
  type SchemeSortBy =
    | "recent"
    | "name"
    | "applications"
    | "approved"
    | "rejected"
    | "inReview"
    | "pending";
  type SchemeSortOrder = "asc" | "desc";

  const [activeFilterTab, setActiveFilterTab] = useState<SchemeFilterTab>("scheme");

  // Applied Filter & Sort states
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [schemeIdFilter, setSchemeIdFilter] = useState<string>("all");
  const [appStatusFilter, setAppStatusFilter] = useState<SchemeAppStatusFilter>("all");
  const [groupBy, setGroupBy] = useState<SchemeGroupBy>("none");
  const [sortBy, setSortBy] = useState<SchemeSortBy>("recent");
  const [sortOrder, setSortOrder] = useState<SchemeSortOrder>("desc");
  const [manualSortOrderSet, setManualSortOrderSet] = useState(false);

  // Draft Filter & Sort states (committed only on Apply Filters)
  const [draftDepartmentFilter, setDraftDepartmentFilter] = useState<string>("all");
  const [draftCategoryFilter, setDraftCategoryFilter] = useState<string>("all");
  const [draftSchemeIdFilter, setDraftSchemeIdFilter] = useState<string>("all");
  const [draftAppStatusFilter, setDraftAppStatusFilter] = useState<SchemeAppStatusFilter>("all");
  const [draftGroupBy, setDraftGroupBy] = useState<SchemeGroupBy>("none");
  const [draftSortBy, setDraftSortBy] = useState<SchemeSortBy>("recent");
  const [draftSortOrder, setDraftSortOrder] = useState<SchemeSortOrder>("desc");
  const [draftManualSortOrderSet, setDraftManualSortOrderSet] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [
    topSearchQuery,
    departmentFilter,
    categoryFilter,
    schemeIdFilter,
    appStatusFilter,
    groupBy,
    sortBy,
    sortOrder,
  ]);

  const allMinistryOptions = useMemo(() => {
    const dynamic = Array.from(new Set(schemes.map((s) => s.ministry.en)));
    const combined = Array.from(new Set([...PRESET_MINISTRIES, ...dynamic]));
    return combined.sort();
  }, []);

  const records = useMemo(
    () =>
      schemes.map((scheme, index) => {
        const categoryDisplay = getCategoryDisplay(scheme.category);
        const beneficiaries = getBeneficiariesForScheme(scheme);
        const status = disabledSchemeIds.has(scheme.id) ? "Inactive" : "Active";

        const totalApps = 38 + ((index * 17) % 148);
        const approved = Math.floor(totalApps * 0.55);
        const rejected = Math.floor(totalApps * 0.12);
        const inReview = Math.floor(totalApps * 0.18);
        const pending = totalApps - approved - rejected - inReview;
        const appliedCount = Math.max(0, Math.floor(totalApps * 0.25));
        const receivedCount = totalApps;
        const followUpCount = index % 3 === 0 ? Math.max(1, Math.floor(pending * 0.4)) : 0;

        return {
          ...scheme,
          createdIndex: index,
          mode: modes[index % modes.length],
          source:
            index % 3 === 0
              ? "Official ministry"
              : index % 3 === 1
                ? "myScheme reference"
                : "Department portal",
          verifiedDays: index % 6,
          applications: totalApps,
          approved,
          rejected,
          pending,
          inReview,
          appliedCount,
          receivedCount,
          followUpCount,
          sync: index % 7 === 0 ? "Needs checking" : "Up to date",
          categoryDisplay,
          ministryDisplay: scheme.ministry.en,
          beneficiaries,
          status,
        };
      }),
    [disabledSchemeIds],
  );

  const dependentSchemeOptions = useMemo(() => {
    return records.filter((rec) => {
      if (deletedSchemeIds.has(rec.id)) return false;
      if (draftDepartmentFilter !== "all") {
        const matchesDept =
          rec.ministryDisplay.toLowerCase().includes(draftDepartmentFilter.toLowerCase()) ||
          draftDepartmentFilter.toLowerCase().includes(rec.ministryDisplay.toLowerCase());
        if (!matchesDept) return false;
      }
      if (draftCategoryFilter !== "all" && rec.categoryDisplay !== draftCategoryFilter) {
        return false;
      }
      return true;
    });
  }, [records, deletedSchemeIds, draftDepartmentFilter, draftCategoryFilter]);

  const filtered = useMemo(() => {
    return records.filter((record) => {
      if (deletedSchemeIds.has(record.id)) return false;

      const q = topSearchQuery.trim().toLowerCase();
      if (q) {
        const matchesSearch =
          record.en.toLowerCase().includes(q) ||
          record.ml.toLowerCase().includes(q) ||
          record.category.toLowerCase().includes(q) ||
          record.ministry.en.toLowerCase().includes(q) ||
          record.ministry.ml.toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }

      if (departmentFilter !== "all") {
        const matchesDept =
          record.ministryDisplay.toLowerCase().includes(departmentFilter.toLowerCase()) ||
          departmentFilter.toLowerCase().includes(record.ministryDisplay.toLowerCase());
        if (!matchesDept) return false;
      }

      if (categoryFilter !== "all" && record.categoryDisplay !== categoryFilter) {
        return false;
      }

      if (schemeIdFilter !== "all" && record.id !== schemeIdFilter) {
        return false;
      }

      if (appStatusFilter !== "all") {
        if (appStatusFilter === "beneficiary" && Number(record.approved) <= 0) return false;
        if (appStatusFilter === "rejected" && Number(record.rejected) <= 0) return false;
        if (appStatusFilter === "review" && Number(record.inReview) <= 0) return false;
        if (appStatusFilter === "pending" && Number(record.pending) <= 0) return false;
        if (appStatusFilter === "applied" && Number(record.appliedCount) <= 0) return false;
        if (appStatusFilter === "application_received" && Number(record.receivedCount) <= 0) return false;
        if (appStatusFilter === "follow_up" && Number(record.followUpCount) <= 0) return false;
      }

      return true;
    });
  }, [
    records,
    deletedSchemeIds,
    topSearchQuery,
    departmentFilter,
    categoryFilter,
    schemeIdFilter,
    appStatusFilter,
  ]);

  const isNumericSchemeSortKey = (key: SchemeSortBy) =>
    ["applications", "approved", "rejected", "inReview", "pending"].includes(key);

  const sorted = useMemo(() => {
    const collator = new Intl.Collator(lang === "ml" ? "ml" : "en", {
      sensitivity: "base",
      numeric: true,
    });
    const compareRecords = (a: (typeof filtered)[number], b: (typeof filtered)[number]) => {
      if (sortBy === "recent") {
        const diff = Number(a.createdIndex) - Number(b.createdIndex);
        return sortOrder === "desc" ? -diff : diff;
      }
      if (sortBy === "name") {
        const cmp = collator.compare(a[lang], b[lang]);
        return sortOrder === "asc" ? cmp : -cmp;
      }
      const valA = Number(a[sortBy]);
      const valB = Number(b[sortBy]);
      const diff = valA - valB;
      return sortOrder === "asc" ? diff : -diff;
    };

    const getGroupName = (rec: (typeof filtered)[number]) => {
      if (groupBy === "department") return rec.ministry[lang];
      if (groupBy === "category") return rec.categoryDisplay;
      return "";
    };

    return [...filtered].sort((a, b) => {
      if (groupBy !== "none") {
        const gCmp = collator.compare(getGroupName(a), getGroupName(b));
        if (gCmp !== 0) return gCmp;
      }
      return compareRecords(a, b);
    });
  }, [filtered, groupBy, sortBy, sortOrder, lang]);

  const isNonDefaultSort = sortBy !== "recent" || sortOrder !== "desc";

  const activeFilterCount = [
    departmentFilter !== "all",
    categoryFilter !== "all",
    schemeIdFilter !== "all",
    appStatusFilter !== "all",
    groupBy !== "none",
    isNonDefaultSort,
  ].filter(Boolean).length;

  const openFilterDrawer = (tab: SchemeFilterTab = "scheme") => {
    setDraftDepartmentFilter(departmentFilter);
    setDraftCategoryFilter(categoryFilter);
    setDraftSchemeIdFilter(schemeIdFilter);
    setDraftAppStatusFilter(appStatusFilter);
    setDraftGroupBy(groupBy);
    setDraftSortBy(sortBy);
    setDraftSortOrder(sortOrder);
    setDraftManualSortOrderSet(manualSortOrderSet);
    setActiveFilterTab(tab);
    setIsFilterOpen(true);
  };

  const applyFilterDrawer = () => {
    const willHaveFilter =
      draftDepartmentFilter !== "all" ||
      draftCategoryFilter !== "all" ||
      draftSchemeIdFilter !== "all" ||
      draftAppStatusFilter !== "all" ||
      draftGroupBy !== "none";

    let finalSortOrder = draftSortOrder;
    if (!draftManualSortOrderSet && isNumericSchemeSortKey(draftSortBy)) {
      finalSortOrder = willHaveFilter ? "desc" : "asc";
    }

    setDepartmentFilter(draftDepartmentFilter);
    setCategoryFilter(draftCategoryFilter);
    setSchemeIdFilter(draftSchemeIdFilter);
    setAppStatusFilter(draftAppStatusFilter);
    setGroupBy(draftGroupBy);
    setSortBy(draftSortBy);
    setSortOrder(finalSortOrder);
    setManualSortOrderSet(draftManualSortOrderSet);
    setCurrentPage(1);
    setIsFilterOpen(false);
  };

  const resetDraftFilters = () => {
    setDraftDepartmentFilter("all");
    setDraftCategoryFilter("all");
    setDraftSchemeIdFilter("all");
    setDraftAppStatusFilter("all");
    setDraftGroupBy("none");
    setDraftSortBy("recent");
    setDraftSortOrder("desc");
    setDraftManualSortOrderSet(false);
  };

  const handleResetFilters = () => {
    setDepartmentFilter("all");
    setCategoryFilter("all");
    setSchemeIdFilter("all");
    setAppStatusFilter("all");
    setGroupBy("none");
    setSortBy("recent");
    setSortOrder("desc");
    setManualSortOrderSet(false);
    setCurrentPage(1);
  };

  const appliedFilterChips = useMemo(() => {
    const chips: { id: string; tab: SchemeFilterTab; label: string; onRemove: () => void }[] = [];

    if (departmentFilter !== "all") {
      chips.push({
        id: "dept",
        tab: "scheme",
        label: `${tr("Department", "വകുപ്പ്")}: ${departmentFilter}`,
        onRemove: () => setDepartmentFilter("all"),
      });
    }

    if (categoryFilter !== "all") {
      chips.push({
        id: "cat",
        tab: "scheme",
        label: `${tr("Category", "വിഭാഗം")}: ${categoryFilter}`,
        onRemove: () => setCategoryFilter("all"),
      });
    }

    if (schemeIdFilter !== "all") {
      const sObj = records.find((r) => r.id === schemeIdFilter);
      chips.push({
        id: "scheme",
        tab: "scheme",
        label: `${tr("Scheme", "പദ്ധതി")}: ${sObj ? sObj[lang] : schemeIdFilter}`,
        onRemove: () => setSchemeIdFilter("all"),
      });
    }

    const statusLabels: Record<SchemeAppStatusFilter, string> = {
      all: tr("All Statuses", "എല്ലാ നിലകളും"),
      beneficiary: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"),
      rejected: tr("Rejected", "നിരസിച്ചവ"),
      review: tr("In Review", "പരിശോധനയിൽ"),
      pending: tr("Pending", "പെൻഡിംഗ്"),
      applied: tr("Applied", "അപേക്ഷിച്ചു"),
      application_received: tr("Application Received", "ലഭിച്ച അപേക്ഷകൾ"),
      follow_up: tr("Follow Up", "തുടർനടപടി"),
    };
    if (appStatusFilter !== "all") {
      chips.push({
        id: "status",
        tab: "status",
        label: `${tr("Status", "നില")}: ${statusLabels[appStatusFilter]}`,
        onRemove: () => setAppStatusFilter("all"),
      });
    }

    if (groupBy !== "none") {
      chips.push({
        id: "group",
        tab: "sort",
        label: `${tr("Group By", "ഗ്രൂപ്പ്")}: ${groupBy === "department" ? tr("Department", "വകുപ്പ്") : tr("Scheme Category", "പദ്ധതി വിഭാഗം")}`,
        onRemove: () => setGroupBy("none"),
      });
    }

    if (isNonDefaultSort) {
      const sortLabels: Record<SchemeSortBy, string> = {
        recent: tr("Recently Added", "അടുത്തിടെ ചേർത്തത്"),
        name: tr("Scheme Name", "പദ്ധതിയുടെ പേര്"),
        applications: tr("Total Applications", "ആകെ അപേക്ഷകൾ"),
        approved: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"),
        rejected: tr("Rejected", "നിരസിച്ചവ"),
        inReview: tr("In Review", "പരിശോധനയിൽ"),
        pending: tr("Pending", "പെൻഡിംഗ്"),
      };
      const orderLabel =
        sortBy === "recent"
          ? sortOrder === "desc"
            ? tr("Newest First", "പുതിയത് ആദ്യം")
            : tr("Oldest First", "പഴയത് ആദ്യം")
          : sortBy === "name"
            ? sortOrder === "asc"
              ? tr("A to Z", "A മുതൽ Z")
              : tr("Z to A", "Z മുതൽ A")
            : sortOrder === "desc"
              ? tr("High to Low", "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്")
              : tr("Low to High", "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്");
      chips.push({
        id: "sort",
        tab: "sort",
        label: `${tr("Sort", "ക്രമീകരണം")}: ${sortLabels[sortBy]} (${orderLabel})`,
        onRemove: () => {
          setSortBy("recent");
          setSortOrder("desc");
          setManualSortOrderSet(false);
        },
      });
    }

    return chips;
  }, [
    departmentFilter,
    categoryFilter,
    schemeIdFilter,
    appStatusFilter,
    groupBy,
    isNonDefaultSort,
    sortBy,
    sortOrder,
    records,
    lang,
  ]);

  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginatedFiltered = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage, pageSize]);

  const groupedPaginated = useMemo(() => {
    if (groupBy === "none") return null;
    const map = new Map<string, (typeof paginatedFiltered)>();
    const seenIds = new Set<string>();
    for (const rec of paginatedFiltered) {
      if (seenIds.has(rec.id)) continue;
      seenIds.add(rec.id);
      const key = groupBy === "department" ? rec.ministry[lang] : rec.categoryDisplay;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(rec);
    }
    return Array.from(map.entries()).map(([label, items]) => ({ label, items }));
  }, [paginatedFiltered, groupBy, lang]);

  const toggleSchemeEnabled = (record: (typeof records)[number]) => {
    const isDisabled = disabledSchemeIds.has(record.id);
    setDisabledSchemeIds((current) => {
      const next = new Set(current);
      if (isDisabled) next.delete(record.id);
      else next.add(record.id);
      return next;
    });
    toast.success(
      isDisabled
        ? lang === "ml"
          ? "പദ്ധതി വീണ്ടും സജീവമാക്കി"
          : "Scheme enabled"
        : lang === "ml"
          ? "പദ്ധതി നിർജ്ജീവമാക്കി"
          : "Scheme disabled",
    );
  };

  const handleBulkEnable = () => {
    setDisabledSchemeIds((prev) => {
      const next = new Set(prev);
      selectedSchemeIds.forEach((id) => next.delete(id));
      return next;
    });
    toast.success(
      lang === "ml"
        ? `${selectedSchemeIds.size} പദ്ധതികൾ സജീവമാക്കി`
        : `Enabled ${selectedSchemeIds.size} scheme(s)`,
    );
    setSelectedSchemeIds(new Set());
  };

  const handleBulkDisable = () => {
    setDisabledSchemeIds((prev) => {
      const next = new Set(prev);
      selectedSchemeIds.forEach((id) => next.add(id));
      return next;
    });
    toast.success(
      lang === "ml"
        ? `${selectedSchemeIds.size} പദ്ധതികൾ നിർജ്ജീവമാക്കി`
        : `Disabled ${selectedSchemeIds.size} scheme(s)`,
    );
    setSelectedSchemeIds(new Set());
  };

  const handleBulkDelete = () => {
    const confirmed = window.confirm(
      lang === "ml"
        ? `തിരഞ്ഞെടുത്ത ${selectedSchemeIds.size} പദ്ധതികൾ ഡിലീറ്റ് ചെയ്യണോ?`
        : `Delete ${selectedSchemeIds.size} selected scheme(s)?`,
    );
    if (!confirmed) return;
    setDeletedSchemeIds((prev) => {
      const next = new Set(prev);
      selectedSchemeIds.forEach((id) => next.add(id));
      return next;
    });
    toast.success(
      lang === "ml"
        ? `${selectedSchemeIds.size} പദ്ധതികൾ ഡിലീറ്റ് ചെയ്തു`
        : `Deleted ${selectedSchemeIds.size} scheme(s)`,
    );
    setSelectedSchemeIds(new Set());
  };

  const toggleColumn = (key: SchemeColumnKey) => {
    setVisibleColumns((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const shareScheme = async (record: (typeof records)[number]) => {
    const shareUrl = `${window.location.origin}/schemes/${record.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: record[lang], url: shareUrl });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success(lang === "ml" ? "പദ്ധതി ലിങ്ക് പകർത്തി" : "Scheme link copied");
    } catch {
      toast.info(shareUrl);
    }
  };

  const deleteScheme = (record: (typeof records)[number]) => {
    const confirmed = window.confirm(
      lang === "ml"
        ? `"${record[lang]}" എന്ന പദ്ധതി ഡിലീറ്റ് ചെയ്യണോ?`
        : `Delete "${record[lang]}"?`,
    );
    if (!confirmed) return;
    setDeletedSchemeIds((current) => new Set(current).add(record.id));
    toast.success(lang === "ml" ? "പദ്ധതി ഡിലീറ്റ് ചെയ്തു" : "Scheme deleted");
  };

  const [viewMode, setViewMode] = useState<"table" | "cards">(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      return "table";
    }
    return "cards";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      setViewMode(window.innerWidth >= 768 ? "table" : "cards");
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const desktopQuery = window.matchMedia("(min-width: 640px)");
    const sync = () => root.classList.toggle("desktop-hide-page-scrollbar", desktopQuery.matches);
    sync();
    desktopQuery.addEventListener("change", sync);
    return () => {
      desktopQuery.removeEventListener("change", sync);
      root.classList.remove("desktop-hide-page-scrollbar");
    };
  }, []);

  return (
    <div className="w-full min-w-0 max-w-full space-y-3 pb-6 [font-family:'Instrument_Sans',sans-serif]">
      {/* Container separated like Applications List */}
      <div className="rounded-2xl border border-border bg-card p-3 shadow-xs space-y-2.5 md:space-y-3 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none">
        {/* Top Header Row with Title & Filter / Export / Import / Add Scheme Buttons */}
        <div className="flex min-w-0 flex-col sm:flex-row sm:items-center justify-between gap-3 border-b sm:border-b-0 border-border/80 pb-2 sm:pb-0 md:px-0 md:py-0">
          <div className="flex min-w-0 flex-wrap items-center gap-3 md:flex-1 md:flex-nowrap md:overflow-x-auto md:desktop-hide-scrollbar">
            <h2 className="font-display text-base font-bold text-foreground md:shrink-0 md:whitespace-nowrap">
              {lang === "ml"
                ? `പദ്ധതി പട്ടിക (${filtered.length})`
                : `Schemes List (${filtered.length})`}
            </h2>

            {selectedSchemeIds.size > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 bg-white dark:bg-card border border-border/80 rounded-full px-3 py-1 text-xs shadow-2xs animate-in fade-in transition-all md:flex-nowrap md:shrink-0 md:whitespace-nowrap">
                <span className="font-extrabold text-foreground text-[11px]">
                  {tr(
                    `${selectedSchemeIds.size}/${filtered.length} selected`,
                    `${selectedSchemeIds.size}/${filtered.length} തിരഞ്ഞെടുത്തു`,
                  )}
                </span>
                <div className="h-3.5 w-px bg-border mx-0.5" />
                <button
                  type="button"
                  onClick={handleBulkEnable}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer transition-colors"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{tr("Enable", "സജീവമാക്കുക")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkDisable}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-100 cursor-pointer transition-colors"
                >
                  <X className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{tr("Disable", "നിർജ്ജീവമാക്കുക")}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toast.success(
                      lang === "ml"
                        ? `തിരഞ്ഞെടുത്ത ${selectedSchemeIds.size} പദ്ധതി വിവരങ്ങൾ എക്സ്പോർട്ട് ചെയ്തു`
                        : `Exported ${selectedSchemeIds.size} scheme(s)`,
                    )
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                  <span>{tr("Export", "എക്സ്പോർട്ട്")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkDelete}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  <span>{tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}</span>
                </button>
              </div>
            )}
          </div>

          {/* Controls on the Right */}
          <div className="flex min-w-0 max-w-full items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar desktop-hide-scrollbar pb-0.5 sm:ml-auto">
            {/* Date Filter */}
            <SchemesDateFilter lang={lang} tr={tr} />

            <div className="hidden md:block h-5 w-px shrink-0 bg-border" />

            {/* Column Management */}
            {/* Manage Columns Button (Desktop) */}
            <button
              type="button"
              onClick={() => setIsManageColumnsOpen(true)}
              aria-label={lang === "ml" ? "നിരകൾ കൈകാര്യം ചെയ്യുക" : "Manage columns"}
              title={lang === "ml" ? "നിരകൾ കൈകാര്യം ചെയ്യുക" : "Manage columns"}
              className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background md:bg-white dark:md:bg-slate-800 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0 cursor-pointer"
            >
              <Columns3 className="h-4 w-4" />
            </button>

            {/* View Mode Toggle Switch (Hidden on Desktop) */}
            <div className="hidden flex items-center rounded-xl sm:rounded-lg border border-border bg-background p-0.5 shrink-0 md:hidden">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1 rounded-lg sm:rounded-md px-3 py-1 text-[13px] leading-tight font-semibold transition-all ${
                  viewMode === "table"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title={lang === "ml" ? "പട്ടിക വ്യൂ" : "Table View"}
              >
                <List className="h-4 w-4" />
                <span className="hidden sm:inline">{lang === "ml" ? "പട്ടിക" : "List"}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`flex items-center gap-1 rounded-lg sm:rounded-md px-3 py-1 text-[13px] leading-tight font-semibold transition-all ${
                  viewMode === "cards"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title={lang === "ml" ? "കാർഡ് വ്യൂ" : "Card View"}
              >
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">{lang === "ml" ? "കാർഡ്" : "Cards"}</span>
              </button>
            </div>

            {/* Actions Group: Filter & Sort */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openFilterDrawer("scheme")}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors shrink-0 cursor-pointer md:bg-white dark:md:bg-slate-800",
                  activeFilterCount > 0
                    ? "border-primary bg-primary/10 text-primary font-bold"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                <SlidersHorizontal className={cn("h-3.5 w-3.5", activeFilterCount > 0 ? "text-primary" : "text-muted-foreground")} />
                <span>{tr("Filter & Sort", "ഫിൽട്ടർ & സോർട്ട്")}</span>
                {activeFilterCount > 0 && (
                  <span className="ml-0.5 inline-flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground leading-none">
                    {activeFilterCount}
                  </span>
                )}
              </button>

            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/admin/schemes/new"
                className="hidden sm:inline-flex h-8 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 text-xs font-bold shadow-xs items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
              >
                <Plus className="h-4 w-4" />
                {lang === "ml" ? "പുതിയ പദ്ധതി ചേർക്കുക" : "Add scheme"}
              </Link>

              {/* 3-dot menu near Add scheme for Import / Export */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={tr("More Options", "കൂടുതൽ ഓപ്ഷനുകൾ")}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background md:bg-white dark:md:bg-slate-800 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer shrink-0"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    onSelect={() =>
                      toast.info(lang === "ml" ? "ഇമ്പോർട്ട് സൗകര്യം ലഭ്യമാണ്" : "Import feature ready")
                    }
                    className="gap-2 cursor-pointer"
                  >
                    <Upload className="h-4 w-4" />
                    {lang === "ml" ? "ഇമ്പോർട്ട്" : "Import"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() =>
                      toast.success(
                        lang === "ml" ? "എല്ലാ പദ്ധതി വിവരങ്ങളും എക്സ്പോർട്ട് ചെയ്തു" : "All schemes exported",
                      )
                    }
                    className="gap-2 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    {lang === "ml" ? "എക്സ്പോർട്ട്" : "Export"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Applied Filter Chips Bar (horizontally scrollable, fixed Sort + Clear All on right) */}
        {appliedFilterChips.length > 0 && (
          <div className="flex items-center justify-between gap-2.5 rounded-full border border-border bg-card px-2.5 py-1 shadow-2xs">
            <div className="flex items-center gap-1.5 overflow-x-auto desktop-hide-scrollbar min-w-0 flex-1">
              {appliedFilterChips.map((chip) => (
                <div
                  key={chip.id}
                  onClick={() => openFilterDrawer(chip.tab)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openFilterDrawer(chip.tab);
                    }
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary/15 transition-colors cursor-pointer select-none"
                >
                  <span className="whitespace-nowrap">{chip.label}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      chip.onRemove();
                    }}
                    className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full hover:bg-primary/20 text-primary cursor-pointer shrink-0"
                    aria-label={`Remove ${chip.label}`}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => openFilterDrawer("sort")}
                title={tr("Sort", "ക്രമീകരിക്കുക")}
                aria-label={tr("Sort", "ക്രമീകരിക്കുക")}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-primary hover:bg-primary/10 transition-colors cursor-pointer shrink-0"
              >
                <ArrowUpDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={handleResetFilters}
                className="shrink-0 text-xs font-bold text-primary hover:underline cursor-pointer whitespace-nowrap pr-1"
              >
                {tr("Clear All", "എല്ലാം മായ്ക്കുക")}
              </button>
            </div>
          </div>
        )}

        {/* Elevated Card Container for Table / Cards */}
        <div className="md:rounded-2xl md:border md:border-border/80 md:bg-card md:overflow-hidden md:shadow-[0_4px_14px_rgba(15,23,42,0.1)] md:dark:shadow-[0_4px_16px_rgba(0,0,0,0.25)]">
          {/* Cards View */}
          {viewMode === "cards" && (
            <div className="p-3 sm:p-4 md:p-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-2.5">
              {paginatedFiltered.map((record) => {
                const isSelected = selectedSchemeIds.has(record.id);
                return (
                  <div
                    key={record.id}
                    onClick={() =>
                      navigate({ to: "/admin/schemes/$schemeId", params: { schemeId: record.id } })
                    }
                    className={`rounded-xl border bg-card p-3.5 md:p-3 space-y-2.5 shadow-2xs hover:border-primary/40 hover:shadow-xs transition-all cursor-pointer ${
                      isSelected ? "border-primary/50 bg-primary/[0.04]" : "border-border/80"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-border/40 pb-2 md:pb-1.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div onClick={(e) => e.stopPropagation()} className="pt-0.5">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) => {
                              setSelectedSchemeIds((prev) => {
                                const next = new Set(prev);
                                if (checked) next.add(record.id);
                                else next.delete(record.id);
                                return next;
                              });
                            }}
                          />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <h4 className="font-bold text-sm text-foreground leading-snug">
                            {record[lang]}
                          </h4>
                          <p className="text-[11px] text-muted-foreground font-medium truncate">
                            {record.ministry[lang]} · {record.categoryDisplay}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-extrabold border shrink-0 ${
                          record.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : record.status === "Inactive"
                              ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                              : "bg-amber-500/10 text-amber-700 border-amber-500/20"
                        }`}
                      >
                        {record.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <ModePill mode={record.mode} />
                      <span className="font-mono font-bold text-xs text-foreground bg-muted px-2 py-0.5 rounded-md">
                        {record.applications} apps
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/40">
                      <span className="text-[11px]">
                        {record.verifiedDays === 0
                          ? "Verified today"
                          : `Verified ${record.verifiedDays}d ago`}
                      </span>
                      <span className="font-semibold text-primary flex items-center gap-0.5">
                        Manage scheme <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Data Table View */}
          {viewMode === "table" && (
            <div className="w-full max-w-full min-w-0 overflow-x-auto desktop-hide-scrollbar">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3 w-10 text-center">
                      <Checkbox
                        checked={
                          paginatedFiltered.length > 0 &&
                          paginatedFiltered.every((record) => selectedSchemeIds.has(record.id))
                        }
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedSchemeIds((prev) => {
                              const next = new Set(prev);
                              paginatedFiltered.forEach((r) => next.add(r.id));
                              return next;
                            });
                          } else {
                            setSelectedSchemeIds((prev) => {
                              const next = new Set(prev);
                              paginatedFiltered.forEach((r) => next.delete(r.id));
                              return next;
                            });
                          }
                        }}
                      />
                    </th>
                    {columnOrder.map((colKey) => {
                      if (!visibleColumns.has(colKey)) return null;
                      switch (colKey) {
                        case "scheme":
                          return (
                            <th key="scheme" className="p-3 whitespace-nowrap">
                              {lang === "ml" ? "പേര്" : "NAME"}
                            </th>
                          );
                        case "category":
                          return (
                            <th key="category" className="p-3 whitespace-nowrap">
                              {lang === "ml" ? "വിഭാഗം" : "CATEGORY"}
                            </th>
                          );
                        case "portal":
                          return (
                            <th key="portal" className="p-3 whitespace-nowrap">
                              {lang === "ml" ? "പോർട്ടൽ തുറക്കുക" : "APPLY LINK"}
                            </th>
                          );
                        case "website":
                          return (
                            <th key="website" className="p-3 whitespace-nowrap">
                              {lang === "ml" ? "ഔദ്യോഗിക വെബ്‌സൈറ്റ്" : "OFFICIAL WEBSITE"}
                            </th>
                          );
                        case "status":
                          return (
                            <th key="status" className="p-3 whitespace-nowrap">
                              {lang === "ml" ? "സ്റ്റാറ്റസ്" : "STATUS"}
                            </th>
                          );
                        case "applications":
                          return (
                            <th key="applications" className="p-3 whitespace-nowrap text-center">
                              <div className="inline-flex items-center justify-center gap-1">
                                <span>{lang === "ml" ? "അപേക്ഷകൾ" : "APPLICATIONS"}</span>
                                <ArrowUpDown className="h-3 w-3 text-slate-400 shrink-0" />
                              </div>
                            </th>
                          );
                        case "approved":
                          return (
                            <th key="approved" className="p-3 whitespace-nowrap text-center">
                              <div className="inline-flex items-center justify-center gap-1">
                                <span>{lang === "ml" ? "അംഗീകരിച്ചത്" : "APPROVED"}</span>
                                <ArrowUpDown className="h-3 w-3 text-slate-400 shrink-0" />
                              </div>
                            </th>
                          );
                        case "rejected":
                          return (
                            <th key="rejected" className="p-3 whitespace-nowrap text-center">
                              <div className="inline-flex items-center justify-center gap-1">
                                <span>{lang === "ml" ? "നിരസിച്ചത്" : "REJECTED"}</span>
                                <ArrowUpDown className="h-3 w-3 text-slate-400 shrink-0" />
                              </div>
                            </th>
                          );
                        case "inReview":
                          return (
                            <th key="inReview" className="p-3 whitespace-nowrap text-center">
                              <div className="inline-flex items-center justify-center gap-1">
                                <span>{lang === "ml" ? "പരിശോധനയിൽ" : "IN REVIEW"}</span>
                                <ArrowUpDown className="h-3 w-3 text-slate-400 shrink-0" />
                              </div>
                            </th>
                          );
                        case "pending":
                          return (
                            <th key="pending" className="p-3 whitespace-nowrap text-center">
                              <div className="inline-flex items-center justify-center gap-1">
                                <span>{lang === "ml" ? "തീർപ്പുകൽപ്പിക്കാത്തത്" : "PENDING"}</span>
                                <ArrowUpDown className="h-3 w-3 text-slate-400 shrink-0" />
                              </div>
                            </th>
                          );
                        case "actions":
                          return (
                            <th key="actions" className="p-3 whitespace-nowrap text-center">
                              {lang === "ml" ? "നടപടികൾ" : "ACTIONS"}
                            </th>
                          );
                        default:
                          return null;
                      }
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-semibold">
                  {(groupedPaginated
                    ? groupedPaginated.flatMap((group) => [
                        <tr key={`group-${group.label}`} className="bg-slate-50/90 dark:bg-slate-800/60">
                          <td
                            colSpan={1 + columnOrder.filter((k) => visibleColumns.has(k)).length}
                            className="px-4 py-2 text-xs font-extrabold text-foreground"
                          >
                            <div className="flex items-center gap-2">
                              <span>{group.label}</span>
                              <span className="inline-flex items-center justify-center rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
                                {group.items.length}
                              </span>
                            </div>
                          </td>
                        </tr>,
                        ...group.items.map((record) => ({ record })),
                      ])
                    : paginatedFiltered.map((record) => ({ record }))
                  ).map((entry) => {
                    if (!("record" in entry)) return entry;
                    const record = entry.record;
                    const isSelected = selectedSchemeIds.has(record.id);
                    return (
                      <tr
                        key={record.id}
                        onClick={() =>
                          navigate({ to: "/admin/schemes/$schemeId", params: { schemeId: record.id } })
                        }
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-primary/[0.04] hover:bg-primary/[0.08]" : "hover:bg-muted/40"
                        }`}
                      >
                        <td
                          className="p-3 text-center w-10"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) => {
                              setSelectedSchemeIds((prev) => {
                                const next = new Set(prev);
                                if (checked) next.add(record.id);
                                else next.delete(record.id);
                                return next;
                              });
                            }}
                          />
                        </td>
                        {columnOrder.map((colKey) => {
                          if (!visibleColumns.has(colKey)) return null;
                          switch (colKey) {
                            case "scheme":
                              return (
                                <td key="scheme" className="p-3">
                                  <div className="flex items-center gap-2.5">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1 shadow-2xs">
                                      <img
                                        src={schemeLogoUrls[record.id] ?? schemeLogoFallback}
                                        alt=""
                                        className="h-full w-full object-contain"
                                        loading="lazy"
                                        onError={(event) => {
                                          event.currentTarget.onerror = null;
                                          event.currentTarget.src = schemeLogoFallback;
                                        }}
                                      />
                                    </span>
                                    <div className="min-w-0 space-y-0.5">
                                      <p className="font-bold leading-tight text-foreground hover:text-primary transition-colors">
                                        {record[lang]}
                                      </p>
                                      <p className="text-[11px] font-medium leading-tight text-muted-foreground">
                                        {record.ministry[lang]}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                              );
                            case "category":
                              return (
                                <td key="category" className="p-3 whitespace-nowrap">
                                  <CategoryTag category={record.category} lang={lang} />
                                </td>
                              );
                            case "portal":
                              return (
                                <td key="portal" className="p-3 whitespace-nowrap">
                                  <a
                                    href={`https://www.myscheme.gov.in/search?q=${encodeURIComponent(record.en)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(event) => event.stopPropagation()}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                                  >
                                    {lang === "ml" ? "പോർട്ടൽ തുറക്കുക" : "Apply Link"}
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </td>
                              );
                            case "website":
                              return (
                                <td key="website" className="p-3 whitespace-nowrap">
                                  <a
                                    href={
                                      record.id === "pmkisan"
                                        ? "https://pmkisan.gov.in"
                                        : record.id === "pmjjby" || record.id === "pmsby" || record.id === "apy"
                                          ? "https://financialservices.gov.in"
                                          : record.id === "pmay"
                                            ? "https://pmaymis.gov.in"
                                            : record.id === "ujjwala"
                                              ? "https://pmuy.gov.in"
                                              : record.id === "mudra"
                                                ? "https://www.mudra.org.in"
                                                : `https://www.india.gov.in/search?title=${encodeURIComponent(record.en)}`
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(event) => event.stopPropagation()}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                                  >
                                    {lang === "ml" ? "ഔദ്യോഗിക വെബ്‌സൈറ്റ്" : "Official Website"}
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </td>
                              );
                            case "status":
                              return (
                                <td key="status" className="p-3 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-extrabold border ${
                                      record.status === "Active"
                                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                        : record.status === "Inactive"
                                          ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                                          : "bg-amber-500/10 text-amber-700 border-amber-500/20"
                                    }`}
                                  >
                                    {record.status}
                                  </span>
                                </td>
                              );
                            case "applications":
                              return (
                                <td key="applications" className="p-3 text-center whitespace-nowrap">
                                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-slate-800 dark:text-slate-100 bg-amber-500/10 dark:bg-amber-500/20 rounded-full">
                                    {record.applications.toLocaleString()}
                                  </span>
                                </td>
                              );
                            case "approved":
                              return (
                                <td key="approved" className="p-3 text-center whitespace-nowrap">
                                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-[#00a651] dark:bg-emerald-600 rounded-full shadow-2xs">
                                    {record.approved.toLocaleString()}
                                  </span>
                                </td>
                              );
                            case "rejected":
                              return (
                                <td key="rejected" className="p-3 text-center whitespace-nowrap">
                                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-[#e11d48] dark:bg-rose-600 rounded-full shadow-2xs">
                                    {record.rejected.toLocaleString()}
                                  </span>
                                </td>
                              );
                            case "inReview":
                              return (
                                <td key="inReview" className="p-3 text-center whitespace-nowrap">
                                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-[#0284c7] dark:bg-sky-500 rounded-full shadow-2xs">
                                    {record.inReview.toLocaleString()}
                                  </span>
                                </td>
                              );
                            case "pending":
                              return (
                                <td key="pending" className="p-3 text-center whitespace-nowrap">
                                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-[#d97706] dark:bg-amber-500 rounded-full shadow-2xs">
                                    {record.pending.toLocaleString()}
                                  </span>
                                </td>
                              );
                            case "actions":
                              return (
                                <td
                                  key="actions"
                                  className="p-3 text-center whitespace-nowrap"
                                  onClick={(event) => event.stopPropagation()}
                                >
                                  <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <button
                                          type="button"
                                          aria-label={lang === "ml" ? "കൂടുതൽ നടപടികൾ" : "More actions"}
                                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:border-primary/30 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer"
                                        >
                                          <MoreVertical className="h-4 w-4" />
                                        </button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end" className="w-48">
                                        <DropdownMenuItem
                                          onSelect={() =>
                                            navigate({
                                              to: "/admin/schemes/new",
                                              search: { edit: record.id },
                                            })
                                          }
                                          className="gap-2 cursor-pointer"
                                        >
                                          <Pencil className="h-4 w-4" />
                                          {lang === "ml" ? "തിരുത്തുക" : "Edit"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onSelect={() => toggleSchemeEnabled(record)}
                                          className="gap-2 cursor-pointer"
                                        >
                                          <Power className="h-4 w-4" />
                                          {disabledSchemeIds.has(record.id)
                                            ? lang === "ml"
                                              ? "സജീവമാക്കുക"
                                              : "Enable scheme"
                                            : lang === "ml"
                                              ? "നിർജ്ജീവമാക്കുക"
                                              : "Disable scheme"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onSelect={() => void shareScheme(record)}
                                          className="gap-2 cursor-pointer"
                                      >
                                        <Share2 className="h-4 w-4" />
                                        {lang === "ml" ? "പങ്കിടുക" : "Share"}
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        onSelect={() => deleteScheme(record)}
                                        className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                        {lang === "ml" ? "ഡിലീറ്റ് ചെയ്യുക" : "Delete"}
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              </td>
                            );
                          default:
                            return null;
                        }
                      })}
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={12} className="p-8 text-center text-muted-foreground">
                      {lang === "ml"
                        ? "തിരഞ്ഞെടുത്ത ഫിൽട്ടറുകൾക്ക് അനുയോജ്യമായ പദ്ധതികളില്ല."
                        : "No schemes match the selected filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {filtered.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border p-4 bg-muted/10 text-xs text-muted-foreground font-semibold">
            <div>
              {lang === "ml"
                ? `${filtered.length} പദ്ധതികളിൽ ${Math.min((currentPage - 1) * pageSize + 1, filtered.length)} മുതൽ ${Math.min(currentPage * pageSize, filtered.length)} വരെ കാണിക്കുന്നു`
                : `Showing ${Math.min((currentPage - 1) * pageSize + 1, filtered.length)} to ${Math.min(currentPage * pageSize, filtered.length)} of ${filtered.length} schemes`}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {lang === "ml" ? "മുൻപത്തെ" : "Previous"}
              </button>

              <div className="flex items-center gap-1 px-1">
                {getPageNumbers(currentPage, totalPages).map((page, idx) =>
                  page === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-1 text-slate-400 font-bold">
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(Number(page))}
                      className={`h-7 w-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        currentPage === page
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "hover:bg-muted text-muted-foreground"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {lang === "ml" ? "അടുത്തത്" : "Next"}
              </button>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Right-Side Sliding Drawer for Filter & Sort Schemes */}
      <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <SheetContent
          side="right"
          hideCloseButton
          className="w-full sm:w-[600px] sm:max-w-[600px] flex flex-col h-full p-0 gap-0 bg-white dark:bg-slate-900 border-l border-border z-50"
        >
          {/* Fixed Header */}
          <SheetHeader className="px-5 py-4 border-b border-border bg-white dark:bg-slate-900 flex flex-row items-center justify-between space-y-0 shrink-0">
            <SheetTitle className="text-base font-extrabold flex items-center gap-2 text-foreground">
              <SlidersHorizontal className="h-4 w-4 text-[#FF6900] shrink-0" />
              <span>{tr("Filter & Sort Schemes", "പദ്ധതികൾ ഫിൽട്ടറും ക്രമീകരണവും")}</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 px-1.5 items-center justify-center rounded-full bg-[#FF6900] text-[11px] font-extrabold text-white shrink-0">
                  {activeFilterCount}
                </span>
              )}
            </SheetTitle>
            <SheetDescription className="sr-only">
              {tr("Filter and sort schemes.", "പദ്ധതികൾ ഫിൽട്ടർ ചെയ്യുകയും ക്രമീകരിക്കുകയും ചെയ്യുക.")}
            </SheetDescription>
            <button
              type="button"
              onClick={() => setIsFilterOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
              aria-label={tr("Close", "അടയ്ക്കുക")}
            >
              <X className="h-4 w-4" />
            </button>
          </SheetHeader>

          {/* Main 2-Column Area */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Left-Side Category Navigation (33%) */}
            <nav
              aria-label="Scheme filter categories"
              className="w-[33%] bg-slate-50 dark:bg-slate-800/40 border-r border-border flex flex-col shrink-0"
            >
              {(
                [
                  { id: "scheme", label: tr("Scheme", "പദ്ധതി"), icon: FileText },
                  { id: "status", label: tr("Status", "നില"), icon: CheckCircle2 },
                  { id: "sort", label: tr("Sort", "ക്രമീകരണം"), icon: ArrowUpDown },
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
              {activeFilterTab === "scheme" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {tr("Department", "വകുപ്പ്")}
                    </label>
                    <DrawerSelect
                      value={draftDepartmentFilter}
                      onChange={(val) => {
                        setDraftDepartmentFilter(val);
                        setDraftSchemeIdFilter("all");
                      }}
                      options={[
                        { value: "all", label: tr("All Departments", "എല്ലാ വകുപ്പുകളും") },
                        ...allMinistryOptions.map((m) => ({ value: m, label: m })),
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {tr("Scheme Category", "പദ്ധതി വിഭാഗം")}
                    </label>
                    <DrawerSelect
                      value={draftCategoryFilter}
                      onChange={(val) => {
                        setDraftCategoryFilter(val);
                        setDraftSchemeIdFilter("all");
                      }}
                      options={[
                        { value: "all", label: tr("All Categories", "എല്ലാ വിഭാഗങ്ങളും") },
                        ...CATEGORY_OPTIONS.map((c) => ({ value: c, label: c })),
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {tr("Scheme Selection", "പദ്ധതി തിരഞ്ഞെടുപ്പ്")}
                    </label>
                    <DrawerSelect
                      value={draftSchemeIdFilter}
                      onChange={setDraftSchemeIdFilter}
                      searchable
                      searchPlaceholder={tr("Search scheme...", "പദ്ധതി തിരയുക...")}
                      options={[
                        { value: "all", label: tr("All Schemes", "എല്ലാ പദ്ധതികളും") },
                        ...dependentSchemeOptions.map((s) => ({
                          value: s.id,
                          label: s[lang],
                        })),
                      ]}
                    />
                  </div>
                </div>
              )}

              {activeFilterTab === "status" && (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                    {tr("Application Status", "അപേക്ഷാ നില")}
                  </h3>
                  <div role="radiogroup" className="space-y-1">
                    {(
                      [
                        { id: "all", label: tr("All Statuses", "എല്ലാ നിലകളും"), color: null },
                        { id: "beneficiary", label: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"), color: "bg-emerald-500" },
                        { id: "rejected", label: tr("Rejected", "നിരസിച്ചവ"), color: "bg-red-500" },
                        { id: "review", label: tr("In Review", "പരിശോധനയിൽ"), color: "bg-blue-600" },
                        { id: "pending", label: tr("Pending", "പെൻഡിംഗ്"), color: "bg-orange-500" },
                        { id: "applied", label: tr("Applied", "അപേക്ഷിച്ചു"), color: "bg-teal-600" },
                        { id: "application_received", label: tr("Application Received", "ലഭിച്ച അപേക്ഷകൾ"), color: "bg-sky-500" },
                        { id: "follow_up", label: tr("Follow Up", "തുടർനടപടി"), color: "bg-rose-500" },
                      ] as const
                    ).map((opt) => {
                      const isSelected = draftAppStatusFilter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setDraftAppStatusFilter(opt.id)}
                          className={cn(
                            "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer",
                            isSelected
                              ? "bg-orange-50/80 dark:bg-orange-950/40 text-[#FF6900] dark:text-orange-400 font-extrabold"
                              : "text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
                          )}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs truncate">{opt.label}</span>
                            {opt.color && (
                              <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", opt.color)} />
                            )}
                          </span>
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
              )}

              {activeFilterTab === "sort" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {tr("Group By", "ഗ്രൂപ്പ് ചെയ്യുക")}
                    </label>
                    <DrawerSelect
                      value={draftGroupBy}
                      onChange={(val) => setDraftGroupBy(val as SchemeGroupBy)}
                      options={[
                        { value: "none", label: tr("No Grouping", "ഗ്രൂപ്പിംഗ് ഇല്ല") },
                        { value: "department", label: tr("Department", "വകുപ്പ്") },
                        { value: "category", label: tr("Scheme Category", "പദ്ധതി വിഭാഗം") },
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {tr("Sort By", "ക്രമീകരിക്കേണ്ട ഫീൽഡ്")}
                    </label>
                    <DrawerSelect
                      value={draftSortBy}
                      onChange={(val) => {
                        const key = val as SchemeSortBy;
                        setDraftSortBy(key);
                        setDraftManualSortOrderSet(false);
                        if (key === "recent") setDraftSortOrder("desc");
                        else if (key === "name") setDraftSortOrder("asc");
                        else setDraftSortOrder("asc");
                      }}
                      options={[
                        { value: "recent", label: tr("Recently Added", "അടുത്തിടെ ചേർത്തത്") },
                        { value: "name", label: tr("Scheme Name", "പദ്ധതിയുടെ പേര്") },
                        { value: "applications", label: tr("Total Applications", "ആകെ അപേക്ഷകൾ") },
                        { value: "approved", label: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ") },
                        { value: "rejected", label: tr("Rejected", "നിരസിച്ചവ") },
                        { value: "inReview", label: tr("In Review", "പരിശോധനയിൽ") },
                        { value: "pending", label: tr("Pending", "പെൻഡിംഗ്") },
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {tr("Sort Order", "ക്രമം")}
                    </label>
                    <div role="radiogroup" className="space-y-1">
                      {(draftSortBy === "recent"
                        ? [
                            { value: "desc" as SchemeSortOrder, label: tr("Newest First", "പുതിയത് ആദ്യം"), Icon: ArrowDown },
                            { value: "asc" as SchemeSortOrder, label: tr("Oldest First", "പഴയത് ആദ്യം"), Icon: ArrowUp },
                          ]
                        : draftSortBy === "name"
                          ? [
                              { value: "asc" as SchemeSortOrder, label: tr("A to Z", "A മുതൽ Z വരെ"), Icon: ArrowUp },
                              { value: "desc" as SchemeSortOrder, label: tr("Z to A", "Z മുതൽ A വരെ"), Icon: ArrowDown },
                            ]
                          : [
                              { value: "desc" as SchemeSortOrder, label: tr("High to Low", "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്"), Icon: ArrowDown },
                              { value: "asc" as SchemeSortOrder, label: tr("Low to High", "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്"), Icon: ArrowUp },
                            ]
                      ).map((option) => {
                        const selected = draftSortOrder === option.value;
                        const Icon = option.Icon;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              setDraftSortOrder(option.value);
                              setDraftManualSortOrderSet(true);
                            }}
                            className={cn(
                              "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer",
                              selected
                                ? "bg-orange-50/80 dark:bg-orange-950/40 text-[#FF6900] dark:text-orange-400 font-extrabold"
                                : "text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
                            )}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <Icon
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0",
                                  selected ? "text-[#FF6900] dark:text-orange-400 stroke-[2.5]" : "text-slate-400 dark:text-slate-500"
                                )}
                              />
                              <span className="text-xs truncate">{option.label}</span>
                            </span>
                            {selected ? (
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
                </div>
              )}
            </div>
          </div>

          {/* Fixed Footer (35% Reset All / 65% Apply Filters) */}
          <SheetFooter className="px-5 py-3.5 border-t border-border bg-white dark:bg-slate-900 flex flex-row items-center gap-3 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={resetDraftFilters}
              className="w-[35%] h-10 text-xs font-bold border-orange-300 dark:border-orange-700 bg-white dark:bg-slate-900 text-[#EA580C] dark:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{tr("Reset All", "എല്ലാം റീസെറ്റ് ചെയ്യുക")}</span>
            </Button>
            <Button
              type="button"
              onClick={applyFilterDrawer}
              className="w-[65%] h-10 text-xs font-bold bg-[#FF6900] hover:bg-[#FF6900]/90 text-white cursor-pointer"
            >
              {tr("Apply Filters", "ഫിൽട്ടറുകൾ പ്രയോഗിക്കുക")}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Right Side Popup Sheet for Manage Columns */}
      <Sheet open={isManageColumnsOpen} onOpenChange={setIsManageColumnsOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0 bg-white border-l border-border z-50">
          <SheetHeader className="p-5 border-b border-border bg-white text-left space-y-1">
            <SheetTitle className="text-base font-bold flex items-center gap-2 text-foreground">
              <Columns3 className="h-5 w-5 text-primary" />
              <span>{lang === "ml" ? "നിരകൾ കൈകാര്യം ചെയ്യുക" : "Manage Columns"}</span>
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {lang === "ml"
                ? "സ്ഥാനം മാറ്റാൻ ഡ്രാഗ് ചെയ്യുക, കാണിക്കാൻ/മറയ്ക്കാൻ ടിക്ക് ചെയ്യുക."
                : "Check to show or hide columns. Drag handle to reorder columns in the table."}
            </SheetDescription>
            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">
                {visibleColumns.size} / {SCHEME_COLUMNS.length} {lang === "ml" ? "കാണിക്കുന്നു" : "visible"}
              </span>
              <button
                type="button"
                onClick={() =>
                  setVisibleColumns(new Set(SCHEME_COLUMNS.map((column) => column.key)))
                }
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                {lang === "ml" ? "എല്ലാം കാണിക്കുക" : "Show All"}
              </button>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-5 space-y-2">
            {columnOrder.map((colKey, index) => {
              const colDef = SCHEME_COLUMNS.find((c) => c.key === colKey);
              if (!colDef) return null;
              const isChecked = visibleColumns.has(colKey);
              return (
                <div
                  key={colKey}
                  draggable
                  onDragStart={() => handleDragStartColumn(index)}
                  onDragOver={handleDragOverColumn}
                  onDrop={(e) => handleDropColumn(e, index)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3 text-xs font-medium bg-white transition-all cursor-grab active:cursor-grabbing hover:border-primary/40 hover:shadow-2xs",
                    draggedColumnIndex === index
                      ? "opacity-40 border-primary bg-primary/5"
                      : "border-border/70",
                  )}
                >
                  <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 cursor-grab active:cursor-grabbing" />
                  <Checkbox
                    id={`sheet-col-scheme-${colKey}`}
                    checked={isChecked}
                    onCheckedChange={() => toggleColumn(colKey)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <label
                    htmlFor={`sheet-col-scheme-${colKey}`}
                    className="flex-1 cursor-pointer select-none font-bold text-foreground truncate"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {lang === "ml" ? colDef.ml : colDef.en}
                  </label>
                </div>
              );
            })}
          </div>

          <SheetFooter className="p-4 border-t border-border bg-slate-50 flex items-center justify-end gap-2 shrink-0">
            <Button
              type="button"
              onClick={() => setIsManageColumnsOpen(false)}
              className="w-full sm:w-auto h-9 px-5 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
            >
              {lang === "ml" ? "ശരി" : "Done"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Mobile Sticky Floating Plus Button */}
      <div className="fixed bottom-6 right-5 z-50 sm:hidden">
        <Link
          to="/admin/schemes/new"
          className="flex h-13 w-13 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl hover:bg-primary/90 active:scale-95 transition-all"
          aria-label={lang === "ml" ? "പുതിയ പദ്ധതി ചേർക്കുക" : "Add scheme"}
        >
          <Plus className="h-6 w-6" />
        </Link>
      </div>
    </div>
  );
}
