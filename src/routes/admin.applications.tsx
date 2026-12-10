import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Fragment, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  ChevronDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Filter,
  SlidersHorizontal,
  RotateCcw,
  FileText,
  Download,
  Upload,
  LayoutGrid,
  List,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  FileEdit,
  Plus,
  UserRoundCheck,
  UserPlus,
  Columns3,
  GripVertical,
  MoreVertical,
  Eye,
  Pencil,
  RefreshCw,
  UserCheck,
  User,
  Trash2,
  ExternalLink,
  Link as LinkIcon,
  Clock,
  Clock3,
  AlertCircle,
  FileCheck2,
  FileSearch,
  Send,
  CheckCircle2,
  XCircle,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import {
  adminApplications,
  applicationReviewers,
  type QueueStage,
  type AdminApplication,
} from "@/data/admin-applications";
import {
  constituencies,
  districts,
  getDistrictName,
  getWardsForLocalBody,
  organisationalDistricts,
  panchayats,
  REGION_ORGANISATIONAL_DISTRICTS,
  regions,
} from "@/data/geo";
import { schemes } from "@/data/schemes";
import { useLang } from "@/i18n/LanguageProvider";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useAdminTopSearch } from "@/lib/admin-search-store";
import { cn } from "@/lib/utils";
import {
  desktopApplicantCreatorDesignations,
  desktopApplicantCreatorNames,
  getDesktopCreatorAvatar,
  getDesktopCreatorDesignation,
} from "@/data/desktop-applicant-creators";

const applicationsThemeStyles = {
  "--primary": "#FF6900",
  "--color-primary": "#FF6900",
  "--ring": "#FF6900",
  "--color-ring": "#FF6900",
} as React.CSSProperties;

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
        style={applicationsThemeStyles}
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

function FilterDropdownSelector({
  title,
  placeholder,
  options,
  selectedValues,
  onChange,
  tr,
  getOptionColor,
}: {
  title: string;
  placeholder: string;
  options: string[];
  selectedValues: string[];
  onChange: (newValues: string[]) => void;
  tr: (en: string, ml: string) => string;
  getOptionColor?: (option: string) => string | undefined;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    return options.filter((opt) =>
      opt.toLowerCase().includes(search.toLowerCase())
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
                ? "border-primary bg-primary/10 text-primary font-bold"
                : "border-border text-slate-800 hover:border-primary/40 hover:bg-slate-50/50"
            )}
          >
            <span className="flex items-center gap-2 truncate pr-2">
              {selectedValues.length === 1 && getOptionColor?.(selectedValues[0]) && (
                <span
                  className={cn(
                    "h-2 w-2 rounded-full shrink-0",
                    getOptionColor(selectedValues[0])
                  )}
                />
              )}
              <span className="truncate">{getLabelText()}</span>
            </span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200",
                isOpen && "rotate-180"
              )}
            />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          style={applicationsThemeStyles}
          className="w-64 p-2 text-xs bg-white shadow-xl border border-primary/20 rounded-xl space-y-2 z-50"
        >
          {options.length > 4 && (
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr("Search...", "തിരയുക...")}
                className="w-full h-8 pl-8 pr-2 text-xs rounded-md border border-border bg-slate-50 focus:border-primary focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center justify-between px-1.5 py-1 border-b border-slate-100 text-[11px]">
            <span className="font-bold text-slate-500">
              {selectedValues.length > 0
                ? `${selectedValues.length} ${tr("selected", "തിരഞ്ഞെടുത്തു")}`
                : tr("All", "എല്ലാം")}
            </span>
            {selectedValues.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-primary hover:opacity-80 font-bold cursor-pointer hover:underline"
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
                  ? "bg-primary/10 text-primary font-bold"
                  : "hover:bg-slate-100 text-slate-700"
              )}
            >
              <span>{tr("All", "എല്ലാം")}</span>
              {selectedValues.length === 0 && (
                <Check className="h-3.5 w-3.5 text-primary stroke-[2.5]" />
              )}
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
                      ? "bg-primary/10 text-primary font-bold"
                      : "hover:bg-slate-100 text-slate-700 font-medium"
                  )}
                >
                  <div
                    className={cn(
                      "h-4 w-4 rounded border flex items-center justify-center transition-colors shrink-0",
                      isChecked
                        ? "border-primary bg-primary text-white"
                        : "border-slate-300 bg-white"
                    )}
                  >
                    {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                  </div>
                  {getOptionColor?.(opt) && (
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full shrink-0",
                        getOptionColor(opt)
                      )}
                    />
                  )}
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

export const Route = createFileRoute("/admin/applications")({
  validateSearch: (search: Record<string, unknown>) => ({
    stage: typeof search.stage === "string" ? search.stage : undefined,
    filter: typeof search.filter === "string" ? search.filter : undefined,
  }),
  head: () => ({ meta: [{ title: "Applications · Admin" }] }),
  component: ApplicationsPage,
});

export type ApplicationStatus =
  | "Received"
  | "Document Verified"
  | "Applied"
  | "In Review"
  | "Rejected"
  | "Approved"
  | "Submitted"
  | "Pending"
  | "Follow Up Required";

export const applicationStatuses: ApplicationStatus[] = [
  "Received",
  "Document Verified",
  "Applied",
  "In Review",
  "Rejected",
  "Approved",
];

const mlToEnNameTokens: Record<string, string> = {
  "രമേശ്": "Ramesh",
  "സന്ധ്യ": "Sandhya",
  "അനിൽ": "Anil",
  "ലത": "Latha",
  "സുരേഷ്": "Suresh",
  "ദീപ": "Deepa",
  "ബിജു": "Biju",
  "ശ്രീലത": "Sreelatha",
  "ജയൻ": "Jayan",
  "നിത്യ": "Nithya",
  "വിനോദ്": "Vinod",
  "കുമാർ": "Kumar",
  "നായർ": "Nair",
  "മേനോൻ": "Menon",
  "ജോസഫ്": "Joseph",
  "ദേവി": "Devi",
  "വർമ്മ": "Varma",
  "തോമസ്": "Thomas",
  "രാജു": "Raju",
  "ജയ": "Jaya",
  "ഭാസ്കരൻ": "Bhaskaran",
};

const enToMlNameTokens: Record<string, string> = Object.fromEntries(
  Object.entries(mlToEnNameTokens).map(([ml, en]) => [en.toLowerCase(), ml]),
);

const mlToEnNames: Record<string, string> = {
  "രമേശ് കുമാർ": "Ramesh Kumar",
  "സന്ധ്യ നായർ": "Sandhya Nair",
  "അനിൽ മേനോൻ": "Anil Menon",
  "ലത ജോസഫ്": "Latha Joseph",
  "സുരേഷ് കുമാർ": "Suresh Kumar",
  "ദീപ നായർ": "Deepa Nair",
  "ബിജു മേനോൻ": "Biju Menon",
  "ശ്രീലത ജോസഫ്": "Sreelatha Joseph",
  "ജയൻ കുമാർ": "Jayan Kumar",
  "നിത്യ നായർ": "Nithya Nair",
  "വിനോദ് മേനോൻ": "Vinod Menon",
};

export function getApplicantName(applicant: string, lang: string): string {
  const trimmed = applicant.trim();
  if (!trimmed) return applicant;

  if (lang === "ml") {
    return trimmed
      .split(/\s+/)
      .map((part) => enToMlNameTokens[part.toLowerCase()] || part)
      .join(" ");
  }

  if (mlToEnNames[trimmed]) return mlToEnNames[trimmed];
  return trimmed
    .split(/\s+/)
    .map((part) => mlToEnNameTokens[part] || part)
    .join(" ");
}

const AVATAR_COLOR_PALETTES = [
  "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800",
  "bg-orange-100 text-orange-900 border-orange-200 dark:bg-orange-950/80 dark:text-orange-300 dark:border-orange-800",
  "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800",
  "bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/80 dark:text-sky-300 dark:border-sky-800",
  "bg-indigo-100 text-indigo-900 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800",
  "bg-purple-100 text-purple-900 border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800",
  "bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800",
  "bg-teal-100 text-teal-900 border-teal-200 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800",
];

export function getApplicantInitials(applicant: string): string {
  const nameEn = getApplicantName(applicant, "en");
  const cleanName = nameEn.replace(/^(Shri|Smt|Kumari|Dr|Mr|Mrs|Ms)\.?\s+/i, "").trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "A";
  if (parts.length === 1) {
    const chars = Array.from(parts[0]);
    return chars.slice(0, 2).join("").toUpperCase();
  }
  const first = Array.from(parts[0])[0];
  const last = Array.from(parts[parts.length - 1])[0];
  return (first + last).toUpperCase();
}

export function getApplicantAvatarStyle(applicant: string): string {
  let hash = 0;
  for (let i = 0; i < applicant.length; i++) {
    hash = applicant.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLOR_PALETTES.length;
  return AVATAR_COLOR_PALETTES[index];
}

const reviewerDesignations = desktopApplicantCreatorDesignations;

function getStatusIndicatorColor(status: ApplicationStatus | string): string {
  if (status === "Received") return "bg-sky-500";
  if (status === "Follow Up Required" || status === "Follow-up needed") return "bg-destructive";
  if (status === "Document Verified" || status === "Checking documents") return "bg-purple-500";
  if (status === "Applied" || status === "Ready to submit" || status === "New") return "bg-blue-500";
  if (status === "Submitted") return "bg-cyan-500";
  if (status === "Approved" || status === "Completed") return "bg-emerald-500";
  if (status === "Rejected") return "bg-red-500";
  if (status === "In Review" || status === "Pending") return "bg-amber-500";
  return "bg-muted-foreground";
}

export function StatusPill({ status }: { status: ApplicationStatus | string }) {
  let badgeClass = "bg-muted text-muted-foreground border-border";
  let Icon = Clock;

  if (status === "Received") {
    badgeClass = "bg-sky-500/10 text-sky-600 border-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30";
    Icon = Clock;
  } else if (status === "Follow Up Required" || status === "Follow-up needed") {
    badgeClass = "bg-destructive/10 text-destructive border-destructive/20";
    Icon = AlertCircle;
  } else if (status === "Document Verified" || status === "Checking documents") {
    badgeClass = "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-400/30";
    Icon = FileCheck2;
  } else if (status === "Applied" || status === "Ready to submit" || status === "New") {
    badgeClass = "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-400/30";
    Icon = Send;
  } else if (status === "Submitted") {
    badgeClass = "bg-cyan-500/10 text-cyan-600 border-cyan-500/20 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30";
    Icon = Send;
  } else if (status === "Approved" || status === "Completed") {
    badgeClass = "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30";
    Icon = CheckCircle2;
  } else if (status === "Rejected") {
    badgeClass = "bg-red-500/10 text-red-600 border-red-500/20 dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/30";
    Icon = XCircle;
  } else if (status === "In Review") {
    badgeClass = "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30";
    Icon = Clock3;
  } else if (status === "Pending") {
    badgeClass = "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30";
    Icon = Clock3;
  }

  const displayLabel =
    status === "Approved"
      ? "Beneficiaries"
      : status === "Document Verified"
        ? "Documents Verified"
        : status === "Applied"
          ? "Submitted"
        : status;

  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-extrabold border ${badgeClass}`}>
      <Icon className="h-3 w-3 shrink-0" />
      {displayLabel}
    </span>
  );
}

export function StagePill({ stage }: { stage: QueueStage | string }) {
  return <StatusPill status={stage} />;
}

type ApplicationColumnKey =
  | "appDate"
  | "applicant"
  | "trackingId"
  | "scheme"
  | "district"
  | "mandalam"
  | "localBodyWard"
  | "createdBy"
  | "status"
  | "applyLink"
  | "notes"
  | "actions";

const APPLICATION_COLUMNS: { key: ApplicationColumnKey; en: string; ml: string }[] = [
  { key: "appDate", en: "Date", ml: "അപേക്ഷാ തീയതി" },
  { key: "applicant", en: "Applicant", ml: "അപേക്ഷകന്റെ പേര്" },
  { key: "district", en: "District", ml: "ജില്ല" },
  { key: "mandalam", en: "Mandalam", ml: "മണ്ഡലം" },
  { key: "localBodyWard", en: "Local Body & Ward", ml: "തദ്ദേശ സ്ഥാപനവും വാർഡും" },
  { key: "scheme", en: "Scheme & Category", ml: "പദ്ധതിയും വിഭാഗവും" },
  { key: "status", en: "Status", ml: "സ്റ്റാറ്റസ്" },
  { key: "createdBy", en: "Assigned To", ml: "അസൈൻ ചെയ്തയാൾ" },
  { key: "applyLink", en: "Apply Link", ml: "അപേക്ഷാ ലിങ്ക്" },
  { key: "trackingId", en: "Tracking ID", ml: "ട്രാക്കിംഗ് ഐഡി" },
  { key: "notes", en: "Notes", ml: "കുറിപ്പുകൾ" },
  { key: "actions", en: "Actions", ml: "നടപടികൾ" },
];

const DEFAULT_COLUMN_ORDER: ApplicationColumnKey[] = APPLICATION_COLUMNS.map((c) => c.key);
const DEFAULT_HIDDEN_COLUMNS = new Set<ApplicationColumnKey>([
  "trackingId",
  "district",
  "mandalam",
  "applyLink",
  "notes",
]);
const DEFAULT_VISIBLE_COLUMNS: ApplicationColumnKey[] = DEFAULT_COLUMN_ORDER.filter(
  (k) => !DEFAULT_HIDDEN_COLUMNS.has(k)
);
const STORAGE_VISIBLE_COLUMNS_KEY = "vk_admin_applications_visible_columns_v5";
const STATUS_COLUMN_DEFAULT_MIGRATION_KEY = "vk_desktop_applications_status_column_default_v1";
const STORAGE_COLUMN_ORDER_KEY = "vk_admin_applications_column_order_v5";

const VALID_APPLICATION_COLUMN_KEYS = new Set<ApplicationColumnKey>(DEFAULT_COLUMN_ORDER);

function normalizeApplicationColumnOrder(order: ApplicationColumnKey[]): ApplicationColumnKey[] {
  const next: ApplicationColumnKey[] = [];
  for (const key of order) {
    if (VALID_APPLICATION_COLUMN_KEYS.has(key) && !next.includes(key)) next.push(key);
  }
  for (const key of DEFAULT_COLUMN_ORDER) {
    if (!next.includes(key)) next.push(key);
  }

  // Actions must always remain the right-most column.
  const actionsIndex = next.indexOf("actions");
  if (actionsIndex >= 0) next.splice(actionsIndex, 1);

  // District and Mandalam must appear before Local Body & Ward.
  const localBodyIndex = next.indexOf("localBodyWard");
  if (localBodyIndex >= 0) {
    for (const key of ["district", "mandalam"] as ApplicationColumnKey[]) {
      const keyIndex = next.indexOf(key);
      if (keyIndex > next.indexOf("localBodyWard")) {
        next.splice(keyIndex, 1);
        next.splice(next.indexOf("localBodyWard"), 0, key);
      }
    }
  }

  next.push("actions");
  return next;
}

const areaNames = [
  "Thiruvananthapuram Urban",
  "Kollam East",
  "Alappuzha North",
  "Kottayam West",
  "Idukki Central",
  "Ernakulam Metro",
  "Thrissur North",
  "Palakkad Rural",
];

const helpRequestNotes = [
  "Requested help with document upload and scheme application.",
  "Needs follow-up on a rejected application.",
  "Asked for guidance on income certificate requirements.",
  "Needs help linking Aadhaar with the bank account.",
  "Requested assistance completing the online application form.",
  "Asked for a status update on the submitted application.",
  "Requested a pension scheme eligibility check for the family.",
  "Needs help with land document verification.",
];

export function getHelpRequestNote(applicationId: string): string {
  const index = adminApplications.findIndex((item) => item.id === applicationId);
  return helpRequestNotes[(index >= 0 ? index : 0) % helpRequestNotes.length];
}

type SortByKey =
  | "appDate"
  | "applicantName"
  | "schemeName"
  | "schemeCategory"
  | "district"
  | "mandalam"
  | "localBody"
  | "wardNumber"
  | "createdBy"
  | "status"
  | "lastUpdated";

type SortOrder = "asc" | "desc";

const SORT_OPTIONS: {
  key: SortByKey;
  en: string;
  ml: string;
  defaultOrder: SortOrder;
  ascEn: string;
  ascMl: string;
  descEn: string;
  descMl: string;
}[] = [
  {
    key: "appDate",
    en: "Application Date",
    ml: "അപേക്ഷാ തീയതി",
    defaultOrder: "desc",
    descEn: "Newest First",
    descMl: "പുതിയത് ആദ്യം",
    ascEn: "Oldest First",
    ascMl: "പഴയത് ആദ്യം",
  },
  {
    key: "applicantName",
    en: "Applicant Name",
    ml: "അപേക്ഷകന്റെ പേര്",
    defaultOrder: "asc",
    ascEn: "A to Z",
    ascMl: "A മുതൽ Z വരെ",
    descEn: "Z to A",
    descMl: "Z മുതൽ A വരെ",
  },
  {
    key: "schemeName",
    en: "Scheme Name",
    ml: "പദ്ധതിയുടെ പേര്",
    defaultOrder: "asc",
    ascEn: "A to Z",
    ascMl: "A മുതൽ Z വരെ",
    descEn: "Z to A",
    descMl: "Z മുതൽ A വരെ",
  },
  {
    key: "schemeCategory",
    en: "Scheme Category",
    ml: "പദ്ധതി വിഭാഗം",
    defaultOrder: "asc",
    ascEn: "A to Z",
    ascMl: "A മുതൽ Z വരെ",
    descEn: "Z to A",
    descMl: "Z മുതൽ A വരെ",
  },
  {
    key: "district",
    en: "District",
    ml: "ജില്ല",
    defaultOrder: "asc",
    ascEn: "A to Z",
    ascMl: "A മുതൽ Z വരെ",
    descEn: "Z to A",
    descMl: "Z മുതൽ A വരെ",
  },
  {
    key: "mandalam",
    en: "Mandalam",
    ml: "മണ്ഡലം",
    defaultOrder: "asc",
    ascEn: "A to Z",
    ascMl: "A മുതൽ Z വരെ",
    descEn: "Z to A",
    descMl: "Z മുതൽ A വരെ",
  },
  {
    key: "localBody",
    en: "Local Body",
    ml: "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം",
    defaultOrder: "asc",
    ascEn: "A to Z",
    ascMl: "A മുതൽ Z വരെ",
    descEn: "Z to A",
    descMl: "Z മുതൽ A വരെ",
  },
  {
    key: "wardNumber",
    en: "Ward Number",
    ml: "വാർഡ് നമ്പർ",
    defaultOrder: "asc",
    ascEn: "Low to High",
    ascMl: "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്",
    descEn: "High to Low",
    descMl: "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്",
  },
  {
    key: "createdBy",
    en: "Assigned To",
    ml: "അസൈൻ ചെയ്തയാൾ",
    defaultOrder: "asc",
    ascEn: "A to Z",
    ascMl: "A മുതൽ Z വരെ",
    descEn: "Z to A",
    descMl: "Z മുതൽ A വരെ",
  },
  {
    key: "status",
    en: "Application Status",
    ml: "അപേക്ഷാ സ്റ്റാറ്റസ്",
    defaultOrder: "asc",
    ascEn: "Workflow Order",
    ascMl: "വർക്ക്ഫ്ലോ ക്രമം",
    descEn: "Reverse Workflow Order",
    descMl: "വിപരീത വർക്ക്ഫ്ലോ ക്രമം",
  },
  {
    key: "lastUpdated",
    en: "Last Updated",
    ml: "അവസാനം പുതുക്കിയത്",
    defaultOrder: "desc",
    descEn: "Recently Updated",
    descMl: "അടുത്തിടെ പുതുക്കിയത്",
    ascEn: "Oldest Updated",
    ascMl: "ഏറ്റവും പഴയത്",
  },
];

const DEFAULT_SORT_BY: SortByKey = "appDate";
const DEFAULT_SORT_ORDER: SortOrder = "desc";

// Sort fields offered inside Filter & Sort → Sort (application level).
const APPLICATION_SORT_KEYS: SortByKey[] = [
  "appDate",
  "applicantName",
  "schemeName",
  "schemeCategory",
  "district",
  "createdBy",
  "status",
];

type RichApplicationRecord = AdminApplication & {
  appStatus?: ApplicationStatus;
  area: string;
  orgDistrict: string;
  districtEn: string;
  districtMl: string;
  mandalamEn: string;
  mandalamMl: string;
  localBodyEn: string;
  localBodyMl: string;
  wardEn: string;
  wardMl: string;
  wardNumber: number | null;
  updatedAt: string;
  trackingId: string;
  reviewerDesignation: string;
  applyUrl: string;
  notes: string;
};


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

export function ApplicationsPage({
  beneficiariesOnly = false,
  helpRequests = false,
  schemeId,
  embedded = false,
}: {
  beneficiariesOnly?: boolean;
  helpRequests?: boolean;
  schemeId?: string;
  embedded?: boolean;
} = {}) {
  const { lang } = useLang();
  const navigate = useNavigate();
  const topSearchQuery = useAdminTopSearch();

  // Application Record state mapped to rich fields
  const sourceApplications = schemeId
    ? adminApplications.filter((application) => application.schemeId === schemeId)
    : adminApplications;
  const [applicationsList, setApplicationsList] = useState<RichApplicationRecord[]>(() =>
    sourceApplications.map((app, index) => {
      const distObj = districts.find((d) => d.id === app.districtId);
      const districtEn = distObj ? distObj.en : "";
      const districtMl = distObj ? distObj.ml : "";
      const orgDistName = districtEn || "Thiruvananthapuram";
      const areaName = areaNames[index % areaNames.length];
      const trackingId = `TRK-${String(880000 + index * 137).slice(0, 6)}`;
      const isUnassignedHelpRequest = helpRequests && index % 3 === 0;
      const assignedReviewer = isUnassignedHelpRequest ? "Not assigned" : app.reviewer;
      const reviewerDesig = isUnassignedHelpRequest
        ? "Unassigned"
        : reviewerDesignations[assignedReviewer] || getDesktopCreatorDesignation(assignedReviewer);

      const districtPanchayats = panchayats.filter((p) => p.districtId === app.districtId);
      const localBodyObj =
        districtPanchayats.length > 0
          ? districtPanchayats[index % districtPanchayats.length]
          : undefined;
      const localBodyEn = localBodyObj
        ? localBodyObj.type === "corporation"
          ? localBodyObj.en
          : localBodyObj.type === "municipality"
            ? `${localBodyObj.en} Municipality`
            : `${localBodyObj.en} Grama Panchayat`
        : "";
      const localBodyMl = localBodyObj
        ? localBodyObj.type === "corporation"
          ? localBodyObj.ml
          : localBodyObj.type === "municipality"
            ? `${localBodyObj.ml} മുനിസിപ്പാലിറ്റി`
            : `${localBodyObj.ml} ഗ്രാമപഞ്ചായത്ത്`
        : "";

      const lbWards = localBodyObj ? getWardsForLocalBody(localBodyObj.id) : [];
      const wardObj = lbWards.length > 0 ? lbWards[index % lbWards.length] : undefined;
      const wardEn = wardObj ? `Ward ${wardObj.number} — ${wardObj.nameEn}` : "";
      const wardMl = wardObj ? `വാർഡ് ${wardObj.number} — ${wardObj.nameMl}` : "";
      const wardNumber = wardObj ? wardObj.number : null;
      const updatedAt = new Date(
        new Date(app.submittedAt || app.createdAt).getTime() + ((index * 3) % 48) * 3600000
      ).toISOString();

      const districtConstituencies = constituencies.filter((c) => c.districtId === app.districtId);
      const mandalamObj =
        (wardObj?.constituencyId
          ? constituencies.find((c) => c.id === wardObj.constituencyId)
          : undefined) ??
        (districtConstituencies.length > 0
          ? districtConstituencies[index % districtConstituencies.length]
          : undefined);
      const mandalamEn = mandalamObj ? mandalamObj.en : "";
      const mandalamMl = mandalamObj ? mandalamObj.ml : "";

      let resolvedStatus = applicationStatuses[index % applicationStatuses.length];
      try {
        const rawProgress = window.localStorage.getItem(`vikasita_desktop_mock_progress_v1:${app.id}`);
        if (rawProgress) {
          const parsedProgress = JSON.parse(rawProgress) as { status?: string };
          if (parsedProgress.status && applicationStatuses.includes(parsedProgress.status as ApplicationStatus)) {
            resolvedStatus = parsedProgress.status as ApplicationStatus;
          }
        }
      } catch {
        // ignore storage errors
      }

      return {
        ...app,
        appStatus: resolvedStatus,
        area: areaName,
        orgDistrict: orgDistName,
        districtEn,
        districtMl,
        mandalamEn,
        mandalamMl,
        localBodyEn,
        localBodyMl,
        wardEn,
        wardMl,
        wardNumber,
        updatedAt,
        trackingId,
        reviewer: assignedReviewer,
        reviewerDesignation: reviewerDesig,
        applyUrl: `https://services.kerala.gov.in/scheme/${app.schemeId}/apply`,
        notes: helpRequestNotes[index % helpRequestNotes.length],
      };
    })
  );

  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);

  const statusCards = useMemo(() => {
    const statusOf = (record: RichApplicationRecord) => record.appStatus || record.queueStage || "";
    return [
      {
        id: "all" as AppStatusFilter,
        label: tr("Applications", "അപേക്ഷകൾ"),
        count: applicationsList.length,
        tone: "text-slate-900 dark:text-slate-100",
      },
      {
        id: "beneficiary" as AppStatusFilter,
        label: tr("Approved", "അംഗീകരിച്ചു"),
        count: applicationsList.filter((record) => ["Approved", "Completed"].includes(statusOf(record))).length,
        tone: "text-emerald-600 dark:text-emerald-400",
      },
      {
        id: "rejected" as AppStatusFilter,
        label: tr("Rejected", "നിരസിച്ചു"),
        count: applicationsList.filter((record) => statusOf(record) === "Rejected").length,
        tone: "text-rose-600 dark:text-rose-400",
      },
      {
        id: "review" as AppStatusFilter,
        label: tr("In Review", "പരിശോധനയിൽ"),
        count: applicationsList.filter((record) => statusOf(record) === "In Review").length,
        tone: "text-blue-600 dark:text-blue-400",
      },
      {
        id: "pending" as AppStatusFilter,
        label: tr("Pending", "തീർപ്പുകൽപ്പിക്കാത്തത്"),
        count: applicationsList.filter((record) => ["Document Verified", "Pending", "Checking documents"].includes(statusOf(record))).length,
        tone: "text-amber-600 dark:text-amber-400",
      },
    ];
  }, [applicationsList, lang]);

  const [editingRecord, setEditingRecord] = useState<RichApplicationRecord | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importDuplicateMode, setImportDuplicateMode] = useState<"skip" | "update">("skip");
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportScope, setExportScope] = useState<"filtered" | "all" | "selected">("filtered");
  const [exportFormat, setExportFormat] = useState<"csv" | "xlsx" | "pdf">("csv");
  const [exportColumnsMode, setExportColumnsMode] = useState<"visible" | "all">("visible");
  type AppFilterTab = "status" | "location" | "view" | "scheme" | "sort";
  type AppStatusFilter =
    | "all"
    | "beneficiary"
    | "rejected"
    | "review"
    | "pending"
    | "applied"
    | "application_received";
  type AppLocationLevel =
    | "state"
    | "region"
    | "org_district"
    | "mandalam"
    | "area"
    | "local_body"
    | "ward"
    | "booth";
  type AppViewScope = "my_view" | "team";
  type AppGroupBy =
    | "none"
    | "region"
    | "org_district"
    | "mandalam"
    | "area"
    | "local_body"
    | "ward"
    | "booth";
  type GroupSortBy = "count" | "name";

  const [activeFilterTab, setActiveFilterTab] = useState<AppFilterTab>(beneficiariesOnly || helpRequests ? "location" : "status");

  // Applied Filter & Sort states
  const [statusFilter, setStatusFilter] = useState<AppStatusFilter>(() => {
    if (embedded || typeof window === "undefined" || window.location.pathname !== "/admin/applications") return "all";
    const filter = new URLSearchParams(window.location.search).get("filter");
    return filter === "applied" || filter === "review" || filter === "rejected" || filter === "pending" ? filter : "all";
  });
  const [locationLevel, setLocationLevel] = useState<AppLocationLevel>("state");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [orgDistrictFilter, setOrgDistrictFilter] = useState<string>("all");
  const [mandalamFilter, setMandalamFilter] = useState<string>("all");
  const [areaFilter, setAreaFilter] = useState<string>("all");
  const [localBodyFilter, setLocalBodyFilter] = useState<string>("all");
  const [wardFilter, setWardFilter] = useState<string>("all");
  const [boothFilter, setBoothFilter] = useState<string>("all");
  const [viewScope, setViewScope] = useState<AppViewScope>("my_view");
  const [viewDesignation, setViewDesignation] = useState<string>("all");
  const [viewOfficers, setViewOfficers] = useState<string[]>([]);
  const [schemeDepartment, setSchemeDepartment] = useState<string>("all");
  const [schemeCategory, setSchemeCategory] = useState<string>("all");
  const [schemeIdFilters, setSchemeIdFilters] = useState<string[]>([]);
  const [groupBy, setGroupBy] = useState<AppGroupBy>("none");

  // Draft Filter & Sort states (committed only on Apply Filters)
  const [draftStatusFilter, setDraftStatusFilter] = useState<AppStatusFilter>("all");
  const [draftLocationLevel, setDraftLocationLevel] = useState<AppLocationLevel>("state");
  const [draftRegionFilter, setDraftRegionFilter] = useState<string>("all");
  const [draftOrgDistrictFilter, setDraftOrgDistrictFilter] = useState<string>("all");
  const [draftMandalamFilter, setDraftMandalamFilter] = useState<string>("all");
  const [draftAreaFilter, setDraftAreaFilter] = useState<string>("all");
  const [draftLocalBodyFilter, setDraftLocalBodyFilter] = useState<string>("all");
  const [draftWardFilter, setDraftWardFilter] = useState<string>("all");
  const [draftBoothFilter, setDraftBoothFilter] = useState<string>("all");
  const [draftViewScope, setDraftViewScope] = useState<AppViewScope>("my_view");
  const [draftViewDesignation, setDraftViewDesignation] = useState<string>("all");
  const [draftViewOfficers, setDraftViewOfficers] = useState<string[]>([]);
  const [draftSchemeDepartment, setDraftSchemeDepartment] = useState<string>("all");
  const [draftSchemeCategory, setDraftSchemeCategory] = useState<string>("all");
  const [draftSchemeIdFilters, setDraftSchemeIdFilters] = useState<string[]>([]);
  const [draftGroupBy, setDraftGroupBy] = useState<AppGroupBy>("none");
  const [groupSortBy, setGroupSortBy] = useState<GroupSortBy>("count");
  const [groupSortOrder, setGroupSortOrder] = useState<SortOrder>("desc");
  const [draftGroupSortBy, setDraftGroupSortBy] = useState<GroupSortBy>("count");
  const [draftGroupSortOrder, setDraftGroupSortOrder] = useState<SortOrder>("desc");
  const [schemeSearchOpen, setSchemeSearchOpen] = useState(false);
  const [schemeSearchQuery, setSchemeSearchQuery] = useState("");
  const [teamMemberSearchOpen, setTeamMemberSearchOpen] = useState(false);
  const [teamMemberSearchQuery, setTeamMemberSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedMonthDate, setSelectedMonthDate] = useState<Date>(new Date(2026, 9, 1));
  const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string>("This month");
  const [dateSelectionMode, setDateSelectionMode] = useState<"single" | "range">("single");
  const [selectedSingleDate, setSelectedSingleDate] = useState<Date>(new Date(2026, 9, 8));

  const handlePrevMonth = () => {
    setSelectedMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };
  const handleNextMonth = () => {
    setSelectedMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleSelectPreset = (preset: string) => {
    setSelectedPreset(preset);
    const now = new Date();
    if (preset === "All time") {
      setDateFilter("all");
    } else if (preset === "Today") {
      setSelectedSingleDate(now);
      setDateFilter("today");
    } else if (preset === "Yesterday") {
      const yest = new Date(now.getTime() - 86400000);
      setSelectedSingleDate(yest);
      setDateFilter("yesterday");
    } else if (preset === "This week") {
      setDateFilter("this_week");
    } else if (preset === "Last week") {
      setDateFilter("last_week");
    } else if (preset === "This month") {
      setSelectedMonthDate(new Date(2026, 9, 1));
      setDateFilter("this_month");
    } else if (preset === "Last month") {
      setDateFilter("last_month");
    } else if (preset === "This year") {
      setDateFilter("this_year");
    } else if (preset === "Last year") {
      setDateFilter("last_year");
    }
  };

  const formatSingleDateDisplay = (d: Date): string => {
    const dayName = d.toLocaleDateString("en-US", { weekday: "long" });
    const dayNum = String(d.getDate()).padStart(2, "0");
    const monthNum = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${dayName}, ${dayNum}/${monthNum}/${year}`;
  };
  const [customStartDate, setCustomRangeStart] = useState("");
  const [customEndDate, setCustomRangeEnd] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const openRecordDetails = (recordId: string) => {
    if (helpRequests) {
      void navigate({ to: "/admin/help-requests/$requestId", params: { requestId: recordId } });
      return;
    }
    void navigate({ to: "/admin/applications/$applicationId", params: { applicationId: recordId } });
  };

  const availableStatuses = useMemo(() => [...applicationStatuses], []);
  const availableSchemes = useMemo(() => {
    const list = schemes.map((s) => s.en);
    return Array.from(new Set(list)).sort();
  }, []);
  const availableCategories = useMemo(() => [
    "Agriculture",
    "Education",
    "Health",
    "Housing",
    "Pension & Welfare",
    "Women Welfare",
    "Employment",
    "MSME & Business",
  ], []);
  const availableDistricts = useMemo(() => districts.map((d) => d.en).sort(), []);
  const availableAreas = useMemo(() => Array.from(new Set(areaNames)).sort(), []);
  const availableCreatedBys = useMemo(() => Array.from(new Set(Object.keys(reviewerDesignations))).sort(), []);
  const manageableApplicationColumns = useMemo(
    () =>
      APPLICATION_COLUMNS.filter((column) => {
        if (!helpRequests && column.key === "notes") return false;
        if (
          helpRequests &&
          (column.key === "status" || column.key === "applyLink" || column.key === "trackingId")
        ) {
          return false;
        }
        return true;
      }),
    [helpRequests]
  );

  // Help Request keeps its default visible set, while all other columns stay
  // available through Manage Columns.
  useEffect(() => {
    if (!helpRequests) return;
    setColumnOrder(normalizeApplicationColumnOrder(DEFAULT_COLUMN_ORDER));
    setVisibleColumns(
      new Set<ApplicationColumnKey>([
        "appDate",
        "applicant",
        "district",
        "mandalam",
        "scheme",
        "createdBy",
        "actions",
      ])
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [helpRequests]);

  const [assignFor, setAssignFor] = useState<string | null>(null);
  const [assignQuery, setAssignQuery] = useState("");
  const [assignSelected, setAssignSelected] = useState<string[]>([]);
  const ASSIGNABLE_USERS = [
    { name: "Anand V. Nair", role: "Booth President", location: "Balaramapuram Booth 44, Thiruvananthapuram" },
    { name: "Neethu R. Menon", role: "Secretary", location: "Chathannoor Mandalam, Kollam" },
    { name: "Reshma S. Pillai", role: "Treasurer", location: "Thrissur Central, Thrissur" },
    { name: "C. Gokuldas", role: "Area President", location: "Palakkad, Palakkad" },
    { name: "Nimisha Subramanian", role: "General Secretary", location: "Ponnani, Malappuram" },
    { name: "C. Radhakrishnan", role: "District President", location: "Kannur, Kannur" },
  ];
  const [assignedOverrides, setAssignedOverrides] = useState<Record<string, string>>({});
  const [visibleColumns, setVisibleColumns] = useState<Set<ApplicationColumnKey>>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem(STORAGE_VISIBLE_COLUMNS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as unknown;
          if (Array.isArray(parsed)) {
            const validKeys = new Set(DEFAULT_COLUMN_ORDER);
            const filteredKeys = parsed.filter(
              (k): k is ApplicationColumnKey =>
                typeof k === "string" &&
                validKeys.has(k as ApplicationColumnKey) &&
                (helpRequests || k !== "notes")
            );
            if (filteredKeys.length > 0) {
              if (!embedded && !beneficiariesOnly && !helpRequests && window.location.pathname === "/admin/applications" && !window.localStorage.getItem(STATUS_COLUMN_DEFAULT_MIGRATION_KEY)) {
                filteredKeys.push("status");
              }
              return new Set<ApplicationColumnKey>([...filteredKeys, "actions"]);
            }
          }
        }
      } catch {
        // Ignore storage errors and use defaults
      }
    }
    return new Set(DEFAULT_VISIBLE_COLUMNS);
  });
  const [columnOrder, setColumnOrder] = useState<ApplicationColumnKey[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem(STORAGE_COLUMN_ORDER_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as unknown;
          if (Array.isArray(parsed)) {
            const validKeys = new Set(DEFAULT_COLUMN_ORDER);
            const deduped: ApplicationColumnKey[] = [];
            for (const item of parsed) {
              if (
                typeof item === "string" &&
                validKeys.has(item as ApplicationColumnKey) &&
                !deduped.includes(item as ApplicationColumnKey)
              ) {
                deduped.push(item as ApplicationColumnKey);
              }
            }
            for (const defKey of DEFAULT_COLUMN_ORDER) {
              if (!deduped.includes(defKey)) deduped.push(defKey);
            }
            return normalizeApplicationColumnOrder(deduped);
          }
        }
      } catch {
        // Ignore storage errors and use defaults
      }
    }
    return normalizeApplicationColumnOrder(DEFAULT_COLUMN_ORDER);
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        if (!embedded && !beneficiariesOnly && !helpRequests && window.location.pathname === "/admin/applications") {
          window.localStorage.setItem(STATUS_COLUMN_DEFAULT_MIGRATION_KEY, "1");
        }
        window.localStorage.setItem(
          STORAGE_VISIBLE_COLUMNS_KEY,
          JSON.stringify(Array.from(visibleColumns))
        );
      } catch {
        // Ignore storage errors
      }
    }
  }, [visibleColumns, embedded, beneficiariesOnly, helpRequests]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_COLUMN_ORDER_KEY, JSON.stringify(columnOrder));
      } catch {
        // Ignore storage errors
      }
    }
  }, [columnOrder]);
  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(null);
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);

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

  const handleDeleteRecord = (id: string) => {
    setApplicationsList((prev) => prev.filter((item) => item.id !== id));
    toast.success(lang === "ml" ? "അപേക്ഷ നീക്കം ചെയ്തു." : "Application deleted successfully.");
  };

  const handleBulkExport = () => {
    toast.success(
      lang === "ml"
        ? `${selectedIds.size} അപേക്ഷകളുടെ ഡാറ്റ എക്സ്പോർട്ട് ചെയ്തു.`
        : `Exported ${selectedIds.size} selected application(s).`
    );
  };

  const handleBulkDelete = () => {
    const count = selectedIds.size;
    setApplicationsList((prev) => prev.filter((item) => !selectedIds.has(item.id)));
    setSelectedIds(new Set());
    toast.success(
      lang === "ml"
        ? `${count} അപേക്ഷകൾ നീക്കം ചെയ്തു.`
        : `Deleted ${count} selected application(s).`
    );
  };

  const handleBulkEnable = () => {
    const count = selectedIds.size;
    setApplicationsList((prev) =>
      prev.map((item) => (selectedIds.has(item.id) ? { ...item, appStatus: "Approved" as ApplicationStatus } : item))
    );
    toast.success(
      lang === "ml"
        ? `${count} അപേക്ഷകൾ 'Beneficiaries' ആക്കി.`
        : `Enabled ${count} selected application(s).`
    );
  };

  const handleBulkDisable = () => {
    const count = selectedIds.size;
    setApplicationsList((prev) =>
      prev.map((item) => (selectedIds.has(item.id) ? { ...item, appStatus: "Rejected" as ApplicationStatus } : item))
    );
    toast.success(
      lang === "ml"
        ? `${count} അപേക്ഷകൾ 'Rejected' ആക്കി.`
        : `Disabled ${count} selected application(s).`
    );
  };

  const assignableUsersList = useMemo(() => [
    { id: "u1", name: "Anand V. Nair", nameMl: "ആനന്ദ് വി. നായർ", role: "Booth President", roleMl: "ബൂത്ത് പ്രസിഡന്റ്", location: "Balaramapuram Booth 44, Thiruvananthapuram", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" },
    { id: "u2", name: "Neethu R. Menon", nameMl: "നീതു ആർ. മേനോൻ", role: "Secretary", roleMl: "സെക്രട്ടറി", location: "Chathannoor Mandalam, Kollam", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80" },
    { id: "u3", name: "Reshma S. Pillai", nameMl: "രേഷ്മ എസ്. പിള്ള", role: "Treasurer", roleMl: "ട്രഷറർ", location: "Thrissur Central, Thrissur", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80" },
    { id: "u4", name: "C. Gokuldas", nameMl: "സി. ഗോകുൽദാസ്", role: "Area President", roleMl: "മേഖലാ പ്രസിഡന്റ്", location: "Palakkad, Palakkad", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80" },
    { id: "u5", name: "Nimisha Subramanian", nameMl: "നിമിഷ സുബ്രഹ്മണ്യൻ", role: "General Secretary", roleMl: "ജനറൽ സെക്രട്ടറി", location: "Ponnani, Malappuram", avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop&q=80" },
    { id: "u6", name: "Pranav Krishna", nameMl: "പ്രണവ് കൃഷ്ണ", role: "Karyakarta", roleMl: "കാര്യകർത്താവ്", location: "Vadakara, Kozhikode", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80" },
    { id: "u7", name: "C. Radhakrishnan", nameMl: "സി. രാധാകൃഷ്ണൻ", role: "District President", roleMl: "ജില്ലാ പ്രസിഡന്റ്", location: "Kannur, Kannur", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80" },
    { id: "u8", name: "M. L. Anjana", nameMl: "എം. എൽ. അഞ്ജന", role: "Vice President", roleMl: "വൈസ് പ്രസിഡന്റ്", location: "Alappuzha, Alappuzha", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80" },
    { id: "u9", name: "Anitha K.", nameMl: "അനിത കെ.", role: "Senior Superintendent", roleMl: "സീനിയർ സൂപ്പർവൈസർ", location: "District Office, Thiruvananthapuram", avatar: "https://images.unsplash.com/photo-1548142813-c348350df52b?w=150&auto=format&fit=crop&q=80" },
    { id: "u10", name: "Rahul M.", nameMl: "രാഹുൽ എം.", role: "Booth President", roleMl: "ബൂത്ത് പ്രസിഡന്റ്", location: "Welfare Cell, Ernakulam", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80" },
  ], []);

  const [isAssignDrawerOpen, setIsAssignDrawerOpen] = useState(false);
  const [selectedAssignUserIds, setSelectedAssignUserIds] = useState<Set<string>>(
    new Set(["u1", "u2", "u3"])
  );
  const [assignUserSearch, setAssignUserSearch] = useState<string>("");
  const [assignTargetAppId, setAssignTargetAppId] = useState<string | null>(null);

  const [drawerSelectedDesignations, setDrawerSelectedDesignations] = useState<string[]>([]);
  const [drawerSelectedRegions, setDrawerSelectedRegions] = useState<string[]>([]);
  const [drawerSelectedOrgDistricts, setDrawerSelectedOrgDistricts] = useState<string[]>([]);
  const [drawerSelectedMandalams, setDrawerSelectedMandalams] = useState<string[]>([]);
  const [drawerSelectedAreas, setDrawerSelectedAreas] = useState<string[]>([]);
  const [drawerSelectedBooths, setDrawerSelectedBooths] = useState<string[]>([]);

  const drawerActiveFilterCount =
    drawerSelectedDesignations.length +
    drawerSelectedRegions.length +
    drawerSelectedOrgDistricts.length +
    drawerSelectedMandalams.length +
    drawerSelectedAreas.length +
    drawerSelectedBooths.length;

  const availDesignations = useMemo(() => ["Booth President", "Secretary", "Treasurer", "Area President", "General Secretary", "Karyakarta", "District President", "Vice President"], []);
  const availRegions = useMemo(() => ["South Zone", "Central Zone", "North Zone"], []);
  const availOrgDistricts = useMemo(() => ["Thiruvananthapuram", "Kollam", "Thrissur", "Palakkad", "Malappuram", "Kozhikode", "Kannur", "Alappuzha"], []);
  const availMandalams = useMemo(() => ["Balaramapuram", "Chathannoor", "Thrissur Central", "Palakkad City", "Ponnani", "Vadakara", "Kannur Urban"], []);
  const availAreas = useMemo(() => ["Area 1", "Area 2", "Area 3"], []);
  const availBooths = useMemo(() => ["Booth 44", "Booth 12", "Booth 88"], []);

  const filteredAssignableUsers = useMemo(() => {
    let list = assignableUsersList;
    if (drawerSelectedDesignations.length > 0) {
      list = list.filter((u) => drawerSelectedDesignations.includes(u.role));
    }
    if (assignUserSearch.trim()) {
      const q = assignUserSearch.toLowerCase();
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q) ||
          u.location.toLowerCase().includes(q)
      );
    }
    return list;
  }, [assignableUsersList, assignUserSearch, drawerSelectedDesignations]);

  const toggleSelectUser = (id: string) => {
    setSelectedAssignUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAllUsers = () => {
    if (selectedAssignUserIds.size === filteredAssignableUsers.length) {
      setSelectedAssignUserIds(new Set());
    } else {
      setSelectedAssignUserIds(new Set(filteredAssignableUsers.map((u) => u.id)));
    }
  };

  const handleBulkAssign = () => {
    setAssignTargetAppId(null);
    setAssignUserSearch("");
    setSelectedAssignUserIds(new Set(["u1", "u2", "u3"]));
    setIsAssignDrawerOpen(true);
  };

  const handleConfirmAssign = () => {
    if (selectedAssignUserIds.size === 0) {
      toast.error(lang === "ml" ? "ദയവായി കുറഞ്ഞത് ഒരു ഉപയോക്താവിനെ തിരഞ്ഞെടുക്കുക." : "Please select at least one user.");
      return;
    }

    const assignedUsers = assignableUsersList.filter((u) => selectedAssignUserIds.has(u.id));
    const primaryUser = assignedUsers[0]?.name || "Assigned User";
    const primaryDesig = assignedUsers[0]?.role || "Officer";

    if (assignTargetAppId) {
      setApplicationsList((prev) =>
        prev.map((item) =>
          item.id === assignTargetAppId
            ? { ...item, reviewer: primaryUser, reviewerDesignation: primaryDesig }
            : item
        )
      );
      toast.success(
        lang === "ml"
          ? `'${primaryUser}' അപേക്ഷയ്ക്ക് അസൈൻ ചെയ്തു.`
          : `Assigned application to ${primaryUser}.`
      );
    } else {
      const count = selectedIds.size > 0 ? selectedIds.size : applicationsList.length;
      setApplicationsList((prev) =>
        prev.map((item) =>
          selectedIds.has(item.id) || selectedIds.size === 0
            ? { ...item, reviewer: primaryUser, reviewerDesignation: primaryDesig }
            : item
        )
      );
      toast.success(
        lang === "ml"
          ? `${count} അപേക്ഷകൾ '${primaryUser}' ന് അസൈൻ ചെയ്തു.`
          : `Assigned ${count} application(s) to ${primaryUser}.`
      );
    }

    setIsAssignDrawerOpen(false);
  };

  const handleBulkMessage = () => {
    toast.info(
      lang === "ml"
        ? `${selectedIds.size} അപേക്ഷകർക്ക് സന്ദേശം അയയ്ക്കുന്നു.`
        : `Sending message to ${selectedIds.size} selected applicant(s).`
    );
  };

  const handleBulkMessageUser = () => {
    toast.info(
      lang === "ml"
        ? `${selectedIds.size} അപേക്ഷകളിലെ ഉപയോക്താക്കൾക്ക് സന്ദേശം അയയ്ക്കുന്നു.`
        : `Sending message to user(s) for ${selectedIds.size} selected application(s).`
    );
  };

  const handleUpdateStatus = (id: string, newStatus: ApplicationStatus) => {
    setApplicationsList((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, appStatus: newStatus, queueStage: newStatus === "Approved" ? "Completed" : ("New" as QueueStage) }
          : item
      )
    );
    try {
      const key = `vikasita_desktop_mock_progress_v1:${id}`;
      const existingRaw = window.localStorage.getItem(key);
      const existing = existingRaw ? (JSON.parse(existingRaw) as Record<string, unknown>) : {};
      window.localStorage.setItem(
        key,
        JSON.stringify({
          events: Array.isArray(existing.events) ? existing.events : [],
          statusChanges: Array.isArray(existing.statusChanges) ? existing.statusChanges : [],
          ...existing,
          status: newStatus,
        })
      );
    } catch {
      // ignore storage errors
    }
    toast.success(
      lang === "ml"
        ? `സ്റ്റാറ്റസ് '${newStatus}' എന്ന് മാറ്റി.`
        : `Status updated to '${newStatus}'.`
    );
  };

  const handleAssignUser = (id: string, newUser: string) => {
    setApplicationsList((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              reviewer: newUser,
        reviewerDesignation: reviewerDesignations[newUser] || getDesktopCreatorDesignation(newUser),
            }
          : item
      )
    );
    toast.success(
      lang === "ml"
        ? `'${newUser}' ബാധ്യസ്ഥനാക്കി അസൈൻ ചെയ്തു.`
        : `Assigned application to ${newUser}.`
    );
  };

  const toggleColumn = (key: ApplicationColumnKey) => {
    if (key === "actions") return;
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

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
    setColumnOrder(normalizeApplicationColumnOrder(nextOrder));
    setDraggedColumnIndex(null);
  };

  const regionDistrictIds: Record<string, string[]> = {
    "reg-south": ["tvm", "klm", "ptm", "alp"],
    "reg-central": ["ktm", "idk", "ekm", "tsr", "pkd"],
    "reg-north": ["mlp", "kkd", "wyd", "knr", "ksd"],
  };

  const recordRegionId = (record: RichApplicationRecord) =>
    Object.entries(regionDistrictIds).find(([, ids]) => ids.includes(record.districtId))?.[0] ?? "";

  const GROUP_LEVEL_META: { value: AppGroupBy; en: string; ml: string }[] = [
    { value: "region", en: "Region", ml: "മേഖല" },
    { value: "org_district", en: "Organisational District", ml: "സംഘടനാ ജില്ല" },
    { value: "mandalam", en: "Assembly Mandalam", ml: "അസംബ്ലി മണ്ഡലം" },
    { value: "area", en: "Area", ml: "ഏരിയ" },
    { value: "local_body", en: "Local Body", ml: "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം" },
    { value: "ward", en: "Ward", ml: "വാർഡ്" },
    { value: "booth", en: "Booth", ml: "ബൂത്ത്" },
  ];

  // Map a revenue district to the organisational districts that belong to it,
  // so grouping can use the 30-organisational-district master rather than the
  // revenue district name stored on the record.
  const orgDistrictsByPrefix = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const od of organisationalDistricts) {
      const prefix = od.id.replace(/^od-/, "").split("-")[0];
      if (!map[prefix]) map[prefix] = [];
      map[prefix].push(od.id);
    }
    return map;
  }, []);

  const stableHash = (value: string) => {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
      hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
    }
    return hash;
  };

  // Child organisation levels that can be grouped once a View By level is chosen.
  const groupOptionsForLevel = (level: AppLocationLevel): AppGroupBy[] => {
    switch (level) {
      case "state":
        return ["region", "org_district", "mandalam"];
      case "region":
        return ["org_district", "mandalam"];
      case "org_district":
        return ["mandalam"];
      case "mandalam":
        return ["area"];
      case "area":
        return ["local_body"];
      case "local_body":
        return ["ward"];
      case "ward":
        return ["booth"];
      case "booth":
      default:
        return [];
    }
  };

  const orgDistMatchesRecord = (orgDistId: string, record: RichApplicationRecord) => {
    const od = organisationalDistricts.find((o) => o.id === orgDistId);
    if (!od) return true;
    const odLower = od.en.toLowerCase();
    const recDist = (record.districtEn || record.orgDistrict || "").toLowerCase();
    if (odLower.includes(recDist) || recDist.includes(odLower)) return true;
    if (orgDistId.startsWith("od-tvm") && record.districtId === "tvm") return true;
    if (orgDistId.startsWith("od-klm") && record.districtId === "klm") return true;
    if (orgDistId.startsWith("od-pta") && record.districtId === "pta") return true;
    if (orgDistId.startsWith("od-alp") && record.districtId === "alp") return true;
    if (orgDistId.startsWith("od-ktm") && record.districtId === "ktm") return true;
    if (orgDistId.startsWith("od-idk") && record.districtId === "idk") return true;
    if (orgDistId.startsWith("od-ekm") && record.districtId === "ekm") return true;
    if (orgDistId.startsWith("od-tsr") && record.districtId === "tsr") return true;
    if (orgDistId.startsWith("od-pkd") && record.districtId === "pkd") return true;
    if (orgDistId.startsWith("od-mlp") && record.districtId === "mlp") return true;
    if (orgDistId.startsWith("od-kkd") && record.districtId === "kkd") return true;
    if (orgDistId.startsWith("od-wyd") && record.districtId === "wyd") return true;
    if (orgDistId.startsWith("od-knr") && record.districtId === "knr") return true;
    if (orgDistId.startsWith("od-ksd") && record.districtId === "ksd") return true;
    return false;
  };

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

  const draftLocationRecords = useMemo(() => {
    return applicationsList.filter((rec) => {
      if (draftOrgDistrictFilter !== "all" && !orgDistMatchesRecord(draftOrgDistrictFilter, rec)) return false;
      return true;
    });
  }, [applicationsList, draftOrgDistrictFilter]);

  const availableMandalamsForDraft = useMemo(() => {
    return Array.from(new Set(draftLocationRecords.map((r) => r.mandalamEn).filter(Boolean))).sort();
  }, [draftLocationRecords]);

  const availableAreasForDraft = useMemo(() => {
    return Array.from(
      new Set(
        draftLocationRecords
          .filter((r) => draftMandalamFilter === "all" || r.mandalamEn === draftMandalamFilter)
          .map((r) => r.area)
          .filter(Boolean)
      )
    ).sort();
  }, [draftLocationRecords, draftMandalamFilter]);

  const availableLocalBodiesForDraft = useMemo(() => {
    return Array.from(
      new Set(
        draftLocationRecords
          .filter(
            (r) =>
              (draftMandalamFilter === "all" || r.mandalamEn === draftMandalamFilter) &&
              (draftAreaFilter === "all" || r.area === draftAreaFilter)
          )
          .map((r) => r.localBodyEn)
          .filter(Boolean)
      )
    ).sort();
  }, [draftLocationRecords, draftMandalamFilter, draftAreaFilter]);

  const availableWardsForDraft = useMemo(() => {
    return Array.from(
      new Set(
        draftLocationRecords
          .filter(
            (r) =>
              (draftMandalamFilter === "all" || r.mandalamEn === draftMandalamFilter) &&
              (draftAreaFilter === "all" || r.area === draftAreaFilter) &&
              (draftLocalBodyFilter === "all" || r.localBodyEn === draftLocalBodyFilter)
          )
          .map((r) => r.wardEn)
          .filter(Boolean)
      )
    ).sort();
  }, [draftLocationRecords, draftMandalamFilter, draftAreaFilter, draftLocalBodyFilter]);

  const availableBoothsForDraft = useMemo(() => {
    return ["Booth 101", "Booth 102", "Booth 103", "Booth 104", "Booth 105"];
  }, []);

  const filtered = useMemo(() => {
    return applicationsList.filter((record) => {
      const q = topSearchQuery.trim().toLowerCase();
      const nameEn = getApplicantName(record.applicant, "en").toLowerCase();
      const nameMl = record.applicant.toLowerCase();

      const searchMatch =
        !q ||
        nameEn.includes(q) ||
        nameMl.includes(q) ||
        record.id.toLowerCase().includes(q) ||
        record.reference.toLowerCase().includes(q) ||
        record.trackingId.toLowerCase().includes(q) ||
        record.area.toLowerCase().includes(q) ||
        record.orgDistrict.toLowerCase().includes(q) ||
        record.schemeId.toLowerCase().includes(q);

      const st = record.appStatus || record.queueStage || "";
      if (beneficiariesOnly && st !== "Approved" && st !== "Completed") return false;
      const statusMatch =
        statusFilter === "all"
          ? true
          : statusFilter === "beneficiary"
            ? st === "Approved" || st === "Completed"
            : statusFilter === "rejected"
              ? st === "Rejected"
              : statusFilter === "review"
                ? st === "In Review"
                : statusFilter === "pending"
                  ? st === "Document Verified" || st === "Pending" || st === "Checking documents"
                  : statusFilter === "applied"
                    ? st === "Applied" || st === "Submitted" || st === "Ready to submit"
                    : statusFilter === "application_received"
                      ? st === "Received" || st === "New" || st === "Follow-up needed"
                      : true;

      const regionMatch =
        regionFilter === "all" ||
        (regionDistrictIds[regionFilter] || []).includes(record.districtId);

      const orgDistrictMatch =
        orgDistrictFilter === "all" || orgDistMatchesRecord(orgDistrictFilter, record);

      const mandalamMatch =
        mandalamFilter === "all" || record.mandalamEn === mandalamFilter;

      const areaMatch =
        areaFilter === "all" || record.area === areaFilter;

      const localBodyMatch =
        localBodyFilter === "all" || record.localBodyEn === localBodyFilter;

      const wardMatch =
        wardFilter === "all" || record.wardEn === wardFilter;

      const viewMatch =
        viewScope === "my_view"
          ? true
          : (viewDesignation === "all" || reviewerDesignations[record.reviewer] === viewDesignation) &&
            (viewOfficers.length === 0 || viewOfficers.includes(record.reviewer));

      const sch = schemes.find((s) => s.id === record.schemeId);
      const schemeDeptMatch =
        schemeDepartment === "all" || (sch ? sch.ministry.en === schemeDepartment : false);
      const schemeCatMatch =
        schemeCategory === "all" || (sch ? sch.category === schemeCategory : false);
      const schemeIdMatch =
        schemeIdFilters.length === 0 || schemeIdFilters.includes(record.schemeId);

      let dateMatch = true;
      if (dateFilter !== "all") {
        const recordDateObj = new Date(record.submittedAt || record.createdAt || Date.now());
        const recordTime = recordDateObj.getTime();
        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;
        if (dateFilter === "today") {
          dateMatch = now - recordTime <= oneDay;
        } else if (dateFilter === "yesterday") {
          dateMatch = now - recordTime <= 2 * oneDay && now - recordTime > oneDay;
        } else if (dateFilter === "week" || dateFilter === "7days" || dateFilter === "this_week") {
          dateMatch = now - recordTime <= 7 * oneDay;
        } else if (dateFilter === "last_week") {
          dateMatch = now - recordTime <= 14 * oneDay && now - recordTime > 7 * oneDay;
        } else if (dateFilter === "month" || dateFilter === "30days" || dateFilter === "this_month") {
          dateMatch = now - recordTime <= 30 * oneDay;
        } else if (dateFilter === "last_month") {
          dateMatch = now - recordTime <= 60 * oneDay && now - recordTime > 30 * oneDay;
        } else if (dateFilter === "year" || dateFilter === "this_year") {
          dateMatch = now - recordTime <= 365 * oneDay;
        } else if (dateFilter === "last_year") {
          dateMatch = now - recordTime <= 730 * oneDay && now - recordTime > 365 * oneDay;
        } else if (dateFilter === "single_date") {
          dateMatch =
            recordDateObj.getDate() === selectedSingleDate.getDate() &&
            recordDateObj.getMonth() === selectedSingleDate.getMonth() &&
            recordDateObj.getFullYear() === selectedSingleDate.getFullYear();
        } else if (dateFilter === "month_pick") {
          dateMatch =
            recordDateObj.getMonth() === selectedMonthDate.getMonth() &&
            recordDateObj.getFullYear() === selectedMonthDate.getFullYear();
        }
      }

      return (
        searchMatch &&
        statusMatch &&
        regionMatch &&
        orgDistrictMatch &&
        mandalamMatch &&
        areaMatch &&
        localBodyMatch &&
        wardMatch &&
        viewMatch &&
        schemeDeptMatch &&
        schemeCatMatch &&
        schemeIdMatch &&
        dateMatch
      );
    });
  }, [
    applicationsList,
    topSearchQuery,
    statusFilter,
    regionFilter,
    orgDistrictFilter,
    mandalamFilter,
    areaFilter,
    localBodyFilter,
    wardFilter,
    viewScope,
    viewDesignation,
    viewOfficers,
    schemeDepartment,
    schemeCategory,
    schemeIdFilters,
    dateFilter,
    selectedMonthDate,
    selectedSingleDate,
  ]);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  const [sortBy, setSortBy] = useState<SortByKey>(DEFAULT_SORT_BY);
  const [sortOrder, setSortOrder] = useState<SortOrder>(DEFAULT_SORT_ORDER);
  const [isSortPopoverOpen, setIsSortPopoverOpen] = useState(false);
  const [draftSortBy, setDraftSortBy] = useState<SortByKey>(DEFAULT_SORT_BY);
  const [draftSortOrder, setDraftSortOrder] = useState<SortOrder>(DEFAULT_SORT_ORDER);
  const isNonDefaultSort = sortBy !== DEFAULT_SORT_BY || sortOrder !== DEFAULT_SORT_ORDER;

  const sorted = useMemo(() => {
    const collator = new Intl.Collator(lang === "ml" ? "ml-IN" : "en", {
      sensitivity: "base",
      numeric: true,
    });

    const isMissingStr = (val?: string | null) => {
      const s = (val ?? "").trim();
      return !s || s === "—";
    };

    const compareStrings = (aRaw?: string | null, bRaw?: string | null) => {
      const aMiss = isMissingStr(aRaw);
      const bMiss = isMissingStr(bRaw);
      if (aMiss && bMiss) return 0;
      if (aMiss) return 1;
      if (bMiss) return -1;
      const cmp = collator.compare(aRaw!.trim(), bRaw!.trim());
      return sortOrder === "asc" ? cmp : -cmp;
    };

    const compareNumbers = (aNum?: number | null, bNum?: number | null) => {
      const aMiss = aNum === null || aNum === undefined || Number.isNaN(aNum);
      const bMiss = bNum === null || bNum === undefined || Number.isNaN(bNum);
      if (aMiss && bMiss) return 0;
      if (aMiss) return 1;
      if (bMiss) return -1;
      const cmp = aNum! - bNum!;
      return sortOrder === "asc" ? cmp : -cmp;
    };

    const compareDates = (aDate?: string | null, bDate?: string | null) => {
      const aTime = aDate ? new Date(aDate).getTime() : NaN;
      const bTime = bDate ? new Date(bDate).getTime() : NaN;
      const aMiss = Number.isNaN(aTime);
      const bMiss = Number.isNaN(bTime);
      if (aMiss && bMiss) return 0;
      if (aMiss) return 1;
      if (bMiss) return -1;
      const cmp = aTime - bTime;
      return sortOrder === "asc" ? cmp : -cmp;
    };

    const getGroupVal = (rec: RichApplicationRecord) => {
      switch (groupBy) {
        case "region": {
          const regionId = recordRegionId(rec);
          const region = regions.find((r) => r.id === regionId);
          return region ? (lang === "ml" ? region.ml : region.en) : "";
        }
        case "org_district":
          // Assigned round-robin in the grouping pass so each organisational
          // district receives an even share of its revenue district's records.
          return "";
        case "mandalam":
          return lang === "ml" ? rec.mandalamMl : rec.mandalamEn;
        case "area":
          return rec.area;
        case "local_body":
          return lang === "ml" ? rec.localBodyMl : rec.localBodyEn;
        case "ward":
          return lang === "ml" ? rec.wardMl : rec.wardEn;
        case "booth":
          return String((rec as unknown as { booth?: string }).booth ?? "");
        default:
          return "";
      }
    };

    return [...filtered].sort((a, b) => {
      if (groupBy !== "none") {
        const gCmp = collator.compare(getGroupVal(a), getGroupVal(b));
        if (gCmp !== 0) return gCmp;
      }
      switch (sortBy) {
        case "appDate":
          return compareDates(a.submittedAt || a.createdAt, b.submittedAt || b.createdAt);
        case "lastUpdated":
          return compareDates(a.updatedAt || a.submittedAt || a.createdAt, b.updatedAt || b.submittedAt || b.createdAt);
        case "applicantName":
          return compareStrings(getApplicantName(a.applicant, lang), getApplicantName(b.applicant, lang));
        case "schemeName": {
          const sa = schemes.find((s) => s.id === a.schemeId);
          const sb = schemes.find((s) => s.id === b.schemeId);
          return compareStrings(
            sa ? (lang === "ml" ? sa.ml : sa.en) : a.schemeId,
            sb ? (lang === "ml" ? sb.ml : sb.en) : b.schemeId
          );
        }
        case "schemeCategory": {
          const sa = schemes.find((s) => s.id === a.schemeId);
          const sb = schemes.find((s) => s.id === b.schemeId);
          return compareStrings(sa?.category ?? "", sb?.category ?? "");
        }
        case "district":
          return compareStrings(
            lang === "ml" ? a.districtMl : a.districtEn,
            lang === "ml" ? b.districtMl : b.districtEn
          );
        case "mandalam":
          return compareStrings(
            lang === "ml" ? a.mandalamMl : a.mandalamEn,
            lang === "ml" ? b.mandalamMl : b.mandalamEn
          );
        case "localBody":
          return compareStrings(
            lang === "ml" ? a.localBodyMl : a.localBodyEn,
            lang === "ml" ? b.localBodyMl : b.localBodyEn
          );
        case "wardNumber":
          return compareNumbers(a.wardNumber, b.wardNumber);
        case "createdBy":
          return compareStrings(a.reviewer, b.reviewer);
        case "status": {
          const idxA = a.appStatus ? applicationStatuses.indexOf(a.appStatus) : -1;
          const idxB = b.appStatus ? applicationStatuses.indexOf(b.appStatus) : -1;
          return compareNumbers(idxA >= 0 ? idxA : null, idxB >= 0 ? idxB : null);
        }
        default:
          return 0;
      }
    });
  }, [filtered, groupBy, sortBy, sortOrder, lang]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    topSearchQuery,
    statusFilter,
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
    groupBy,
    dateFilter,
    selectedMonthDate,
    selectedSingleDate,
    sortBy,
    sortOrder,
  ]);

  const totalPages = useMemo(() => Math.ceil(sorted.length / pageSize) || 1, [sorted.length, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const visible = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage, pageSize]);

  // Grouped view (desktop table): organisation-level accordion with name + counts.
  const isGroupedView = groupBy !== "none";
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => new Set());

  const hasBoothData = useMemo(
    () => sorted.some((record) => Boolean((record as unknown as { booth?: string }).booth)),
    [sorted]
  );

  // Group By options depend on the organisation level chosen in View By.
  const applicableGroupOptions = useMemo<AppGroupBy[]>(
    () => groupOptionsForLevel(locationLevel).filter((opt) => opt !== "booth" || hasBoothData),
    [locationLevel, hasBoothData]
  );
  const draftApplicableGroupOptions = useMemo<AppGroupBy[]>(
    () => groupOptionsForLevel(draftLocationLevel).filter((opt) => opt !== "booth" || hasBoothData),
    [draftLocationLevel, hasBoothData]
  );

  type ApplicationGroupCounts = {
    total: number;
    beneficiaries: number;
    rejected: number;
    inReview: number;
    pending: number;
    applied: number;
    received: number;
  };
  type ApplicationGroup = {
    key: string;
    label: string;
    count: number;
    rows: RichApplicationRecord[];
    counts: ApplicationGroupCounts;
  };

  const groupedApplications = useMemo(() => {
    if (!isGroupedView) return [] as ApplicationGroup[];
    const buckets = new Map<string, ApplicationGroup>();
    const emptyCounts = (): ApplicationGroupCounts => ({
      total: 0,
      beneficiaries: 0,
      rejected: 0,
      inReview: 0,
      pending: 0,
      applied: 0,
      received: 0,
    });
    const orgAssignment = new Map<string, string>();
    if (groupBy === "org_district") {
      const byDistrict = new Map<string, RichApplicationRecord[]>();
      for (const rec of filtered) {
        const list = byDistrict.get(rec.districtId) ?? [];
        list.push(rec);
        byDistrict.set(rec.districtId, list);
      }
      for (const [districtId, list] of byDistrict) {
        const candidates = orgDistrictsByPrefix[districtId] || [];
        if (!candidates.length) continue;
        const ordered = [...list].sort((a, b) => a.id.localeCompare(b.id));
        let pointer = 0;
        let block = 0;
        while (pointer < ordered.length) {
          const size = 25 + (block % 6) * 2;
          const slice = ordered.slice(pointer, pointer + size);
          const target = candidates[block % candidates.length];
          slice.forEach((rec) => orgAssignment.set(rec.id, target));
          pointer += size;
          block += 1;
        }
      }
    }
    for (const record of sorted) {
      let raw = "";
      switch (groupBy) {
        case "region": {
          const regionId = recordRegionId(record);
          const region = regions.find((r) => r.id === regionId);
          raw = region ? (lang === "ml" ? region.ml : region.en) : "";
          break;
        }
        case "org_district": {
          const picked = orgAssignment.get(record.id) ?? "";
          const od = organisationalDistricts.find((item) => item.id === picked);
          raw = od ? (lang === "ml" ? od.ml : od.en) : record.orgDistrict || record.districtEn;
          break;
        }
        case "mandalam":
          raw = lang === "ml" ? record.mandalamMl : record.mandalamEn;
          break;
        case "area":
          raw = record.area;
          break;
        case "local_body":
          raw = lang === "ml" ? record.localBodyMl : record.localBodyEn;
          break;
        case "ward":
          raw = lang === "ml" ? record.wardMl : record.wardEn;
          break;
        case "booth":
          raw = String((record as unknown as { booth?: string }).booth ?? "");
          break;
        default:
          raw = "";
      }
      const label = (raw ?? "").trim() || (lang === "ml" ? "നിർവ്വചിക്കാത്തത്" : "Unspecified");
      let group = buckets.get(label);
      if (!group) {
        group = { key: label, label, count: 0, rows: [], counts: emptyCounts() };
        buckets.set(label, group);
      }
      group.count += 1;
      group.rows.push(record);

      // Total is derived, never counted independently: it must equal the sum of
      // the four reported buckets. Every other workflow state falls into Pending.
      const status = record.appStatus || record.queueStage || "";
      if (status === "Approved" || status === "Completed") group.counts.beneficiaries += 1;
      else if (status === "Rejected") group.counts.rejected += 1;
      else if (status === "In Review") group.counts.inReview += 1;
      else group.counts.pending += 1;
      group.counts.total =
        group.counts.beneficiaries +
        group.counts.rejected +
        group.counts.inReview +
        group.counts.pending;
    }
    // Group order is controlled by Group Sort By / Group Sort Order.
    const labelCollator = new Intl.Collator(lang === "ml" ? "ml-IN" : "en", {
      sensitivity: "base",
      numeric: true,
    });
    return Array.from(buckets.values()).sort((a, b) => {
      if (groupSortBy === "name") {
        const cmp = labelCollator.compare(a.label, b.label);
        return groupSortOrder === "asc" ? cmp : -cmp;
      }
      const cmp = a.count - b.count;
      const byCount = groupSortOrder === "desc" ? -cmp : cmp;
      return byCount || labelCollator.compare(a.label, b.label);
    });
  }, [isGroupedView, groupBy, lang, sorted, groupSortBy, groupSortOrder]);

  const groupedRenderItems = useMemo(() => {
    if (!isGroupedView) {
      return visible.map((record) => ({ kind: "row" as const, record }));
    }
    const items: (
      | { kind: "group"; key: string; label: string; count: number; counts: ApplicationGroupCounts }
      | { kind: "row"; record: RichApplicationRecord; grouped?: boolean }
    )[] = [];
    for (const group of groupedApplications) {
      items.push({
        kind: "group",
        key: group.key,
        label: group.label,
        count: group.count,
        counts: group.counts,
      });
      if (expandedGroups.has(group.key)) {
        for (const record of group.rows) items.push({ kind: "row", record, grouped: true });
      }
    }
    return items;
  }, [isGroupedView, visible, groupedApplications, expandedGroups]);

  useEffect(() => {
    setExpandedGroups(new Set());
  }, [groupBy, topSearchQuery, statusFilter, regionFilter, orgDistrictFilter, mandalamFilter, areaFilter, localBodyFilter, wardFilter, boothFilter, viewScope, viewDesignation, dateFilter]);

  // If the organisation level changes so that the applied grouping is no longer
  // a valid child level, fall back to the standard (ungrouped) table.
  useEffect(() => {
    if (groupBy !== "none" && !applicableGroupOptions.includes(groupBy)) {
      setGroupBy("none");
      setExpandedGroups(new Set());
    }
  }, [applicableGroupOptions, groupBy]);

  const toggleGroup = (key: string) => {
    setExpandedGroups((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const tableColumnCount =
    1 +
    columnOrder.filter(
      (colKey) => visibleColumns.has(colKey) && !(beneficiariesOnly && colKey === "status")
    ).length;

  // Compact circular counters shown once per accordion row. Labels live in a
  // shared statistics header so they are not repeated on every group.
  const GROUP_COUNT_COLUMNS: {
    key: keyof ApplicationGroupCounts;
    en: string;
    ml: string;
    tone: string;
  }[] = [
    {
      key: "total",
      en: "Total",
      ml: "ആകെ",
      tone: "bg-slate-700 text-white dark:bg-slate-600",
    },
    {
      key: "beneficiaries",
      en: "Beneficiaries",
      ml: "ഗുണഭോക്താക്കൾ",
      tone: "bg-emerald-600 text-white",
    },
    {
      key: "rejected",
      en: "Rejected",
      ml: "നിരസിച്ചവ",
      tone: "bg-red-600 text-white",
    },
    {
      key: "inReview",
      en: "In Review",
      ml: "പരിശോധനയിൽ",
      tone: "bg-blue-600 text-white",
    },
    {
      key: "pending",
      en: "Pending",
      ml: "പെൻഡിംഗ്",
      tone: "bg-orange-600 text-white",
    },
  ];

  // The Beneficiaries list only reports the beneficiary count per group.
  const GROUP_COUNT_VISIBLE = beneficiariesOnly
    ? GROUP_COUNT_COLUMNS.filter((column) => column.key === "beneficiaries")
    : GROUP_COUNT_COLUMNS;
  const GROUP_STAT_GRID = beneficiariesOnly
    ? "minmax(0,1fr) 88px"
    : "minmax(0,1fr) repeat(5, 88px)";

  const allVisibleSelected =
    visible.length > 0 && visible.every((record) => selectedIds.has(record.id));

  function toggleAll() {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) visible.forEach((record) => next.delete(record.id));
      else visible.forEach((record) => next.add(record.id));
      return next;
    });
  }

  function toggleOne(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const openFilterDrawer = (requestedTab: AppFilterTab = "status") => {
    const tab: AppFilterTab = helpRequests && (requestedTab === "status" || requestedTab === "view") ? "location" : requestedTab;
    setDraftStatusFilter(statusFilter);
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
    setDraftViewOfficers(viewOfficers);
    setDraftSchemeDepartment(schemeDepartment);
    setDraftSchemeCategory(schemeCategory);
    setDraftSchemeIdFilters(schemeIdFilters);
    setDraftGroupBy(groupBy);
    setDraftGroupSortBy(groupSortBy);
    setDraftGroupSortOrder(groupSortOrder);
    setDraftSortBy(sortBy);
    setDraftSortOrder(sortOrder);
    setActiveFilterTab(tab);
    setIsFilterSheetOpen(true);
  };

  const applyFilterDrawer = () => {
    setStatusFilter(draftStatusFilter);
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
    setViewOfficers(draftViewOfficers);
    setSchemeDepartment(draftSchemeDepartment);
    setSchemeCategory(draftSchemeCategory);
    setSchemeIdFilters(draftSchemeIdFilters);
    // Grouping must stay valid for the applied organisation level.
    const allowedGroupLevels = groupOptionsForLevel(draftLocationLevel);
    const nextGroupBy =
      draftGroupBy !== "none" && !allowedGroupLevels.includes(draftGroupBy) ? "none" : draftGroupBy;
    setGroupBy(nextGroupBy);
    setDraftGroupBy(nextGroupBy);
    setGroupSortBy(draftGroupSortBy);
    setGroupSortOrder(draftGroupSortOrder);
    setSortBy(draftSortBy);
    setSortOrder(draftSortOrder);
    setCurrentPage(1);
    setIsFilterSheetOpen(false);
  };

  const resetDraftFilters = () => {
    setDraftStatusFilter("all");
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
    setDraftGroupBy("none");
    setDraftGroupSortBy("count");
    setDraftGroupSortOrder("desc");
    setDraftSortBy(DEFAULT_SORT_BY);
    setDraftSortOrder(DEFAULT_SORT_ORDER);
  };

  const clearAllFilters = () => {
    setStatusFilter("all");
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
    setGroupBy("none");
    setGroupSortBy("count");
    setGroupSortOrder("desc");
    setSortBy(DEFAULT_SORT_BY);
    setSortOrder(DEFAULT_SORT_ORDER);
    setDateFilter("all");
    setCurrentPage(1);
  };

  const activeFilterCount = [
    statusFilter !== "all",
    locationLevel !== "state",
    regionFilter !== "all",
    orgDistrictFilter !== "all",
    mandalamFilter !== "all",
    areaFilter !== "all",
    localBodyFilter !== "all",
    wardFilter !== "all",
    boothFilter !== "all",
    viewScope !== "my_view",
    schemeDepartment !== "all",
    schemeCategory !== "all",
    schemeIdFilters.length > 0,
    groupBy !== "none",
    isNonDefaultSort,
    dateFilter !== "all",
  ].filter(Boolean).length;

  const appliedFilterChips = useMemo(() => {
    const chips: { id: string; tab: AppFilterTab; label: string; onRemove: () => void }[] = [];

    const statusLabels: Record<AppStatusFilter, string> = {
      all: tr("All Statuses", "എല്ലാ നിലകളും"),
      beneficiary: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"),
      rejected: tr("Rejected", "നിരസിച്ചവ"),
      review: tr("In Review", "പരിശോധനയിൽ"),
      pending: tr("Documents Verified", "രേഖാ പരിശോധന പൂർത്തിയായി"),
      applied: tr("Submitted", "അപേക്ഷിച്ചു"),
      application_received: tr("Received", "ലഭിച്ചു"),
    };
    if (statusFilter !== "all") {
      chips.push({
        id: "status",
        tab: "status",
        label: `${tr("Status", "നില")}: ${statusLabels[statusFilter]}`,
        onRemove: () => setStatusFilter("all"),
      });
    }

    if (locationLevel !== "state") {
      const parts: string[] = [];
      if (regionFilter !== "all") {
        const rObj = regions.find((r) => r.id === regionFilter);
        if (rObj) parts.push(lang === "ml" ? rObj.ml : rObj.en);
      }
      if (orgDistrictFilter !== "all") {
        const odObj = organisationalDistricts.find((o) => o.id === orgDistrictFilter);
        if (odObj) parts.push(lang === "ml" ? odObj.ml : odObj.en);
      }
      if (mandalamFilter !== "all") parts.push(mandalamFilter);
      if (areaFilter !== "all") parts.push(areaFilter);
      if (localBodyFilter !== "all") parts.push(localBodyFilter);
      if (wardFilter !== "all") parts.push(wardFilter);
      if (boothFilter !== "all") parts.push(boothFilter);

      if (parts.length > 0) {
        chips.push({
          id: "location",
          tab: "location",
          label: `${tr("Location", "സ്ഥലം")}: ${parts.join(" · ")}`,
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
    }

    if (viewScope === "team") {
      const teamSub: string[] = [];
      if (viewDesignation !== "all") teamSub.push(viewDesignation);
      if (viewOfficers.length === 1) teamSub.push(viewOfficers[0]);
      else if (viewOfficers.length > 1) teamSub.push(`${viewOfficers.length} ${tr("members", "അംഗങ്ങൾ")}`);
      chips.push({
        id: "view",
        tab: "view",
        label: `${tr("View", "കാഴ്ച")}: ${teamSub.length > 0 ? `${tr("Team", "ടീം")} (${teamSub.join(" · ")})` : tr("Team", "ടീം")}`,
        onRemove: () => {
          setViewScope("my_view");
          setViewDesignation("all");
          setViewOfficers([]);
        },
      });
    }

    if (schemeDepartment !== "all") {
      chips.push({
        id: "scheme_dept",
        tab: "scheme",
        label: `${tr("Department", "വകുപ്പ്")}: ${schemeDepartment}`,
        onRemove: () => setSchemeDepartment("all"),
      });
    }

    if (schemeCategory !== "all") {
      chips.push({
        id: "scheme_cat",
        tab: "scheme",
        label: `${tr("Category", "വിഭാഗം")}: ${schemeCategory}`,
        onRemove: () => setSchemeCategory("all"),
      });
    }

    if (schemeIdFilters.length > 0) {
      const labelText =
        schemeIdFilters.length === 1
          ? (() => {
              const sObj = schemes.find((s) => s.id === schemeIdFilters[0]);
              return sObj ? (lang === "ml" ? sObj.ml : sObj.en) : schemeIdFilters[0];
            })()
          : `${schemeIdFilters.length} ${tr("schemes", "പദ്ധതികൾ")}`;
      chips.push({
        id: "scheme_id",
        tab: "scheme",
        label: `${tr("Scheme", "പദ്ധതി")}: ${labelText}`,
        onRemove: () => setSchemeIdFilters([]),
      });
    }

    if (groupBy !== "none") {
      const groupLabels: Record<AppGroupBy, string> = {
        none: tr("No Grouping", "ഗ്രൂപ്പിംഗ് ഇല്ല"),
        region: tr("Region", "മേഖല"),
        org_district: tr("Organisational District", "സംഘടനാ ജില്ല"),
        mandalam: tr("Assembly Mandalam", "അസംബ്ലി മണ്ഡലം"),
        area: tr("Area", "ഏരിയ"),
        local_body: tr("Local Body", "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം"),
        ward: tr("Ward", "വാർഡ്"),
        booth: tr("Booth", "ബൂത്ത്"),
      };
      chips.push({
        id: "group_by",
        tab: "sort",
        label: `${tr("Group By", "ഗ്രൂപ്പ്")}: ${groupLabels[groupBy]}`,
        onRemove: () => setGroupBy("none"),
      });
    }

    if (isNonDefaultSort) {
      const sortOpt = SORT_OPTIONS.find((o) => o.key === sortBy);
      const sortLabel = sortOpt ? (lang === "ml" ? sortOpt.ml : sortOpt.en) : sortBy;
      const orderLabel = sortOpt
        ? sortOrder === "asc"
          ? lang === "ml" ? sortOpt.ascMl : sortOpt.ascEn
          : lang === "ml" ? sortOpt.descMl : sortOpt.descEn
        : sortOrder.toUpperCase();
      chips.push({
        id: "sort",
        tab: "sort",
        label: `${tr("Sort", "ക്രമീകരണം")}: ${sortLabel} (${orderLabel})`,
        onRemove: () => {
          setSortBy(DEFAULT_SORT_BY);
          setSortOrder(DEFAULT_SORT_ORDER);
        },
      });
    }

    return chips;
  }, [
    statusFilter,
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
    groupBy,
    isNonDefaultSort,
    sortBy,
    sortOrder,
    lang,
  ]);

  const renderPagination = (insideTable = false) => {
    if (filtered.length === 0) return null;
    return (
      <div
        className={cn(
          "flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border text-xs text-muted-foreground font-semibold",
          insideTable
            ? "px-4 py-3 bg-card"
            : "pt-3 px-1 md:rounded-xl md:border md:bg-card md:px-4 md:py-3 md:shadow-xs"
        )}
      >
        <div>
          {lang === "ml"
            ? `${filtered.length} അപേക്ഷകളിൽ ${Math.min((currentPage - 1) * pageSize + 1, filtered.length)} മുതൽ ${Math.min(currentPage * pageSize, filtered.length)} വരെ കാണിക്കുന്നു`
            : `Showing ${Math.min((currentPage - 1) * pageSize + 1, filtered.length)} to ${Math.min(currentPage * pageSize, filtered.length)} of ${filtered.length} applications`}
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
              )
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
    );
  };

  return (
    <div className="space-y-3.5 pb-6 [font-family:'Instrument_Sans',sans-serif]" style={applicationsThemeStyles}>
      {/* Merged Single Section Container */}
      <div
        className={cn(
          "rounded-2xl border border-border p-3 shadow-xs space-y-2",
          embedded
            ? "bg-white dark:bg-card md:space-y-3"
            : "bg-card md:space-y-2 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none",
        )}
      >
        
        {/* Top Header Row with Title & Filter / Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b sm:border-b-0 border-border/80 pb-1.5 sm:pb-0 md:px-0 md:py-0">
          <div className="flex flex-wrap items-center gap-2.5 md:min-w-0 md:flex-1 md:flex-nowrap md:overflow-x-auto md:desktop-hide-scrollbar">
            <h2 className="text-base font-bold text-foreground md:shrink-0 md:whitespace-nowrap">
              {beneficiariesOnly
                ? tr("Beneficiaries", "ഗുണഭോക്താക്കൾ")
                : helpRequests
                  ? lang === "ml" ? `സഹായ അഭ്യർത്ഥനകൾ (${filtered.length})` : `Help Request(${filtered.length})`
                  : lang === "ml"
                    ? "അപേക്ഷകളുടെ ലിസ്റ്റ്"
                    : "Applications"}
            </h2>

            {embedded && (
              <div className="flex w-fit max-w-full shrink-0 items-stretch overflow-hidden rounded-md border border-border bg-white shadow-2xs dark:bg-card">
                {statusCards.map((card, index) => (
                  <div key={card.id} className="flex items-stretch">
                    {index > 0 && <span className="w-px shrink-0 self-stretch bg-border/60" />}
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter(card.id);
                        setCurrentPage(1);
                      }}
                      className={cn(
                        "flex min-w-[62px] flex-col items-center justify-center px-2.5 py-1.5 transition-colors",
                        statusFilter === card.id
                          ? card.id === "beneficiary"
                            ? "bg-emerald-50 dark:bg-emerald-950/30"
                            : card.id === "rejected"
                              ? "bg-rose-50 dark:bg-rose-950/30"
                              : card.id === "review"
                                ? "bg-blue-50 dark:bg-blue-950/30"
                                : card.id === "pending"
                                  ? "bg-amber-50 dark:bg-amber-950/30"
                                  : "bg-slate-100/80 dark:bg-slate-800/70"
                          : "hover:bg-muted/50",
                      )}
                    >
                      <span className={cn("text-[13px] font-extrabold leading-none", card.tone)}>
                        {card.count}
                      </span>
                      <span className="mt-1 whitespace-nowrap text-[9.5px] font-semibold text-muted-foreground">
                        {card.label}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {selectedIds.size > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 bg-white dark:bg-card border border-border/80 rounded-full px-3 py-1 text-xs shadow-2xs animate-in fade-in transition-all md:flex-nowrap md:shrink-0 md:whitespace-nowrap">
                <span className="font-extrabold text-foreground text-[11px]">
                  {tr(
                    `${selectedIds.size}/${filtered.length} selected`,
                    `${selectedIds.size}/${filtered.length} തിരഞ്ഞെടുത്തു`,
                  )}
                </span>
                <div className="h-3.5 w-px bg-border mx-0.5" />
                <button
                  type="button"
                  onClick={handleBulkAssign}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  <UserRoundCheck className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                  <span>{tr("Assign To User", "അസൈൻ ചെയ്യുക")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkExport}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                  <span>{tr("Export", "എക്സ്പോർട്ട്")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkMessage}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                  <span>{tr("Message Applicant", "അപേക്ഷകന് സന്ദേശം")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleBulkMessageUser}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                  <span>{tr("Message User", "ഉപയോക്താവിന് സന്ദേശം")}</span>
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

          {/* Filter, View Mode, Columns & Actions on the Right */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 max-w-full sm:ml-auto shrink-0">

            {/* Date Filter Button & Popup (Desktop) */}
            <div className="hidden md:inline-flex h-8 items-center gap-1 rounded-md border border-primary/30 bg-white dark:bg-slate-800 dark:border-slate-700 px-2 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-2xs shrink-0">
              <button
                type="button"
                onClick={handlePrevMonth}
                title={lang === "ml" ? "മുൻപത്തെ മാസം" : "Previous Month"}
                className="p-0.5 hover:bg-primary/10 dark:hover:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-800 cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <Sheet open={isDatePopoverOpen} onOpenChange={setIsDatePopoverOpen}>
                <button
                  type="button"
                  onClick={() => setIsDatePopoverOpen(true)}
                  className="inline-flex items-center gap-1 px-1 py-0.5 hover:text-primary cursor-pointer rounded transition-colors"
                  title={lang === "ml" ? "തീയതി ഫിൽട്ടർ പോപ്പപ്പ് കാണിക്കുക" : "Open Date Filter Popup"}
                >
                  <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {selectedMonthDate.toLocaleDateString(lang === "ml" ? "ml-IN" : "en-US", {
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <ChevronDown className="h-3 w-3 text-slate-400 ml-0.5" />
                </button>
                <SheetContent
                  side="right"
                  style={applicationsThemeStyles}
                  className="w-[540px] sm:w-[560px] max-w-[95vw] p-6 flex flex-col justify-between h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 space-y-4 [&>button.absolute]:hidden"
                >
                  {/* Sheet Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          {lang === "ml" ? "തീയതി ഫിൽട്ടർ" : "Date filter"}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {lang === "ml"
                            ? "പ്രീസെറ്റ്, ഒറ്റ തീയതി അല്ലെങ്കിൽ തീയതി പരിധി തിരഞ്ഞെടുക്കുക."
                            : "Choose a preset, single date, or date range."}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsDatePopoverOpen(false)}
                      className="text-primary/70 hover:text-primary p-1 rounded-full cursor-pointer transition-colors"
                    >
                      <XCircle className="h-6 w-6" />
                    </button>
                  </div>

                  {/* Presets Pills in 2 Rows */}
                  <div className="space-y-2">
                    {/* Row 1 */}
                    <div className="flex flex-nowrap items-center gap-1.5">
                      {["All time", "Today", "Yesterday", "This week", "Last week"].map((preset) => {
                        const isActive = selectedPreset === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleSelectPreset(preset)}
                            className={cn(
                              "px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap shrink-0",
                              isActive
                                ? "bg-primary text-primary-foreground font-bold border-primary shadow-xs"
                                : "border-primary/20 bg-primary/[0.04] dark:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-primary/10"
                            )}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>

                    {/* Row 2 */}
                    <div className="flex flex-nowrap items-center gap-1.5">
                      {["This month", "Last month", "This year", "Last year"].map((preset) => {
                        const isActive = selectedPreset === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleSelectPreset(preset)}
                            className={cn(
                              "px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap shrink-0",
                              isActive
                                ? "bg-primary text-primary-foreground font-bold border-primary shadow-xs"
                                : "border-primary/20 bg-primary/[0.04] dark:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-primary/10"
                            )}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mode Switcher */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {lang === "ml" ? "തീയതി തിരഞ്ഞെടുക്കുക" : "Select date"}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setDateSelectionMode("single")}
                        className={cn(
                          "pb-0.5 font-bold transition-colors cursor-pointer",
                          dateSelectionMode === "single"
                            ? "text-primary border-b-2 border-primary"
                            : "text-slate-400 hover:text-slate-600"
                        )}
                      >
                        {lang === "ml" ? "ഒറ്റ തീയതി" : "Single Date"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDateSelectionMode("range")}
                        className={cn(
                          "pb-0.5 font-bold transition-colors cursor-pointer",
                          dateSelectionMode === "range"
                            ? "text-primary border-b-2 border-primary"
                            : "text-slate-400 hover:text-slate-600"
                        )}
                      >
                        {lang === "ml" ? "തീയതി പരിധി" : "Date Range"}
                      </button>
                    </div>
                  </div>

                  {/* Calendar Card Container */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900 space-y-3">
                    {/* Month Navigation */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {selectedMonthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                      </span>
                      <div className="flex items-center gap-2 text-slate-500">
                        <button
                          type="button"
                          onClick={handlePrevMonth}
                          className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextMonth}
                          className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Weekdays Header */}
                    <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400">
                      {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                        <div key={i} className="py-1">
                          {d}
                        </div>
                      ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 text-center gap-y-1 text-xs">
                      {(() => {
                        const firstDayIdx = new Date(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth(), 1).getDay();
                        const totalDays = new Date(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth() + 1, 0).getDate();
                        const cells: (number | null)[] = [];
                        for (let i = 0; i < firstDayIdx; i++) cells.push(null);
                        for (let d = 1; d <= totalDays; d++) cells.push(d);

                        return cells.map((day, idx) => {
                          if (!day) return <div key={`empty-${idx}`} />;
                          const cellDate = new Date(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth(), day);
                          const isSelected = selectedSingleDate.toDateString() === cellDate.toDateString();

                          return (
                            <div key={day} className="py-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSingleDate(cellDate);
                                  setSelectedPreset("");
                                  setDateFilter("single_date");
                                }}
                                className={cn(
                                  "h-7 w-7 rounded-full text-xs transition-all cursor-pointer flex items-center justify-center mx-auto",
                                  isSelected
                                    ? "bg-primary text-primary-foreground font-bold shadow-xs"
                                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
                                )}
                              >
                                {day}
                              </button>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  {/* Footer Bar */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-auto">
                    <span className="text-xs text-slate-500 font-medium">
                      {formatSingleDateDisplay(selectedSingleDate)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsDatePopoverOpen(false)}
                        className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        {lang === "ml" ? "റദ്ദാക്കുക" : "Cancel"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedPreset === "All time") setDateFilter("all");
                          else if (selectedPreset === "Today") setDateFilter("today");
                          else if (selectedPreset === "Yesterday") setDateFilter("yesterday");
                          else if (selectedPreset === "This week") setDateFilter("this_week");
                          else if (selectedPreset === "Last week") setDateFilter("last_week");
                          else if (selectedPreset === "This month") setDateFilter("this_month");
                          else if (selectedPreset === "Last month") setDateFilter("last_month");
                          else if (selectedPreset === "This year") setDateFilter("this_year");
                          else if (selectedPreset === "Last year") setDateFilter("last_year");
                          else setDateFilter("single_date");
                          setIsDatePopoverOpen(false);
                        }}
                        className="rounded-full bg-primary hover:opacity-90 px-5 py-1.5 text-xs font-bold text-primary-foreground shadow-xs transition-colors cursor-pointer"
                      >
                        {lang === "ml" ? "പൂർത്തിയായി" : "Done"}
                      </button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              <button
                type="button"
                onClick={handleNextMonth}
                title={lang === "ml" ? "അടുത്ത മാസം" : "Next Month"}
                className="p-0.5 hover:bg-primary/10 dark:hover:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-800 cursor-pointer transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Manage Columns Button (Desktop) */}
            <button
              type="button"
              onClick={() => setIsManageColumnsOpen(true)}
              title={lang === "ml" ? "കോളങ്ങൾ ക്രമീകരിക്കുക" : "Manage columns"}
              className="hidden md:flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background md:bg-white dark:md:bg-slate-800 text-[#FF6900] hover:bg-muted transition-colors cursor-pointer shrink-0"
            >
              <Columns3 className="h-4 w-4 text-[#FF6900]" />
            </button>

            {/* Filter Applications Right-Sided Sliding Drawer Trigger */}
            <button
              type="button"
              onClick={() => openFilterDrawer(beneficiariesOnly ? "location" : "status")}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 md:bg-white dark:md:bg-slate-800",
                activeFilterCount > 0
                  ? "border-primary bg-primary/10 text-primary font-bold"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF6900]" />
              <span>{tr("Filter", "ഫിൽട്ടർ")}</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground leading-none">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
              <SheetContent
                side="right"
                hideCloseButton
                style={applicationsThemeStyles}
                className="w-full sm:w-[600px] sm:max-w-[600px] flex flex-col h-full p-0 gap-0 bg-white dark:bg-slate-900 border-l border-border z-50"
              >
                {/* Fixed Header */}
                <SheetHeader className="px-5 py-4 border-b border-border bg-white dark:bg-slate-900 flex flex-row items-center justify-between space-y-0 shrink-0">
                  <SheetTitle className="text-base font-extrabold text-foreground flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[#FF6900] shrink-0" />
                    <span>
                      {beneficiariesOnly
                        ? tr("Filter & Sort Beneficiaries", "ഗുണഭോക്താക്കളെ ഫിൽട്ടറും ക്രമീകരണവും")
                        : helpRequests
                          ? tr("Filter & Sort Request", "അഭ്യർത്ഥനകൾ ഫിൽട്ടറും ക്രമീകരണവും")
                          : tr("Filter & Sort Applications", "അപേക്ഷകൾ ഫിൽട്ടറും ക്രമീകരണവും")}
                    </span>
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    {tr("Filter and sort application records.", "അപേക്ഷകൾ ഫിൽട്ടർ ചെയ്യുകയും ക്രമീകരിക്കുകയും ചെയ്യുക.")}
                  </SheetDescription>
                  <button
                    type="button"
                    onClick={() => setIsFilterSheetOpen(false)}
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
                    aria-label="Application filter categories"
                    className="w-[33%] bg-slate-50 dark:bg-slate-800/40 border-r border-border flex flex-col shrink-0"
                  >
                    {(
                      [
                        { id: "status", label: tr("Status", "നില"), icon: CheckCircle2 },
                        { id: "location", label: tr("Location", "സ്ഥലം"), icon: MapPin },
                        { id: "view", label: tr("View", "കാഴ്ച"), icon: Eye },
                        { id: "scheme", label: tr("Scheme", "പദ്ധതി"), icon: FileText },
                        { id: "sort", label: tr("Sort", "ക്രമീകരണം"), icon: ArrowUpDown },
                      ] as const
                    )
                      .filter((tab) => !(beneficiariesOnly && tab.id === "status") && !(helpRequests && (tab.id === "status" || tab.id === "view")))
                      .map((tab) => {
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
                    {activeFilterTab === "status" && (
                      <div className="space-y-2">
                        <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                          {tr("Application Status", "അപേക്ഷാ നില")}
                        </h3>
                        <div role="radiogroup" className="space-y-1">
                          {(
                            [
                              { id: "all", label: tr("All Statuses", "എല്ലാ നിലകളും"), color: null },
                              { id: "application_received", label: tr("Received", "ലഭിച്ചു"), color: "bg-sky-500" },
                              { id: "pending", label: tr("Documents Verified", "രേഖാ പരിശോധന പൂർത്തിയായി"), color: "bg-purple-500" },
                              { id: "applied", label: tr("Submitted", "അപേക്ഷിച്ചു"), color: "bg-blue-500" },
                              { id: "review", label: tr("In Review", "പരിശോധനയിൽ"), color: "bg-amber-500" },
                              { id: "rejected", label: tr("Rejected", "നിരസിച്ചവ"), color: "bg-red-500" },
                              { id: "beneficiary", label: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"), color: "bg-emerald-500" },
                            ] as const
                          ).map((opt) => {
                            const isSelected = draftStatusFilter === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() => setDraftStatusFilter(opt.id)}
                                className={cn(
                                  "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer",
                                  isSelected
                                    ? "bg-orange-50/80 dark:bg-orange-950/40 text-[#FF6900] dark:text-orange-400 font-extrabold"
                                    : "text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
                                )}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  {opt.color && (
                                    <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", opt.color)} />
                                  )}
                                  <span className="text-xs truncate">{opt.label}</span>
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

                    {activeFilterTab === "location" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {tr("Select Location Level", "ലൊക്കേഷൻ ലെവൽ തിരഞ്ഞെടുക്കുക")}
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
                              // Group By must only offer child levels of the chosen level.
                              setDraftGroupBy((current) =>
                                current === "none" || groupOptionsForLevel(nextLevel).includes(current)
                                  ? current
                                  : "none"
                              );
                            }}
                            options={[
                              { value: "state", label: tr("State", "സംസ്ഥാനം") },
                              { value: "region", label: tr("Region", "മേഖല") },
                              { value: "org_district", label: tr("Organisational District", "സംഘടനാ ജില്ല") },
                              { value: "mandalam", label: tr("Assembly Mandalam", "അസംബ്ലി മണ്ഡലം") },
                              { value: "area", label: tr("Area", "ഏരിയ") },
                              { value: "local_body", label: tr("Local Body", "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം") },
                              { value: "ward", label: tr("Ward", "വാർഡ്") },
                              { value: "booth", label: tr("Booth", "ബൂത്ത്") },
                            ]}
                          />
                        </div>

                        {/* Region dropdown ONLY when Region level is selected */}
                        {draftLocationLevel === "region" && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {tr("Region", "മേഖല")}
                            </label>
                            <DrawerSelect
                              value={draftRegionFilter}
                              onChange={setDraftRegionFilter}
                              options={[
                                { value: "all", label: tr("All Regions", "എല്ലാ മേഖലകളും") },
                                ...regions.map((r) => ({ value: r.id, label: lang === "ml" ? r.ml : r.en })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Organisational District dropdown */}
                        {["org_district", "mandalam", "area", "local_body", "ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {tr("Organisational District", "സംഘടനാ ജില്ല")}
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
                                { value: "all", label: tr("All Organisational Districts", "എല്ലാ സംഘടനാ ജില്ലകളും") },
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
                              {tr("Assembly Mandalam", "അസംബ്ലി മണ്ഡലം")}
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
                                { value: "all", label: tr("All Mandalams", "എല്ലാ മണ്ഡലങ്ങളും") },
                                ...availableMandalamsForDraft.map((m) => ({ value: m, label: m })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Area dropdown */}
                        {["area", "local_body", "ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {tr("Area", "ഏരിയ")}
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
                                { value: "all", label: tr("All Areas", "എല്ലാ ഏരിയകളും") },
                                ...availableAreasForDraft.map((a) => ({ value: a, label: a })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Local Body dropdown */}
                        {["local_body", "ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {tr("Local Body", "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം")}
                            </label>
                            <DrawerSelect
                              value={draftLocalBodyFilter}
                              onChange={(val) => {
                                setDraftLocalBodyFilter(val);
                                setDraftWardFilter("all");
                                setDraftBoothFilter("all");
                              }}
                              options={[
                                { value: "all", label: tr("All Local Bodies", "എല്ലാ തദ്ദേശ സ്ഥാപനങ്ങളും") },
                                ...availableLocalBodiesForDraft.map((lb) => ({ value: lb, label: lb })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Ward dropdown */}
                        {["ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {tr("Ward", "വാർഡ്")}
                            </label>
                            <DrawerSelect
                              value={draftWardFilter}
                              onChange={(val) => {
                                setDraftWardFilter(val);
                                setDraftBoothFilter("all");
                              }}
                              options={[
                                { value: "all", label: tr("All Wards", "എല്ലാ വാർഡുകളും") },
                                ...availableWardsForDraft.map((w) => ({ value: w, label: w })),
                              ]}
                            />
                          </div>
                        )}

                        {/* Booth dropdown */}
                        {draftLocationLevel === "booth" && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {tr("Booth", "ബൂത്ത്")}
                            </label>
                            <DrawerSelect
                              value={draftBoothFilter}
                              onChange={setDraftBoothFilter}
                              options={[
                                { value: "all", label: tr("All Booths", "എല്ലാ ബൂത്തുകളും") },
                                ...availableBoothsForDraft.map((b) => ({ value: b, label: b })),
                              ]}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {activeFilterTab === "view" && (
                      <div className="space-y-5">
                        {/* Select View: Single-row radio buttons */}
                        <div className="space-y-2">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {tr("Select View", "കാഴ്ച തിരഞ്ഞെടുക്കുക")}
                          </label>
                          <div role="radiogroup" className="grid grid-cols-2 gap-2">
                            {(
                              [
                                { id: "my_view", label: tr("My View", "എന്റെ കാഴ്ച") },
                                { id: "team", label: tr("Team", "ടീം") },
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

                        {/* Team: Designation dropdown + Team Members list with Select All, inline search & profile icon */}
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
                                  {tr("Select Designation", "പദവി തിരഞ്ഞെടുക്കുക")}
                                </label>
                                <DrawerSelect
                                  value={draftViewDesignation}
                                  onChange={(val) => {
                                    setDraftViewDesignation(val);
                                    setDraftViewOfficers([]);
                                  }}
                                  options={[
                                    { value: "all", label: tr("All Designations", "എല്ലാ പദവികളും") },
                                    ...allDesignations.map((desig) => ({ value: desig, label: desig })),
                                  ]}
                                />
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                    {tr("Select User / Team Member", "ഉപയോക്താവിനെ / ടീം അംഗത്തെ തിരഞ്ഞെടുക്കുക")}
                                  </label>
                                  <span className="text-[11px] font-semibold text-muted-foreground">
                                    {draftViewOfficers.length === 0
                                      ? tr("All", "എല്ലാം")
                                      : `${draftViewOfficers.length}/${membersForDesignation.length}`}
                                  </span>
                                </div>

                                <div className="rounded-lg border border-border divide-y divide-border/60 bg-white dark:bg-slate-900 max-h-[660px] overflow-y-auto">
                                  {/* Select All Row with expandable inline search */}
                                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-border/60">
                                    {teamMemberSearchOpen ? (
                                      <div className="flex items-center gap-2 flex-1 min-w-0">
                                        <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                        <input
                                          type="text"
                                          value={teamMemberSearchQuery}
                                          onChange={(e) => setTeamMemberSearchQuery(e.target.value)}
                                          placeholder={tr("Search team member...", "ടീം അംഗത്തെ തിരയുക...")}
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
                                          aria-label={tr("Cancel search", "തിരയൽ റദ്ദാക്കുക")}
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
                                          {tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                        </button>
                                        <div className="flex items-center gap-2 shrink-0">
                                          <button
                                            type="button"
                                            onClick={() => setTeamMemberSearchOpen(true)}
                                            className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                                            aria-label={tr("Search team members", "ടീം അംഗങ്ങളെ തിരയുക")}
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
                                            aria-label={tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                          >
                                            {allSelected && <Check className="h-3 w-3 stroke-[3]" />}
                                          </button>
                                        </div>
                                      </>
                                    )}
                                  </div>

                                  {/* Individual Team Members */}
                                  {visibleMembers.length === 0 ? (
                                    <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                                      {tr("No matching team members", "പൊരുത്തപ്പെടുന്ന ടീം അംഗങ്ങളില്ല")}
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

                    {activeFilterTab === "scheme" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {tr("Department", "വകുപ്പ്")}
                          </label>
                          <DrawerSelect
                            value={draftSchemeDepartment}
                            onChange={(val) => {
                              setDraftSchemeDepartment(val);
                              setDraftSchemeIdFilters([]);
                            }}
                            options={[
                              { value: "all", label: tr("All Departments", "എല്ലാ വകുപ്പുകളും") },
                              ...availableDepartmentsList.map((dept) => ({ value: dept, label: dept })),
                            ]}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {tr("Scheme Category", "പദ്ധതി വിഭാഗം")}
                          </label>
                          <DrawerSelect
                            value={draftSchemeCategory}
                            onChange={(val) => {
                              setDraftSchemeCategory(val);
                              setDraftSchemeIdFilters([]);
                            }}
                            options={[
                              { value: "all", label: tr("All Categories", "എല്ലാ വിഭാഗങ്ങളും") },
                              { value: "agriculture", label: tr("Agriculture", "കൃഷി") },
                              { value: "health", label: tr("Health", "ആരോഗ്യം") },
                              { value: "housing", label: tr("Housing", "ഭവനനിർമ്മാണം") },
                              { value: "welfare", label: tr("Welfare", "സാമൂഹിക ക്ഷേമം") },
                              { value: "women", label: tr("Women & Child", "വനിതാ-ശിശു") },
                              { value: "education", label: tr("Education", "വിദ്യാഭ്യാസം") },
                              { value: "employment", label: tr("Employment", "തൊഴിൽ") },
                              { value: "msme", label: tr("MSME", "എം.എസ്.എം.ഇ") },
                            ]}
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {tr("Scheme Selection", "പദ്ധതി തിരഞ്ഞെടുപ്പ്")}
                            </label>
                            <span className="text-[11px] font-semibold text-muted-foreground">
                              {draftSchemeIdFilters.length === 0
                                ? tr("All", "എല്ലാം")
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
                              <div className="rounded-lg border border-border divide-y divide-border/60 bg-white dark:bg-slate-900 max-h-[600px] overflow-y-auto">
                                {/* Select All Row with expandable inline search */}
                                <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-border/60">
                                  {schemeSearchOpen ? (
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                      <input
                                        type="text"
                                        value={schemeSearchQuery}
                                        onChange={(e) => setSchemeSearchQuery(e.target.value)}
                                        placeholder={tr("Search scheme...", "പദ്ധതി തിരയുക...")}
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
                                        aria-label={tr("Cancel search", "തിരയൽ റദ്ദാക്കുക")}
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
                                        {tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                      </button>
                                      <div className="flex items-center gap-2 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() => setSchemeSearchOpen(true)}
                                          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                                          aria-label={tr("Search schemes", "പദ്ധതികൾ തിരയുക")}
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
                                          aria-label={tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                        >
                                          {allSchemesSelected && <Check className="h-3 w-3 stroke-[3]" />}
                                        </button>
                                      </div>
                                    </>
                                  )}
                                </div>
                                {visibleSchemes.length === 0 ? (
                                  <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                                    {tr("No matching schemes", "പൊരുത്തപ്പെടുന്ന പദ്ധതികളില്ല")}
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

                    {activeFilterTab === "sort" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {tr("Group By", "ഗ്രൂപ്പ് ചെയ്യുക")}
                          </label>
                          <DrawerSelect
                            value={draftGroupBy}
                            onChange={(val) => setDraftGroupBy(val as AppGroupBy)}
                            options={[
                              { value: "none", label: tr("No Grouping", "ഗ്രൂപ്പിംഗ് ഇല്ല") },
                              ...draftApplicableGroupOptions.map((opt) => {
                                const meta = GROUP_LEVEL_META.find((item) => item.value === opt);
                                return {
                                  value: opt,
                                  label: meta ? (lang === "ml" ? meta.ml : meta.en) : opt,
                                };
                              }),
                            ]}
                          />
                          {draftApplicableGroupOptions.length === 0 && (
                            <p className="text-[11px] text-muted-foreground">
                              {tr(
                                "No child organisation level is available to group at this level.",
                                "ഈ ലെവലിൽ ഗ്രൂപ്പ് ചെയ്യാൻ ഉപലെവലുകൾ ലഭ്യമല്ല."
                              )}
                            </p>
                          )}
                        </div>

                        {draftGroupBy !== "none" && (
                          <>
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Group Sort By", "ഗ്രൂപ്പ് ക്രമീകരിക്കേണ്ടത്")}
                              </label>
                              <DrawerSelect
                                value={draftGroupSortBy}
                                onChange={(val) => {
                                  const next = val as GroupSortBy;
                                  setDraftGroupSortBy(next);
                                  setDraftGroupSortOrder(next === "name" ? "asc" : "desc");
                                }}
                                options={[
                                  { value: "count", label: tr("Total Applications", "ആകെ അപേക്ഷകൾ") },
                                  { value: "name", label: tr("Group Name", "ഗ്രൂപ്പിന്റെ പേര്") },
                                ]}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Group Sort Order", "ഗ്രൂപ്പ് ക്രമം")}
                              </label>
                              <DrawerSelect
                                value={draftGroupSortOrder}
                                onChange={(val) => setDraftGroupSortOrder(val as SortOrder)}
                                options={
                                  draftGroupSortBy === "count"
                                    ? [
                                        { value: "desc", label: tr("High to Low", "കൂടുതൽ മുതൽ കുറവ് വരെ") },
                                        { value: "asc", label: tr("Low to High", "കുറവ് മുതൽ കൂടുതൽ വരെ") },
                                      ]
                                    : [
                                        { value: "asc", label: tr("A to Z", "A മുതൽ Z വരെ") },
                                        { value: "desc", label: tr("Z to A", "Z മുതൽ A വരെ") },
                                      ]
                                }
                              />
                            </div>
                          </>
                        )}

                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {draftGroupBy !== "none"
                              ? tr("Application Sort By", "അപേക്ഷ ക്രമീകരിക്കേണ്ട ഫീൽഡ്")
                              : tr("Sort By", "ക്രമീകരിക്കേണ്ട ഫീൽഡ്")}
                          </label>
                          <DrawerSelect
                            value={draftSortBy}
                            onChange={(val) => {
                              const nextKey = val as SortByKey;
                              const opt = SORT_OPTIONS.find((o) => o.key === nextKey);
                              setDraftSortBy(nextKey);
                              setDraftSortOrder(opt ? opt.defaultOrder : "asc");
                            }}
                            options={(() => {
                              const base = SORT_OPTIONS.filter((opt) =>
                                APPLICATION_SORT_KEYS.includes(opt.key)
                              );
                              const currentOpt = SORT_OPTIONS.find((opt) => opt.key === draftSortBy);
                              // Column-header sorting can select a field outside the
                              // curated list; keep it visible in the dropdown.
                              const list =
                                currentOpt && !base.includes(currentOpt) ? [...base, currentOpt] : base;
                              return list.map((opt) => ({
                                value: opt.key,
                                label: lang === "ml" ? opt.ml : opt.en,
                              }));
                            })()}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {draftGroupBy !== "none"
                              ? tr("Application Sort Order", "അപേക്ഷ ക്രമം")
                              : tr("Sort Order", "ക്രമം")}
                          </label>
                          <div role="radiogroup" className="space-y-1">
                            {(() => {
                              const activeOpt = SORT_OPTIONS.find((o) => o.key === draftSortBy) ?? SORT_OPTIONS[0];
                              const orderOptions = [
                                {
                                  value: "desc" as SortOrder,
                                  label: lang === "ml" ? activeOpt.descMl : activeOpt.descEn,
                                  Icon: ArrowDown,
                                },
                                {
                                  value: "asc" as SortOrder,
                                  label: lang === "ml" ? activeOpt.ascMl : activeOpt.ascEn,
                                  Icon: ArrowUp,
                                },
                              ];
                              return orderOptions.map((option) => {
                                const selected = draftSortOrder === option.value;
                                const Icon = option.Icon;
                                return (
                                  <button
                                    key={option.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => setDraftSortOrder(option.value)}
                                    className={cn(
                                      "w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer bg-white dark:bg-slate-900",
                                      selected
                                        ? "border-[#FF6900] text-[#FF6900] dark:text-orange-400 font-extrabold"
                                        : "border-border text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800/50"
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
                              });
                            })()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Fixed Footer (Right-aligned Reset All & Apply Filters) */}
                <SheetFooter className="px-5 py-3.5 border-t border-border bg-white dark:bg-slate-900 flex flex-row items-center justify-end gap-2.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetDraftFilters}
                    className="h-9 px-3.5 text-xs font-bold border-orange-300 dark:border-orange-700 bg-white dark:bg-slate-900 text-[#EA580C] dark:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{tr("Reset All", "എല്ലാം റീസെറ്റ് ചെയ്യുക")}</span>
                  </Button>
                  <Button
                    type="button"
                    onClick={applyFilterDrawer}
                    className="h-9 px-4 text-xs font-bold bg-[#FF6900] hover:bg-[#FF6900]/90 text-white cursor-pointer"
                  >
                    {tr("Apply Filters", "ഫിൽട്ടറുകൾ പ്രയോഗിക്കുക")}
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            {/* New Application Button + 3-Dot Menu (Import / Export) */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                asChild
                className={cn(
                  "hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary p-0 text-primary-foreground shadow-xs hover:bg-primary/90 shrink-0",
                  helpRequests && "!hidden"
                )}
              >
                <Link
                  to="/admin/applications/new"
                  search={{ stage: undefined, filter: undefined }}
                  title={lang === "ml" ? "പുതിയ അപേക്ഷകൻ" : "Create applicant"}
                  aria-label={lang === "ml" ? "പുതിയ അപേക്ഷകൻ" : "Create applicant"}
                >
                  <Plus className="h-4 w-4" />
                </Link>
              </Button>

              {/* 3-Dot Menu for View Mode, Import & Export Near New Application Button */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="mr-3 h-8 w-8 inline-flex items-center justify-center rounded-full border border-border bg-background md:bg-white dark:md:bg-slate-800 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                    title={lang === "ml" ? "കൂടുതൽ ഓപ്ഷനുകൾ" : "More options"}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 p-1 space-y-0.5 shadow-xl border-border">
                  <DropdownMenuItem
                    onClick={() => setViewMode("table")}
                    className={cn("cursor-pointer text-xs font-semibold", viewMode === "table" && "bg-muted font-bold text-primary")}
                  >
                    <List className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                    {lang === "ml" ? "ലിസ്റ്റ് വ്യൂ" : "List View"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setViewMode("cards")}
                    className={cn("cursor-pointer text-xs font-semibold", viewMode === "cards" && "bg-muted font-bold text-primary")}
                  >
                    <LayoutGrid className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                    {lang === "ml" ? "കാർഡ് വ്യൂ" : "Card View"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      setImportFile(null);
                      setImportDialogOpen(true);
                    }}
                    className="cursor-pointer text-xs font-semibold"
                  >
                    <Upload className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                    {lang === "ml" ? "ഇംപോർട്ട്" : "Import"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setExportScope(selectedIds.size > 0 ? "selected" : "filtered");
                      setExportDialogOpen(true);
                    }}
                    className="cursor-pointer text-xs font-semibold"
                  >
                    <Download className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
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
                onClick={clearAllFilters}
                className="shrink-0 text-xs font-bold text-primary hover:underline cursor-pointer whitespace-nowrap pr-1"
              >
                {tr("Clear All", "എല്ലാം മായ്ക്കുക")}
              </button>
            </div>
          </div>
        )}

        {/* Cards View */}
        {viewMode === "cards" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {visible.map((record) => {
              const isSelected = selectedIds.has(record.id);
              const sch = schemes.find((s) => s.id === record.schemeId);
              const displayName = getApplicantName(record.applicant, lang);
              return (
                <div
                  key={record.id}
                  onClick={() => openRecordDetails(record.id)}
                  className={`rounded-xl border border-border/80 bg-card p-4 space-y-3 shadow-2xs hover:border-primary/40 hover:shadow-xs transition-all cursor-pointer ${
                    isSelected ? "border-primary/50 bg-primary/[0.04]" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border/40 pb-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleOne(record.id)}
                          aria-label={`Select application ${record.reference}`}
                        />
                      </div>
                      <span className="font-sans tabular-nums font-bold text-xs text-foreground truncate">
                        {helpRequests ? record.reference : record.trackingId}
                      </span>
                    </div>
                    <StatusPill status={record.appStatus || record.queueStage} />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={cn(
                          "h-9 w-9 rounded-full border flex items-center justify-center font-extrabold text-xs shrink-0 shadow-2xs select-none",
                          getApplicantAvatarStyle(record.applicant)
                        )}
                        title={displayName}
                      >
                        {getApplicantInitials(record.applicant)}
                      </div>
                      <div className="min-w-0">
                        {helpRequests ? (
                          <Link
                            to="/admin/help-requests/$requestId"
                            params={{ requestId: record.id }}
                            onClick={(e) => e.stopPropagation()}
                            className="font-bold text-sm text-foreground hover:text-primary hover:underline block truncate"
                          >
                            {displayName}
                          </Link>
                        ) : (
                          <Link
                            to="/admin/Applicants"
                            onClick={(e) => e.stopPropagation()}
                            className="font-bold text-sm text-foreground hover:text-primary hover:underline block truncate"
                          >
                            {displayName}
                          </Link>
                        )}
                        <p className="text-xs text-muted-foreground font-medium">{record.mobile}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <Link
                        to="/admin/schemes"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-bold text-foreground hover:underline block"
                      >
                        {sch ? (lang === "ml" ? sch.ml : sch.en) : record.schemeId}
                      </Link>
                      <span className="text-[10px] text-muted-foreground font-semibold block capitalize">
                        {sch ? sch.category : ""}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground pt-2 border-t border-border/40">
                    <div>
                      <span className="text-[10px] block font-semibold text-muted-foreground/70">Area</span>
                      <span className="font-semibold text-foreground">{record.area}</span>
                    </div>
                    <div>
                      <span className="text-[10px] block font-semibold text-muted-foreground/70">Org District</span>
                      <span className="font-semibold text-foreground">{record.orgDistrict}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/40">
                    <span className="flex items-center gap-1 font-medium">
                      <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      {getDistrictName(record.districtId, lang)}
                    </span>
                    <span className="font-semibold text-primary flex items-center gap-0.5">
                      Details <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Data Table View */}
        {viewMode === "table" && (
          <div
            className={cn(
              "overflow-hidden",
              embedded
                ? "rounded-xl border-0 bg-transparent shadow-none"
                : "rounded-xl border border-border bg-card md:rounded-2xl md:shadow-[0_4px_14px_rgba(15,23,42,0.1)] dark:md:shadow-[0_4px_16px_rgba(0,0,0,0.25)]",
            )}
          >
            <div className="overflow-x-auto desktop-hide-scrollbar">
              <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 dark:bg-slate-900/70 md:bg-slate-100 dark:md:bg-[#1c2b43] font-bold text-muted-foreground md:text-slate-700 dark:md:text-slate-300 border-b border-border">
                <tr>
                  <th className="w-10 p-3">
                    <Checkbox
                      checked={allVisibleSelected}
                      onCheckedChange={toggleAll}
                      aria-label="Select all visible applications"
                    />
                  </th>
                  {columnOrder.map((colKey) => {
                    if (!visibleColumns.has(colKey)) return null;
                    // Beneficiaries list already means "Approved"; the status column is redundant.
                    if (beneficiariesOnly && colKey === "status") return null;
                    if (
                      helpRequests &&
                      (colKey === "status" || colKey === "applyLink" || colKey === "trackingId")
                    ) {
                      return null;
                    }
                    if (!helpRequests && colKey === "notes") return null;
                    const meta = APPLICATION_COLUMNS.find((c) => c.key === colKey);
                    if (!meta) return null;
                    const colSortKeyMap: Partial<Record<ApplicationColumnKey, SortByKey>> = {
                      appDate: "appDate",
                      applicant: "applicantName",
                      scheme: "schemeName",
                      district: "district",
                      mandalam: "mandalam",
                      localBodyWard: "localBody",
                      createdBy: "createdBy",
                      status: "status",
                    };
                    const mappedSortKey = colSortKeyMap[colKey];
                    const isSortedCol = mappedSortKey === sortBy;
                    return (
                      <th
                        key={colKey}
                        className={cn(
                          "p-3 select-none",
                          colKey === "actions"
                            ? "sticky right-0 z-20 min-w-[64px] bg-slate-50 md:bg-slate-100 dark:bg-slate-900 dark:md:bg-[#1c2b43] text-right shadow-[-10px_0_12px_-12px_rgba(15,23,42,0.45)]"
                            : "",
                          mappedSortKey && "cursor-pointer hover:text-foreground transition-colors"
                        )}
                        onClick={
                          mappedSortKey
                            ? () => {
                                const opt = SORT_OPTIONS.find((o) => o.key === mappedSortKey);
                                const nextOrder: SortOrder = isSortedCol
                                  ? sortOrder === "asc"
                                    ? "desc"
                                    : "asc"
                                  : opt?.defaultOrder ?? "asc";
                                setSortBy(mappedSortKey);
                                setSortOrder(nextOrder);
                                setDraftSortBy(mappedSortKey);
                                setDraftSortOrder(nextOrder);
                              }
                            : undefined
                        }
                      >
                        {mappedSortKey ? (
                          <span className="inline-flex items-center gap-1">
                            <span>{helpRequests && colKey === "applicant" ? (lang === "ml" ? meta.ml : "REQUESTED BY") : helpRequests && colKey === "createdBy" ? (lang === "ml" ? meta.ml : "ASSIGNED TO") : lang === "ml" ? meta.ml : meta.en.toUpperCase()}</span>
                            {isSortedCol ? (
                              sortOrder === "asc" ? (
                                <ArrowUp className="h-3 w-3 text-primary shrink-0" />
                              ) : (
                                <ArrowDown className="h-3 w-3 text-primary shrink-0" />
                              )
                            ) : (
                              <ArrowUpDown className="h-3 w-3 opacity-35 shrink-0" />
                            )}
                          </span>
                        ) : helpRequests && colKey === "applicant" ? (
                          lang === "ml" ? meta.ml : "REQUESTED BY"
                        ) : helpRequests && colKey === "createdBy" ? (
                          lang === "ml" ? meta.ml : "ASSIGNED TO"
                        ) : lang === "ml" ? (
                          meta.ml
                        ) : (
                          meta.en.toUpperCase()
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-semibold">
                {groupedRenderItems.map((item) => {
                  if (item.kind === "group") {
                    const isOpen = expandedGroups.has(item.key);
                    return (
                      <tr
                        key={`group-${item.key}`}
                        className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                        onClick={() => toggleGroup(item.key)}
                        aria-expanded={isOpen}
                      >
                        <td colSpan={tableColumnCount} className="p-0">
                          <div
                            className="grid items-center gap-2 px-3 py-1"
                            style={{ gridTemplateColumns: GROUP_STAT_GRID }}
                          >
                            <div className="flex min-w-0 items-center gap-1.5">
                              <ChevronRight
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform",
                                  isOpen && "rotate-90 text-[#FF6900]"
                                )}
                                aria-hidden="true"
                              />
                              <span className="truncate text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                                {item.label}
                              </span>
                            </div>
                            {GROUP_COUNT_VISIBLE.map((column) => {
                              const value = item.counts[column.key] ?? 0;
                              if (value === 0) {
                                // Zero counts are intentionally left vacant.
                                return <div key={column.key} className="flex justify-center" />;
                              }
                              return (
                                <div key={column.key} className="flex justify-center">
                                  <span
                                    className={cn(
                                      "flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums shadow-sm",
                                      column.tone
                                    )}
                                    title={`${lang === "ml" ? column.ml : column.en}: ${value}`}
                                  >
                                    {value}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  const record = item.record;
                  const isSelected = selectedIds.has(record.id);
                  const sch = schemes.find((s) => s.id === record.schemeId);
                  const displayName = getApplicantName(record.applicant, lang);

                  return (
                    <tr
                      key={record.id}
                      onClick={() => openRecordDetails(record.id)}
                      className={`cursor-pointer hover:bg-muted/40 transition-colors ${
                        "grouped" in item && item.grouped
                          ? "bg-slate-50/70 dark:bg-slate-900/40 border-l-2 border-l-[#FF6900]/60"
                          : ""
                      } ${isSelected ? "bg-primary/[0.04]" : ""}`}
                    >
                      <td className="p-3" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleOne(record.id)}
                          aria-label={`Select application ${record.reference}`}
                        />
                      </td>
                      {columnOrder.map((colKey) => {
                        if (!visibleColumns.has(colKey)) return null;
                        if (beneficiariesOnly && colKey === "status") return null;
                        if (
                          helpRequests &&
                          (colKey === "status" || colKey === "applyLink" || colKey === "trackingId")
                        ) {
                          return null;
                        }
                        if (!helpRequests && colKey === "notes") return null;
                        switch (colKey) {
                          case "appDate":
                            return (
                              <td key="appDate" className="p-3 font-bold text-foreground whitespace-nowrap">
                                {new Date(record.submittedAt || record.createdAt).toLocaleDateString("en-GB", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </td>
                            );
                          case "applicant":
                            return (
                              <td key="applicant" className="p-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div
                                    className={cn(
                                      "h-8 w-8 rounded-full border flex items-center justify-center font-extrabold text-xs shrink-0 shadow-2xs select-none",
                                      getApplicantAvatarStyle(record.applicant)
                                    )}
                                    title={displayName}
                                  >
                                    {getApplicantInitials(record.applicant)}
                                  </div>
                                  <div className="min-w-0">
                                    {helpRequests ? (
                                      <Link
                                        to="/admin/help-requests/$requestId"
                                        params={{ requestId: record.id }}
                                        className="font-bold text-foreground hover:text-primary hover:underline block truncate"
                                      >
                                        {displayName}
                                      </Link>
                                    ) : (
                                      <Link
                                        to="/admin/Applicants"
                                        className="font-bold text-foreground hover:text-primary hover:underline block truncate"
                                      >
                                        {displayName}
                                      </Link>
                                    )}
                                    <p className="text-[10.5px] font-sans tabular-nums text-muted-foreground">{record.mobile}</p>
                                  </div>
                                </div>
                              </td>
                            );
                          case "trackingId":
                            return (
                              <td key="trackingId" className="p-3 font-sans tabular-nums font-bold text-foreground whitespace-nowrap">
                                {record.trackingId}
                              </td>
                            );
                          case "scheme":
                            return (
                              <td key="scheme" className="p-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <Link
                                  to="/admin/schemes"
                                  className="font-bold text-foreground hover:underline block"
                                >
                                  {sch ? (lang === "ml" ? sch.ml : sch.en) : record.schemeId}
                                </Link>
                                <p className="text-[10px] text-muted-foreground font-semibold capitalize">
                                  {sch ? sch.category : record.schemeId}
                                </p>
                              </td>
                            );
                          case "district": {
                            const districtVal =
                              (lang === "ml" ? record.districtMl : record.districtEn) || "—";
                            return (
                              <td key="district" className="p-3 whitespace-nowrap">
                                <span
                                  className="block max-w-[160px] truncate font-semibold text-foreground"
                                  title={districtVal !== "—" ? districtVal : undefined}
                                >
                                  {districtVal}
                                </span>
                              </td>
                            );
                          }
                          case "mandalam": {
                            const mandalamVal =
                              (lang === "ml" ? record.mandalamMl : record.mandalamEn) || "—";
                            return (
                              <td key="mandalam" className="p-3 whitespace-nowrap">
                                <span
                                  className="block max-w-[160px] truncate font-medium text-foreground"
                                  title={mandalamVal !== "—" ? mandalamVal : undefined}
                                >
                                  {mandalamVal}
                                </span>
                              </td>
                            );
                          }
                          case "localBodyWard": {
                            const localBodyVal =
                              (lang === "ml" ? record.localBodyMl : record.localBodyEn) || "—";
                            const wardVal =
                              (lang === "ml" ? record.wardMl : record.wardEn) || "—";
                            return (
                              <td key="localBodyWard" className="p-3 whitespace-nowrap">
                                <p
                                  className="max-w-[220px] truncate font-semibold text-foreground"
                                  title={localBodyVal !== "—" ? localBodyVal : undefined}
                                >
                                  {localBodyVal}
                                </p>
                                <p
                                  className="max-w-[220px] truncate text-[10px] text-muted-foreground font-medium"
                                  title={wardVal !== "—" ? wardVal : undefined}
                                >
                                  {wardVal}
                                </p>
                              </td>
                            );
                          }
                          case "createdBy":
                            return (
                              <td key="createdBy" className="p-3 whitespace-nowrap">
                                {helpRequests ? (
                                  record.reviewer && record.reviewer !== "Not assigned" ? (
                                    <div className="flex items-center gap-2.5">
                                      <img
                                        src={getDesktopCreatorAvatar(record.reviewer)}
                                        alt={record.reviewer}
                                        className="h-8 w-8 shrink-0 rounded-full border border-border/50 object-cover"
                                      />
                                      <div className="min-w-0">
                                        <p className="truncate text-[11.5px] font-semibold text-foreground">
                                          {record.reviewer}
                                        </p>
                                        <p className="truncate text-[10px] font-medium text-muted-foreground">
                                          {record.reviewerDesignation ||
                                            reviewerDesignations[record.reviewer] ||
                                            getDesktopCreatorDesignation(record.reviewer)}
                                        </p>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                                        Unassigned
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(event) => {
                                          event.stopPropagation();
                                          setAssignTargetAppId(record.id);
                                          setAssignUserSearch("");
                                          setIsAssignDrawerOpen(true);
                                        }}
                                        className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10.5px] font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                                      >
                                        <UserPlus className="h-3 w-3" /> Assign
                                      </button>
                                      {assignFor === record.id && (
                                        <div className="fixed right-0 top-0 z-50 flex h-full w-[420px] max-w-full flex-col border-l border-border bg-card shadow-2xl">
                                          <div className="flex items-start justify-between gap-2 border-b border-border px-4 py-3">
                                            <div className="flex items-start gap-2">
                                              <UserPlus className="mt-0.5 h-4 w-4 text-primary" />
                                              <div>
                                                <p className="text-[14px] font-bold text-foreground">Assign Users</p>
                                                <p className="text-[11px] text-muted-foreground">Select desktop users to assign this request.</p>
                                              </div>
                                            </div>
                                            <button type="button" onClick={() => setAssignFor(null)} aria-label="Close" className="rounded-full border border-border p-1 text-muted-foreground hover:bg-muted">
                                              <X className="h-3.5 w-3.5" />
                                            </button>
                                          </div>

                                          <div className="flex items-center gap-2 px-4 py-2.5">
                                            <input
                                              value={assignQuery}
                                              onChange={(event) => setAssignQuery(event.target.value)}
                                              placeholder="Search users by name or designation..."
                                              className="h-9 flex-1 rounded-md border border-border bg-background px-2.5 text-[11.5px] outline-none"
                                            />
                                            <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-2.5 text-[11.5px] font-semibold">
                                              <SlidersHorizontal className="h-3.5 w-3.5 text-primary" /> Filter
                                            </button>
                                          </div>

                                          <div className="flex items-center justify-between border-y border-border px-4 py-2 text-[11px]">
                                            <span className="font-semibold text-muted-foreground">
                                              {assignSelected.length} of {ASSIGNABLE_USERS.length} users selected
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() => setAssignSelected(ASSIGNABLE_USERS.map((user) => user.name))}
                                              className="font-bold text-primary hover:underline"
                                            >
                                              Select All
                                            </button>
                                          </div>

                                          <div className="flex-1 space-y-2 overflow-y-auto p-3">
                                            {ASSIGNABLE_USERS.filter((user) =>
                                              `${user.name} ${user.role}`.toLowerCase().includes(assignQuery.toLowerCase())
                                            ).map((user) => {
                                              const checked = assignSelected.includes(user.name);
                                              return (
                                                <button
                                                  key={user.name}
                                                  type="button"
                                                  onClick={() =>
                                                    setAssignSelected((current) =>
                                                      current.includes(user.name)
                                                        ? current.filter((name) => name !== user.name)
                                                        : [...current, user.name]
                                                    )
                                                  }
                                                  className={cn(
                                                    "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                                                    checked ? "border-primary/60 bg-primary/5" : "border-border hover:bg-muted/60"
                                                  )}
                                                >
                                                  <span
                                                    className={cn(
                                                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                                                      checked ? "border-primary bg-primary text-primary-foreground" : "border-border"
                                                    )}
                                                  >
                                                    {checked && <Check className="h-3 w-3" />}
                                                  </span>
                                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                                                    {user.name.charAt(0)}
                                                  </span>
                                                  <span className="min-w-0">
                                                    <span className="block truncate text-[12px] font-semibold text-foreground">{user.name}</span>
                                                    <span className="block truncate text-[10.5px] text-muted-foreground">
                                                      {user.role} · {user.location}
                                                    </span>
                                                  </span>
                                                </button>
                                              );
                                            })}
                                          </div>

                                          <div className="flex items-center justify-end gap-2 border-t border-border px-4 py-3">
                                            <button
                                              type="button"
                                              onClick={() => { setAssignFor(null); setAssignSelected([]); }}
                                              className="h-9 rounded-md border border-border px-4 text-[12px] font-semibold"
                                            >
                                              Skip
                                            </button>
                                            <button
                                              type="button"
                                              disabled={assignSelected.length === 0}
                                              onClick={() => {
                                                setAssignedOverrides((current) => ({ ...current, [record.id]: assignSelected[0] }));
                                                setAssignFor(null);
                                                setAssignSelected([]);
                                              }}
                                              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-[12px] font-bold text-primary-foreground disabled:opacity-40"
                                            >
                                              <Check className="h-3.5 w-3.5" /> Assign &amp; Save
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )
                                ) : (
                                  (() => {
                                    const assignedToName =
                                      record.reviewer && record.reviewer !== "Not assigned"
                                        ? record.reviewer
                                        : desktopApplicantCreatorNames[0];
                                    return (
                                      <div className="flex items-center gap-2.5">
                                        <img
                                          src={getDesktopCreatorAvatar(assignedToName)}
                                          alt={assignedToName}
                                          className="h-8 w-8 shrink-0 rounded-full border border-border/50 object-cover"
                                        />
                                        <div className="min-w-0">
                                          <p className="truncate font-bold text-foreground">{assignedToName}</p>
                                          <p className="truncate text-[10px] font-medium text-muted-foreground">
                                            {reviewerDesignations[assignedToName] ||
                                              getDesktopCreatorDesignation(assignedToName)}
                                          </p>
                                        </div>
                                      </div>
                                    );
                                  })()
                                )}
                              </td>
                            );
                          case "status": {
                            const currentStatus = record.appStatus || record.queueStage;
                            let followUpDateText: string | null = null;
                            if (currentStatus === "Received") {
                              try {
                                const raw = window.localStorage.getItem(`vikasita_desktop_mock_progress_v1:${record.id}`);
                                const parsed = raw ? (JSON.parse(raw) as { followUp?: { at?: string } }) : null;
                                const rawDate = parsed?.followUp?.at || (record.queueStage === "Follow-up needed" ? record.createdAt : undefined);
                                if (rawDate) {
                                  const d = new Date(rawDate);
                                  if (!Number.isNaN(d.getTime())) {
                                    followUpDateText = d.toLocaleDateString(lang === "ml" ? "ml-IN" : "en-IN", { day: "2-digit", month: "short", year: "numeric" });
                                  }
                                }
                              } catch {
                                // ignore storage errors
                              }
                            }
                            return (
                              <td key="status" className="p-3 whitespace-nowrap">
                                <div className="flex flex-col items-start gap-1">
                                  <StatusPill status={currentStatus} />
                                  {followUpDateText && (
                                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                                      {lang === "ml" ? "ഫോളോ അപ്പ്:" : "Follow up:"} {followUpDateText}
                                    </span>
                                  )}
                                </div>
                              </td>
                            );
                          }
                          case "applyLink":
                            return (
                              <td key="applyLink" className="p-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <a
                                  href={record.applyUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[11px] font-bold hover:bg-primary/20 transition-colors"
                                >
                                  <ExternalLink className="h-3 w-3" /> Apply
                                </a>
                              </td>
                            );
                          case "notes":
                            return (
                              <td key="notes" className="p-3">
                                <p
                                  className="max-w-[260px] truncate text-[11px] font-medium text-muted-foreground"
                                  title={record.notes || undefined}
                                >
                                  {record.notes || "—"}
                                </p>
                              </td>
                            );
                          case "actions":
                            return (
                            <td
                              key="actions"
                              className="sticky right-0 z-10 min-w-[64px] bg-card p-3 text-right shadow-[-10px_0_12px_-12px_rgba(15,23,42,0.35)]"
                              onClick={(e) => e.stopPropagation()}
                            >
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button
                                      type="button"
                                      className="h-8 w-8 inline-flex items-center justify-center rounded-full border border-border bg-background md:bg-white dark:md:bg-slate-800 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                                      title={lang === "ml" ? "നടപടികൾ" : "Actions"}
                                    >
                                      <MoreVertical className="h-4 w-4" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-56 p-1 space-y-0.5 shadow-xl border-border">
                                    {helpRequests ? (
                                      <>
                                        <DropdownMenuItem
                                          onClick={() => openRecordDetails(record.id)}
                                          className="cursor-pointer text-xs font-semibold"
                                        >
                                          <Eye className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                          {lang === "ml" ? "അഭ്യർത്ഥന വിവരങ്ങൾ കാണുക" : "View Request Details"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => {
                                            setAssignTargetAppId(record.id);
                                            setAssignUserSearch("");
                                            setIsAssignDrawerOpen(true);
                                          }}
                                          className="cursor-pointer text-xs font-semibold"
                                        >
                                          <UserCheck className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                          {lang === "ml" ? "ഉപയോക്താവിനെ അസൈൻ ചെയ്യുക" : "Assign User"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild className="cursor-pointer text-xs font-semibold">
                                          <Link
                                            to="/admin/applications/new"
                                            search={{
                                              applicantId: record.id,
                                              mobile: record.mobile ? record.mobile.replace(/\D/g, "") : "9847012345",
                                              skipOtp: "true",
                                              edit: "true",
                                              step: "2",
                                              name: getApplicantName(record.applicant, "en"),
                                              districtId: record.districtId,
                                              fromHelpRequest: "true",
                                            }}
                                          >
                                            <FileEdit className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                            {lang === "ml" ? "അപേക്ഷയാക്കി മാറ്റുക" : "Convert to Application"}
                                          </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => {
                                            const digits = (record.mobile || "").replace(/\D/g, "");
                                            if (digits) window.location.href = `tel:${digits}`;
                                          }}
                                          className="cursor-pointer text-xs font-semibold"
                                        >
                                          <Phone className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                          {lang === "ml" ? "അപേക്ഷകനെ വിളിക്കുക" : "Call Applicant"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => {
                                            const digits = (record.mobile || "").replace(/\D/g, "");
                                            if (digits) window.location.href = `sms:${digits}`;
                                          }}
                                          className="cursor-pointer text-xs font-semibold"
                                        >
                                          <MessageSquare className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                          {lang === "ml" ? "അപേക്ഷകന് സന്ദേശം അയക്കുക" : "Message Applicant"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => {
                                            const digits = (record.mobile || "").replace(/\D/g, "");
                                            const phone = digits.length === 10 ? `91${digits}` : digits;
                                            if (phone) {
                                              window.open(`https://wa.me/${phone}`, "_blank", "noopener,noreferrer");
                                            }
                                          }}
                                          className="cursor-pointer text-xs font-semibold"
                                        >
                                          <svg viewBox="0 0 24 24" className="mr-2 h-3.5 w-3.5 shrink-0" aria-hidden="true">
                                            <path fill="#25D366" d="M12 2a10 10 0 0 0-8.66 15l-1.3 4.75 4.88-1.28A10 10 0 1 0 12 2Z" />
                                            <path fill="#FFFFFF" d="M16.57 14.37c-.24-.12-1.43-.71-1.65-.79-.22-.08-.38-.12-.54.12s-.62.79-.76.95c-.14.16-.28.18-.52.06a6.56 6.56 0 0 1-1.93-1.19 7.25 7.25 0 0 1-1.33-1.66c-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.41-.54-.42h-.46a.89.89 0 0 0-.64.3 2.7 2.7 0 0 0-.84 2c0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.15.2-.57.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28Z" />
                                          </svg>
                                          {lang === "ml" ? "വാട്ട്‌സ്ആപ്പ് സന്ദേശം" : "Message WhatsApp"}
                                        </DropdownMenuItem>
                                        {record.reviewer && record.reviewer !== "Not assigned" && (
                                          <>
                                            <DropdownMenuItem
                                              onClick={() =>
                                                toast.info(
                                                  lang === "ml"
                                                    ? `${record.reviewer} എന്നയാളിലേക്ക് സന്ദേശം അയയ്ക്കുന്നു.`
                                                    : `Sending message to ${record.reviewer}.`
                                                )
                                              }
                                              className="cursor-pointer text-xs font-semibold"
                                            >
                                              <Mail className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                              {lang === "ml" ? "ഉപയോക്താവിന് സന്ദേശം" : "Message User"}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                              onClick={() =>
                                                toast.info(
                                                  lang === "ml"
                                                    ? `${record.reviewer} എന്നയാളെ വിളിക്കുന്നു...`
                                                    : `Calling ${record.reviewer}...`
                                                )
                                              }
                                              className="cursor-pointer text-xs font-semibold"
                                            >
                                              <Phone className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                              {lang === "ml" ? "ഉപയോക്താവിനെ വിളിക്കുക" : "Call User"}
                                            </DropdownMenuItem>
                                          </>
                                        )}
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                          onClick={() => handleDeleteRecord(record.id)}
                                          className="cursor-pointer text-xs font-semibold text-destructive focus:bg-destructive/10 focus:text-destructive"
                                        >
                                          <Trash2 className="h-3.5 w-3.5 mr-2 text-destructive" />
                                          {lang === "ml" ? "നീക്കം ചെയ്യുക" : "Delete"}
                                        </DropdownMenuItem>
                                      </>
                                    ) : (
                                      <>
                                    <DropdownMenuItem
                                      onClick={() => openRecordDetails(record.id)}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <Eye className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "കാണുക" : "View Details"}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      onClick={() => navigate({ to: "/admin/applications/$applicationId/verify", params: { applicationId: record.id } })}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <Pencil className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "തിരുത്തുക" : "Edit"}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      onClick={() => window.open("https://kerala.gov.in", "_blank")}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "ഔദ്യോഗിക വെബ്‌സൈറ്റ്" : "Official Website"}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      onClick={() => {
                                        navigator.clipboard.writeText(`https://vikasita.kerala.gov.in/track/${record.trackingId}`);
                                        toast.success(
                                          lang === "ml"
                                            ? "ട്രാക്കിംഗ് ലിങ്ക് കോപ്പി ചെയ്തു!"
                                            : "Tracking link copied to clipboard!"
                                        );
                                      }}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <LinkIcon className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "ട്രാക്കിംഗ് ലിങ്ക്" : "Tracking Link"}
                                    </DropdownMenuItem>

                                    <DropdownMenuSub>
                                      <DropdownMenuSubTrigger className="cursor-pointer text-xs font-semibold">
                                        <RefreshCw className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                        {lang === "ml" ? "സ്റ്റാറ്റസ് മാറ്റുക" : "Change Status"}
                                      </DropdownMenuSubTrigger>
                                      <DropdownMenuSubContent className="w-52 p-1">
                                        {applicationStatuses.map((stg) => (
                                          <DropdownMenuItem
                                            key={stg}
                                            onClick={() => handleUpdateStatus(record.id, stg)}
                                            className={`cursor-pointer text-xs font-semibold ${record.appStatus === stg ? "bg-accent font-bold" : ""}`}
                                          >
                                            {stg === "Approved"
                                              ? "Beneficiaries"
                                              : stg === "Document Verified"
                                                ? "Documents Verified"
                                                : stg}
                                          </DropdownMenuItem>
                                        ))}
                                      </DropdownMenuSubContent>
                                    </DropdownMenuSub>

                                    <DropdownMenuItem
                                      onClick={() => {
                                        setAssignTargetAppId(record.id);
                                        setAssignUserSearch("");
                                        setIsAssignDrawerOpen(true);
                                      }}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <UserCheck className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml"
                                        ? "അസൈൻ ചെയ്തയാളെ മാറ്റുക"
                                        : "Change Assign User"}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      onClick={() => {
                                        toast.info(
                                          lang === "ml"
                                            ? `${getApplicantName(record.applicant, "ml")} എന്ന അപേക്ഷകന് സന്ദേശം അയയ്ക്കുന്നു.`
                                            : `Sending message to applicant ${getApplicantName(record.applicant, "en")}.`
                                        );
                                      }}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "അപേക്ഷകന് സന്ദേശം" : "Message Applicant"}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      onClick={() => {
                                        toast.info(
                                          lang === "ml"
                                            ? `${record.reviewer || "ഉപയോക്താവ്"} എന്നയാളിലേക്ക് സന്ദേശം അയയ്ക്കുന്നു.`
                                            : `Sending message to user ${record.reviewer || "Unassigned"}.`
                                        );
                                      }}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <Mail className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "ഉപയോക്താവിന് സന്ദേശം" : "Message User"}
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                      onClick={() => handleDeleteRecord(record.id)}
                                      className="cursor-pointer text-xs font-semibold text-destructive focus:bg-destructive/10 focus:text-destructive"
                                    >
                                      <Trash2 className="h-3.5 w-3.5 mr-2 text-destructive" />
                                      {lang === "ml" ? "നീക്കം ചെയ്യുക" : "Delete"}
                                    </DropdownMenuItem>
                                      </>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                            );
                          default:
                            return null;
                        }
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {isGroupedView ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-border bg-card px-4 py-3 text-xs font-semibold text-muted-foreground">
              <span>
                {lang === "ml"
                  ? `${groupedApplications.length} ഗ്രൂപ്പുകൾ · ${sorted.length} അപേക്ഷകൾ`
                  : `${groupedApplications.length} ${groupedApplications.length === 1 ? "group" : "groups"} · ${sorted.length} ${sorted.length === 1 ? "application" : "applications"}`}
              </span>
              <span className="text-[11px]">
                {lang === "ml"
                  ? "അപേക്ഷകൾ കാണാൻ ഗ്രൂപ്പിൽ ക്ലിക്ക് ചെയ്യുക"
                  : "Click a group to view its applications"}
              </span>
            </div>
          ) : (
            renderPagination(true)
          )}
        </div>
      )}

      {/* Pagination Footer for Cards View */}
      {viewMode === "cards" && renderPagination(false)}

        {/* Edit Application Modal */}
        {editingRecord && (
          <Dialog open={!!editingRecord} onOpenChange={() => setEditingRecord(null)}>
            <DialogContent className="sm:max-w-md" style={applicationsThemeStyles}>
              <DialogHeader>
                <DialogTitle className="text-base font-bold">
                  {lang === "ml" ? "അപേക്ഷ തിരുത്തുക" : "Edit Application"} ({editingRecord.reference})
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2 text-xs">
                <div>
                  <label className="font-semibold block mb-1">
                    {lang === "ml" ? "അപേക്ഷകന്റെ പേര്" : "Applicant Name"}
                  </label>
                  <input
                    type="text"
                    value={editingRecord.applicant}
                    onChange={(e) => setEditingRecord({ ...editingRecord, applicant: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-border bg-background font-semibold outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">
                    {lang === "ml" ? "ഫോൺ നമ്പർ" : "Mobile Number"}
                  </label>
                  <input
                    type="text"
                    value={editingRecord.mobile}
                    onChange={(e) => setEditingRecord({ ...editingRecord, mobile: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-border bg-background font-semibold outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">
                    {lang === "ml" ? "സ്റ്റാറ്റസ്" : "Status"}
                  </label>
                  <select
                    value={editingRecord.appStatus || "Pending"}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        appStatus: e.target.value as ApplicationStatus,
                      })
                    }
                    className="w-full h-8 px-2.5 rounded-lg border border-border bg-background font-semibold outline-none focus:ring-1 focus:ring-primary"
                  >
                    {applicationStatuses.map((stg) => (
                      <option key={stg} value={stg}>{stg === "Approved" ? "Beneficiaries" : stg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">
                    {lang === "ml" ? "അസൈൻ ചെയ്തയാൾ" : "Assigned Reviewer"}
                  </label>
                  <select
                    value={editingRecord.reviewer}
                    onChange={(e) => setEditingRecord({ ...editingRecord, reviewer: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-border bg-background font-semibold outline-none focus:ring-1 focus:ring-primary"
                  >
                    {applicationReviewers.map((rev) => (
                      <option key={rev} value={rev}>{rev}</option>
                    ))}
                  </select>
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingRecord(null)}>
                  {lang === "ml" ? "റദ്ദാക്കുക" : "Cancel"}
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setApplicationsList((prev) =>
                      prev.map((item) => (item.id === editingRecord.id ? editingRecord : item))
                    );
                    setEditingRecord(null);
                    toast.success(lang === "ml" ? "അപേക്ഷ അപ്‌ഡേറ്റ് ചെയ്തു" : "Application updated");
                  }}
                >
                  {lang === "ml" ? "സേവ് ചെയ്യുക" : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Import Applications Popup */}
        <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
          <DialogContent
            className="sm:max-w-md font-sans bg-white dark:bg-slate-900 [&>button.absolute]:flex [&>button.absolute]:h-7 [&>button.absolute]:w-7 [&>button.absolute]:items-center [&>button.absolute]:justify-center [&>button.absolute]:rounded-full [&>button.absolute]:bg-slate-100 [&>button.absolute]:text-slate-600 [&>button.absolute]:opacity-100 hover:[&>button.absolute]:bg-slate-200 dark:[&>button.absolute]:bg-slate-800 dark:[&>button.absolute]:text-slate-300 dark:hover:[&>button.absolute]:bg-slate-700"
            style={applicationsThemeStyles}
          >
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary shrink-0" />
                <span>{lang === "ml" ? "അപേക്ഷകൾ ഇംപോർട്ട് ചെയ്യുക" : "Import Applications"}</span>
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3.5 py-1 text-xs">
              <p className="text-muted-foreground leading-relaxed">
                {lang === "ml"
                  ? "അപേക്ഷാ രേഖകൾ ബൾക്കായി ചേർക്കാൻ CSV അല്ലെങ്കിൽ Excel (.xlsx) ഫയൽ അപ്‌ലോഡ് ചെയ്യുക."
                  : "Upload a CSV or Excel (.xlsx) spreadsheet to bulk import application records."}
              </p>

              <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 hover:bg-muted/50 hover:border-primary/50 px-4 py-6 text-center cursor-pointer transition-colors">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Upload className="h-5 w-5" />
                </div>
                {importFile ? (
                  <div className="space-y-0.5">
                    <p className="font-bold text-foreground truncate max-w-[260px]">{importFile.name}</p>
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      {(importFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    <p className="font-bold text-foreground">
                      {lang === "ml" ? "ഫയൽ തിരഞ്ഞെടുക്കാൻ ക്ലിക്ക് ചെയ്യുക" : "Click to choose a file"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      CSV, XLSX, XLS (Max 10 MB)
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => setImportFile(e.target.files?.[0] ?? null)}
                />
              </label>

              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/20 px-3 py-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {lang === "ml" ? "സാമ്പിൾ ടെംപ്ലേറ്റ് ആവശ്യമുണ്ടോ?" : "Need the column format?"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const csv =
                      "Reference,Date,Applicant Name,Mobile,Scheme,Area,Org District,Status\nAPP-NEW-001,2026-11-30,Ramesh Kumar,9400000000,PM Kisan Samman Nidhi,Thiruvananthapuram Urban,Thiruvananthapuram,Received\n";
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "applications_import_template.csv";
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success(
                      lang === "ml" ? "സാമ്പിൾ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്തു" : "Sample template downloaded"
                    );
                  }}
                  className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                >
                  {lang === "ml" ? "ടെംപ്ലേറ്റ് ഡൗൺലോഡ്" : "Download CSV Template"}
                </button>
              </div>

              <div>
                <label className="font-semibold block mb-1.5">
                  {lang === "ml" ? "ഡ്യൂപ്ലിക്കേറ്റ് രേഖകൾ" : "Duplicate Handling"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setImportDuplicateMode("skip")}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left font-semibold transition-colors cursor-pointer",
                      importDuplicateMode === "skip"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    )}
                  >
                    {lang === "ml" ? "ഡ്യൂപ്ലിക്കേറ്റുകൾ ഒഴിവാക്കുക" : "Skip Duplicates"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportDuplicateMode("update")}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left font-semibold transition-colors cursor-pointer",
                      importDuplicateMode === "update"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    )}
                  >
                    {lang === "ml" ? "നിലവിലുള്ളവ അപ്‌ഡേറ്റ് ചെയ്യുക" : "Update Existing"}
                  </button>
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => setImportDialogOpen(false)}>
                {lang === "ml" ? "റദ്ദാക്കുക" : "Cancel"}
              </Button>
              <Button
                size="sm"
                disabled={!importFile}
                onClick={() => {
                  const fileName = importFile?.name ?? "file";
                  setImportDialogOpen(false);
                  setImportFile(null);
                  toast.success(
                    lang === "ml"
                      ? `"${fileName}" വിജയകരമായി ഇംപോർട്ട് ചെയ്തു`
                      : `Imported "${fileName}" successfully`
                  );
                }}
              >
                <Upload className="h-3.5 w-3.5 mr-1.5" />
                {lang === "ml" ? "ഇംപോർട്ട് ചെയ്യുക" : "Import Applications"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Export Applications Popup */}
        <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
          <DialogContent
            className="sm:max-w-lg font-sans bg-white dark:bg-slate-900 [&>button.absolute]:flex [&>button.absolute]:h-7 [&>button.absolute]:w-7 [&>button.absolute]:items-center [&>button.absolute]:justify-center [&>button.absolute]:rounded-full [&>button.absolute]:bg-slate-100 [&>button.absolute]:text-slate-600 [&>button.absolute]:opacity-100 hover:[&>button.absolute]:bg-slate-200 dark:[&>button.absolute]:bg-slate-800 dark:[&>button.absolute]:text-slate-300 dark:hover:[&>button.absolute]:bg-slate-700"
            style={applicationsThemeStyles}
          >
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Download className="h-4 w-4 text-primary shrink-0" />
                <span>{lang === "ml" ? "അപേക്ഷകൾ എക്സ്പോർട്ട് ചെയ്യുക" : "Export Applications"}</span>
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3.5 py-1 text-xs">
              <div>
                <label className="font-semibold block mb-1.5">
                  {lang === "ml" ? "എക്സ്പോർട്ട് പരിധി" : "Export Scope"}
                </label>
                <div className={cn("grid gap-2", selectedIds.size > 0 ? "grid-cols-3" : "grid-cols-2")}>
                  <button
                    type="button"
                    onClick={() => setExportScope("filtered")}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-semibold transition-colors cursor-pointer",
                      exportScope === "filtered"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    )}
                  >
                    <span className="truncate">{lang === "ml" ? "ഫിൽട്ടർ ചെയ്തവ" : "Current Filtered"}</span>
                    <span className="tabular-nums font-bold shrink-0">{filtered.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportScope("all")}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-semibold transition-colors cursor-pointer",
                      exportScope === "all"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    )}
                  >
                    <span className="truncate">{lang === "ml" ? "എല്ലാ അപേക്ഷകളും" : "All Applications"}</span>
                    <span className="tabular-nums font-bold shrink-0">{applicationsList.length}</span>
                  </button>
                  {selectedIds.size > 0 && (
                    <button
                      type="button"
                      onClick={() => setExportScope("selected")}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-semibold transition-colors cursor-pointer",
                        exportScope === "selected"
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      )}
                    >
                      <span className="truncate">{lang === "ml" ? "തിരഞ്ഞെടുത്തവ" : "Selected"}</span>
                      <span className="tabular-nums font-bold shrink-0">{selectedIds.size}</span>
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1.5">
                  {lang === "ml" ? "ഫയൽ ഫോർമാറ്റ്" : "File Format"}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "csv", label: "CSV (.csv)" },
                      { id: "xlsx", label: "Excel (.xlsx)" },
                      { id: "pdf", label: "PDF (.pdf)" },
                    ] as const
                  ).map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setExportFormat(fmt.id)}
                      className={cn(
                        "rounded-lg border px-2.5 py-2 text-center font-semibold transition-colors cursor-pointer",
                        exportFormat === fmt.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      )}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1.5">
                  {lang === "ml" ? "കോളങ്ങൾ" : "Columns"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setExportColumnsMode("visible")}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left font-semibold transition-colors cursor-pointer",
                      exportColumnsMode === "visible"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    )}
                  >
                    {lang === "ml" ? "ദൃശ്യമായ കോളങ്ങൾ മാത്രം" : "Visible Columns Only"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportColumnsMode("all")}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left font-semibold transition-colors cursor-pointer",
                      exportColumnsMode === "all"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    )}
                  >
                    {lang === "ml" ? "എല്ലാ കോളങ്ങളും" : "All Columns"}
                  </button>
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => setExportDialogOpen(false)}>
                {lang === "ml" ? "റദ്ദാക്കുക" : "Cancel"}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const exportRows =
                    exportScope === "all"
                      ? applicationsList
                      : exportScope === "selected"
                        ? applicationsList.filter((r) => selectedIds.has(r.id))
                        : filtered;
                  if (exportFormat === "csv") {
                    const headers = [
                      "Reference",
                      "Date",
                      "Applicant",
                      "Mobile",
                      "Scheme",
                      "Area",
                      "Org District",
        "Assigned To",
                      "Status",
                    ];
                    const lines = exportRows.map((row) => {
                      const sch = schemes.find((s) => s.id === row.schemeId);
                      const vals = [
                        row.reference,
                        row.createdAt.slice(0, 10),
                        getApplicantName(row.applicant, lang),
                        row.mobile,
                        sch ? (lang === "ml" ? sch.ml : sch.en) : row.schemeId,
                        row.area,
                        row.orgDistrict,
                        row.reviewer,
                        row.appStatus || row.queueStage,
                      ];
                      return vals.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
                    });
                    const csv = [headers.join(","), ...lines].join("\n");
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `applications_export_${new Date().toISOString().slice(0, 10)}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }
                  setExportDialogOpen(false);
                  toast.success(
                    lang === "ml"
                      ? `${exportRows.length} അപേക്ഷകൾ (${exportFormat.toUpperCase()}) എക്സ്പോർട്ട് ചെയ്തു`
                      : `Exported ${exportRows.length} applications as ${exportFormat.toUpperCase()}`
                  );
                }}
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                {lang === "ml" ? "എക്സ്പോർട്ട് ചെയ്യുക" : "Export"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Right Side Popup Sheet for Assigning User */}
        <Sheet open={isAssignDrawerOpen} onOpenChange={setIsAssignDrawerOpen}>
          <SheetContent side="right" style={applicationsThemeStyles} className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0 bg-white border-l border-border z-50">
            <SheetHeader className="p-5 border-b border-border bg-white text-left space-y-1">
              <SheetTitle className="text-base font-bold flex items-center gap-2 text-foreground">
                <UserPlus className="h-5 w-5 text-primary" />
                <span>
                  {tr(
                    "Assign Users",
                    "ഉപയോക്താക്കളെ അസൈൻ ചെയ്യുക"
                  )}
                </span>
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                {tr(
                  "Select desktop users to assign this role. Multi-selection enabled.",
                  "ഈ റോൾ നൽകാനായി ഉപയോക്താക്കളെ തിരഞ്ഞെടുക്കുക (ഒന്നിലധികം പേരെ തിരഞ്ഞെടുക്കാം)."
                )}
              </SheetDescription>

              <div className="relative mt-3 flex items-center gap-2 pt-1">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={assignUserSearch}
                    onChange={(e) => setAssignUserSearch(e.target.value)}
                    placeholder={tr(
                      "Search users by name or designation...",
                      "പേരിലോ തസ്തികയിലോ തിരയുക..."
                    )}
                    className="h-9 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer",
                        drawerActiveFilterCount > 0
                          ? "border-primary bg-primary/10 text-primary font-bold"
                          : "border-border bg-background text-foreground hover:bg-muted"
                      )}
                    >
                      <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{tr("Filter", "ഫിൽട്ടർ")}</span>
                      {drawerActiveFilterCount > 0 && (
                        <span className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                          {drawerActiveFilterCount}
                        </span>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-72 p-3 text-xs space-y-3 max-h-96 overflow-y-auto z-50 bg-white border border-border shadow-xl rounded-xl">
                    <div className="flex items-center justify-between pb-1.5 border-b border-border">
                      <span className="font-bold text-foreground text-xs">{tr("Filter Users", "ഉപയോക്താക്കളെ ഫിൽട്ടർ ചെയ്യുക")}</span>
                      {drawerActiveFilterCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerSelectedDesignations([]);
                            setDrawerSelectedRegions([]);
                            setDrawerSelectedOrgDistricts([]);
                            setDrawerSelectedMandalams([]);
                            setDrawerSelectedAreas([]);
                            setDrawerSelectedBooths([]);
                          }}
                          className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                        >
                          {tr("Reset All", "റീസെറ്റ് ചെയ്യുക")}
                        </button>
                      )}
                    </div>

                    <FilterDropdownSelector
                      title={tr("Designation", "തസ്തിക")}
                      placeholder={tr("Select Designation", "തസ്തിക തിരഞ്ഞെടുക്കുക")}
                      options={availDesignations}
                      selectedValues={drawerSelectedDesignations}
                      onChange={setDrawerSelectedDesignations}
                      tr={tr}
                    />

                    <FilterDropdownSelector
                      title={tr("Region", "മേഖല")}
                      placeholder={tr("Select Region", "മേഖല തിരഞ്ഞെടുക്കുക")}
                      options={availRegions}
                      selectedValues={drawerSelectedRegions}
                      onChange={setDrawerSelectedRegions}
                      tr={tr}
                    />

                    <FilterDropdownSelector
                      title={tr("Org District", "സംഘടനാ ജില്ല")}
                      placeholder={tr("Select Org District", "സംഘടനാ ജില്ല തിരഞ്ഞെടുക്കുക")}
                      options={availOrgDistricts}
                      selectedValues={drawerSelectedOrgDistricts}
                      onChange={setDrawerSelectedOrgDistricts}
                      tr={tr}
                    />

                    <FilterDropdownSelector
                      title={tr("Mandalam", "മണ്ഡലം")}
                      placeholder={tr("Select Mandalam", "മണ്ഡലം തിരഞ്ഞെടുക്കുക")}
                      options={availMandalams}
                      selectedValues={drawerSelectedMandalams}
                      onChange={setDrawerSelectedMandalams}
                      tr={tr}
                    />

                    <FilterDropdownSelector
                      title={tr("Area", "ഏരിയ")}
                      placeholder={tr("Select Area", "ഏരിയ തിരഞ്ഞെടുക്കുക")}
                      options={availAreas}
                      selectedValues={drawerSelectedAreas}
                      onChange={setDrawerSelectedAreas}
                      tr={tr}
                    />

                    <FilterDropdownSelector
                      title={tr("Booth", "ബൂത്ത്")}
                      placeholder={tr("Select Booth", "ബൂത്ത് തിരഞ്ഞെടുക്കുക")}
                      options={availBooths}
                      selectedValues={drawerSelectedBooths}
                      onChange={setDrawerSelectedBooths}
                      tr={tr}
                    />
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </SheetHeader>

            <div className="flex items-center justify-between px-5 py-2.5 bg-white border-b border-border text-xs shrink-0">
              <span className="font-semibold text-muted-foreground">
                {tr(
                  `${selectedAssignUserIds.size} of ${filteredAssignableUsers.length} users selected`,
                  `${selectedAssignUserIds.size} / ${filteredAssignableUsers.length} ഉപയോക്താക്കൾ`
                )}
              </span>
              <button
                type="button"
                onClick={handleToggleSelectAllUsers}
                className="text-primary font-bold hover:underline cursor-pointer text-xs"
              >
                {selectedAssignUserIds.size === filteredAssignableUsers.length
                  ? tr("Deselect All", "എല്ലാം ഒഴിവാക്കുക")
                  : tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-white">
              {filteredAssignableUsers.length === 0 ? (
                <div className="py-10 text-center text-xs text-muted-foreground">
                  {tr("No matching users found.", "ഉപയോക്താക്കളെ കണ്ടെത്തിയില്ല.")}
                </div>
              ) : (
                filteredAssignableUsers.map((user) => {
                  const isChecked = selectedAssignUserIds.has(user.id);
                  return (
                    <div
                      key={user.id}
                      onClick={() => toggleSelectUser(user.id)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer select-none",
                        isChecked
                          ? "border-primary/50 bg-white shadow-2xs ring-1 ring-primary/20"
                          : "border-border/60 bg-white hover:bg-slate-50/60"
                      )}
                    >
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => toggleSelectUser(user.id)}
                        className="pointer-events-none"
                      />
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="h-8 w-8 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-700 text-xs">
                          {user.name.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-xs text-foreground truncate">
                          {lang === "ml" ? user.nameMl || user.name : user.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {lang === "ml" ? user.roleMl || user.role : user.role}
                          {user.location && (
                            <span className="text-muted-foreground/80 font-medium">
                              {" • "}
                              {user.location}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 border-t border-border bg-white flex items-center justify-end gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAssignDrawerOpen(false)}
                className="h-9 px-3.5 text-xs font-semibold cursor-pointer bg-white"
              >
                {tr("Skip", "ഒഴിവാക്കുക")}
              </Button>
              <Button
                type="button"
                onClick={handleConfirmAssign}
                disabled={selectedAssignUserIds.size === 0}
                className="h-9 px-4 text-xs font-bold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {tr("Assign & Save", "അസൈൻ ചെയ്ത് സേവ് ചെയ്യുക")}
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        {/* Right Side Popup Sheet for Manage Columns */}
        <Sheet open={isManageColumnsOpen} onOpenChange={setIsManageColumnsOpen}>
          <SheetContent side="right" style={applicationsThemeStyles} className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0 bg-white border-l border-border z-50">
            <SheetHeader className="p-5 border-b border-border bg-white text-left space-y-1">
              <SheetTitle className="text-base font-bold flex items-center gap-2 text-foreground">
                <Columns3 className="h-5 w-5 text-primary" />
                <span>{tr("Manage Columns", "കോളങ്ങൾ കൈകാര്യം ചെയ്യുക")}</span>
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                {tr(
                  "Check to show or hide columns. Drag handle to reorder columns in the table.",
                  "കോളങ്ങൾ കാണിക്കുക / മറയ്ക്കുക. പട്ടികയിലെ കോളങ്ങളുടെ ക്രമം മാറ്റാൻ ഡ്രാഗ് ചെയ്യുക."
                )}
              </SheetDescription>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">
                  {tr(
                    `${visibleColumns.size} of ${manageableApplicationColumns.length} visible`,
                    `${visibleColumns.size} / ${manageableApplicationColumns.length} കാണിക്കുന്നു`
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setVisibleColumns(new Set(manageableApplicationColumns.map((c) => c.key)));
                    setColumnOrder(
                      normalizeApplicationColumnOrder(manageableApplicationColumns.map((c) => c.key))
                    );
                  }}
                  className="text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  {tr("Show All", "എല്ലാം കാണിക്കുക")}
                </button>
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto p-5 space-y-2">
              {columnOrder.map((colKey, index) => {
                const meta = APPLICATION_COLUMNS.find((c) => c.key === colKey);
                if (!meta) return null;
                if (
                  helpRequests &&
                  (colKey === "status" || colKey === "applyLink" || colKey === "trackingId")
                ) {
                  return null;
                }
                if (!helpRequests && colKey === "notes") return null;
                const isChecked = visibleColumns.has(colKey);
                return (
                  <div
                    key={colKey}
                    draggable
                    onDragStart={() => handleDragStartColumn(index)}
                    onDragOver={handleDragOverColumn}
                    onDrop={(e) => handleDropColumn(e, index)}
                    className={`flex items-center gap-3 rounded-xl border border-border/70 p-3 text-xs bg-white transition-all hover:border-primary/40 hover:shadow-2xs ${
                      draggedColumnIndex === index ? "opacity-40 bg-muted" : ""
                    }`}
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0" />
                    <Checkbox
                      id={`sheet-col-app-${colKey}`}
                      checked={isChecked}
                      disabled={colKey === "actions"}
                      onCheckedChange={() => toggleColumn(colKey)}
                    />
                    <label
                      htmlFor={`sheet-col-app-${colKey}`}
                      className="flex-1 text-xs font-bold text-foreground cursor-pointer select-none truncate"
                    >
                    {helpRequests && colKey === "applicant" ? (lang === "ml" ? meta.ml : "Requested by") : helpRequests && colKey === "createdBy" ? (lang === "ml" ? meta.ml : "Assigned To") : lang === "ml" ? meta.ml : meta.en}
                    </label>
                  </div>
                );
              })}
            </div>

            <SheetFooter className="p-4 border-t border-border bg-slate-50 dark:bg-slate-900/80 flex flex-row items-center justify-between gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setVisibleColumns(new Set(DEFAULT_VISIBLE_COLUMNS));
                  setColumnOrder(normalizeApplicationColumnOrder(DEFAULT_COLUMN_ORDER));
                }}
                className="h-9 px-3.5 text-xs font-semibold cursor-pointer bg-white dark:bg-slate-900"
              >
                {tr("Reset to Default", "ഡിഫോൾട്ടിലേക്ക് പുനഃസജ്ജമാക്കുക")}
              </Button>
              <Button
                type="button"
                onClick={() => setIsManageColumnsOpen(false)}
                className="h-9 px-5 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
              >
                {tr("Done", "ശരി")}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {/* Mobile Sticky Floating Plus Button */}
      <div className="fixed bottom-6 right-5 z-50 sm:hidden">
        <Link
          to="/admin/applications/new"
          search={{ stage: undefined, filter: undefined }}
          className="flex h-13 w-13 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl hover:bg-primary/90 active:scale-95 transition-all"
          aria-label={lang === "ml" ? "പുതിയ അപേക്ഷ" : "New Application"}
        >
          <Plus className="h-6 w-6" />
        </Link>
      </div>
    </div>
  );
}
