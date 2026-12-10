import { useEffect, useState, useMemo } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { useAdminTopSearch } from "@/lib/admin-search-store";
import { cn } from "@/lib/utils";
import {
  constituencies,
  districts,
  getWardsForLocalBody,
  organisationalDistricts,
  panchayats,
  REGION_ORGANISATIONAL_DISTRICTS,
  regions,
} from "@/data/geo";
import { schemes } from "@/data/schemes";
import {
  desktopApplicantCreatorDesignations,
  desktopApplicantCreatorNames,
  getDesktopCreatorAvatar,
} from "@/data/desktop-applicant-creators";
import {
  HeartHandshake,
  Clock3,
  FileText,
  Users,
  Filter,
  SlidersHorizontal,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Minus,
  Download,
  Upload,
  UserRoundCheck,
  MessageCircle,
  Mail,
  Columns3,
  GripVertical,
  MoreVertical,
  Eye,
  Pencil,
  RefreshCw,
  UserCheck,
  Trash2,
  Power,
  Plus,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Check,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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

export type BeneficiaryColumnKey =
  | "applicantName"
  | "district"
  | "mandalam"
  | "area"
  | "localBodyWard"
  | "applications"
  | "approved"
  | "rejected"
  | "inReview"
  | "pending"
  | "createdBy"
  | "actions";

const BENEFICIARY_COLUMNS: { key: BeneficiaryColumnKey; en: string; ml: string }[] = [
  { key: "applicantName", en: "Name", ml: "പേര്" },
  { key: "district", en: "District", ml: "ജില്ല" },
  { key: "mandalam", en: "Mandalam", ml: "മണ്ഡലം" },
  { key: "area", en: "Area", ml: "ഏരിയ" },
  { key: "localBodyWard", en: "Local Body & Ward", ml: "തദ്ദേശ സ്ഥാപനവും വാർഡും" },
  { key: "applications", en: "Applications", ml: "അപേക്ഷകൾ" },
  { key: "approved", en: "Beneficiaries", ml: "ഗുണഭോക്താക്കൾ" },
  { key: "rejected", en: "Rejected", ml: "നിരസിച്ചവ" },
  { key: "inReview", en: "In Review", ml: "പരിശോധനയിൽ" },
  { key: "pending", en: "Pending", ml: "തീർപ്പുകൽപ്പിക്കാത്തവ" },
  { key: "createdBy", en: "Created By", ml: "സൃഷ്ടിച്ചത്" },
  { key: "actions", en: "Actions", ml: "നടപടികൾ" },
];

const DEFAULT_COLUMN_ORDER: BeneficiaryColumnKey[] = BENEFICIARY_COLUMNS.map((c) => c.key);
const DEFAULT_HIDDEN_COLUMNS = new Set<BeneficiaryColumnKey>(["area", "localBodyWard"]);
const DEFAULT_VISIBLE_COLUMNS: BeneficiaryColumnKey[] = DEFAULT_COLUMN_ORDER.filter(
  (k) => !DEFAULT_HIDDEN_COLUMNS.has(k)
);
const STORAGE_BEN_VISIBLE_COLUMNS_KEY = "vk_admin_beneficiaries_visible_columns_v2";
const STORAGE_BEN_COLUMN_ORDER_KEY = "vk_admin_beneficiaries_column_order_v2";

export const Route = createFileRoute("/admin/Applicants")({
  head: () => ({ meta: [{ title: "Applicants · Admin" }] }),
  component: BeneficiariesPage,
});

export interface BeneficiaryApplicant {
  id: string;
  applicantName: string;
  district: string;
  mandalam?: string;
  orgDistrict?: string;
  area?: string;
  localBodyEn?: string;
  localBodyMl?: string;
  wardEn?: string;
  wardMl?: string;
  wardNumber?: number | null;
  areaWard?: string;
  createdAt?: string;
  updatedAt?: string;
  applicationsCount: number;
  approvedCount: number;
  rejectedCount: number;
  inReviewCount: number;
  pendingCount: number;
  createdBy: string;
  status: "Active" | "Verified" | "Pending" | "In Review";
  mobile?: string;
}

type BeneficiarySortByKey =
  | "applicantName"
  | "district"
  | "mandalam"
  | "localBody"
  | "wardNumber"
  | "applicationsCount"
  | "approvedCount"
  | "rejectedCount"
  | "inReviewCount"
  | "pendingCount"
  | "createdBy"
  | "createdDate"
  | "lastUpdated";

type BeneficiarySortOrder = "asc" | "desc";

const BENEFICIARY_SORT_OPTIONS: {
  key: BeneficiarySortByKey;
  en: string;
  ml: string;
  defaultOrder: BeneficiarySortOrder;
  ascEn: string;
  ascMl: string;
  descEn: string;
  descMl: string;
}[] = [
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
    key: "applicationsCount",
    en: "Total Applications",
    ml: "ആകെ അപേക്ഷകൾ",
    defaultOrder: "desc",
    descEn: "High to Low",
    descMl: "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്",
    ascEn: "Low to High",
    ascMl: "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്",
  },
  {
    key: "approvedCount",
    en: "Approved Applications",
    ml: "അംഗീകരിച്ച അപേക്ഷകൾ",
    defaultOrder: "desc",
    descEn: "High to Low",
    descMl: "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്",
    ascEn: "Low to High",
    ascMl: "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്",
  },
  {
    key: "rejectedCount",
    en: "Rejected Applications",
    ml: "നിരസിച്ച അപേക്ഷകൾ",
    defaultOrder: "desc",
    descEn: "High to Low",
    descMl: "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്",
    ascEn: "Low to High",
    ascMl: "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്",
  },
  {
    key: "inReviewCount",
    en: "In Review Applications",
    ml: "പരിശോധനയിലുള്ള അപേക്ഷകൾ",
    defaultOrder: "desc",
    descEn: "High to Low",
    descMl: "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്",
    ascEn: "Low to High",
    ascMl: "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്",
  },
  {
    key: "pendingCount",
    en: "Pending Applications",
    ml: "തീർപ്പുകൽപ്പിക്കാത്ത അപേക്ഷകൾ",
    defaultOrder: "desc",
    descEn: "High to Low",
    descMl: "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്",
    ascEn: "Low to High",
    ascMl: "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്",
  },
  {
    key: "createdBy",
    en: "Created By",
    ml: "സൃഷ്ടിച്ചത്",
    defaultOrder: "asc",
    ascEn: "A to Z",
    ascMl: "A മുതൽ Z വരെ",
    descEn: "Z to A",
    descMl: "Z മുതൽ A വരെ",
  },
  {
    key: "createdDate",
    en: "Created Date",
    ml: "സൃഷ്ടിച്ച തീയതി",
    defaultOrder: "desc",
    descEn: "Newest First",
    descMl: "പുതിയത് ആദ്യം",
    ascEn: "Oldest First",
    ascMl: "പഴയത് ആദ്യം",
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

const DEFAULT_BEN_SORT_BY: BeneficiarySortByKey = "createdDate";
const DEFAULT_BEN_SORT_ORDER: BeneficiarySortOrder = "desc";

const baseApplicantNames = [
  { name: "Soman P", district: "Thiruvananthapuram", mandalam: "Nemom" },
  { name: "Lakshmi Amma", district: "Thiruvananthapuram", mandalam: "Vattiyoorkavu" },
  { name: "Abdul Rahman", district: "Kollam", mandalam: "Kollam" },
  { name: "Sunitha Kumari", district: "Kottayam", mandalam: "Kottayam" },
  { name: "K. Krishnan", district: "Palakkad", mandalam: "Palakkad" },
  { name: "Ananya Ramesh", district: "Ernakulam", mandalam: "Ernakulam" },
  { name: "Joseph K", district: "Kollam", mandalam: "Chathannoor" },
  { name: "Radhamani V", district: "Thiruvananthapuram", mandalam: "Kazhakoottam" },
  { name: "Deepa Nair", district: "Idukki", mandalam: "Central" },
  { name: "Biju Menon", district: "Thrissur", mandalam: "Thrissur North" },
  { name: "Sreelatha Joseph", district: "Thrissur", mandalam: "Palakkad Rural" },
  { name: "Jayan Kumar", district: "Thiruvananthapuram", mandalam: "Urban" },
];

export const mockBeneficiaries: BeneficiaryApplicant[] = constituencies.map((c, i) => {
  const district = districts.find((d) => d.id === c.districtId);
  const ods = organisationalDistricts.filter((o) => o.id.startsWith(`od-${c.districtId}`));
  const orgDistrict = ods.length ? ods[i % ods.length].en : district?.en ?? "";
  const statuses: BeneficiaryApplicant["status"][] = ["Active", "Verified", "In Review", "Pending"];
  const reviewers = desktopApplicantCreatorNames;
  const FIRST_NAMES = ["Soman", "Lakshmi", "Radhamani", "Deepa", "Suresh", "Nithya", "Anil", "Bindu", "Vineeth", "Sreelatha", "Jayesh", "Remya", "Arun", "Kavya", "Manoj", "Asha", "Pradeep", "Divya", "Jithin", "Meera", "Rajesh", "Sunitha", "Vipin", "Anjali", "Shibu", "Rekha", "Nikhil", "Sini", "Hari", "Latha"];
  const LAST_NAMES = ["Nair", "Pillai", "Menon", "Kumar", "Joseph", "Varma", "Kurup", "Thomas", "Panicker", "Rajan", "Nambiar", "Unnithan", "Warrier", "Kaimal", "Sreedharan", "Krishnan", "Chandran", "Das", "Mathew", "Jacob", "George", "Hassan", "Rahman", "Kumaran", "Vijayan"];
  const nameCycle = Math.floor(i / FIRST_NAMES.length);
  const initial = String.fromCharCode(65 + ((i + nameCycle) % 26));
  const baseName = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${initial}. ${LAST_NAMES[(i + nameCycle) % LAST_NAMES.length]}`;
  const applicationsCount = 25 + (i % 12);
  const approvedCount = 4 + (i % 3);
  const rejectedCount = 4 + (Math.floor(i / 3) % 3);
  const inReviewCount = 4 + (Math.floor(i / 9) % 3);
  const pendingCount = applicationsCount - approvedCount - rejectedCount - inReviewCount;
  const createdTime = Date.UTC(2026, 11, 10, 9, 0, 0) - i * 37 * 60 * 1000;
  const createdAt = new Date(createdTime).toISOString();
  const updatedAt = new Date(createdTime + ((i * 5) % 48) * 3600000).toISOString();

  return {
    id: `BEN-${8921 + i}`,
    applicantName: baseName,
    district: district?.en ?? "",
    orgDistrict,
    mandalam: c.en,
    area: `${c.en} Area`,
    createdAt,
    updatedAt,
    applicationsCount,
    approvedCount,
    rejectedCount,
    inReviewCount,
    pendingCount,
    createdBy: reviewers[i % reviewers.length],
    status: statuses[i % statuses.length],
    mobile: `+91 9447${String(12345 + i * 111).slice(0, 5)}`,
  };
});
const availableReviewers = [
  "Vishnu P.",
  "Anitha K.",
  "Rahul M.",
  "Nithya S.",
  "Meera R.",
  "Arjun K.",
];

const beneficiaryCreatorDesignations = desktopApplicantCreatorDesignations;

const APPLICANT_NAME_AVATAR_PALETTES = [
  "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800",
  "bg-orange-100 text-orange-900 border-orange-200 dark:bg-orange-950/80 dark:text-orange-300 dark:border-orange-800",
  "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800",
  "bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/80 dark:text-sky-300 dark:border-sky-800",
  "bg-indigo-100 text-indigo-900 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800",
  "bg-purple-100 text-purple-900 border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800",
  "bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800",
  "bg-teal-100 text-teal-900 border-teal-200 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800",
  "bg-cyan-100 text-cyan-900 border-cyan-200 dark:bg-cyan-950/80 dark:text-cyan-300 dark:border-cyan-800",
  "bg-fuchsia-100 text-fuchsia-900 border-fuchsia-200 dark:bg-fuchsia-950/80 dark:text-fuchsia-300 dark:border-fuchsia-800",
];

export function getApplicantAvatarPalette(seed: string): string {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = seed.charCodeAt(index) + ((hash << 5) - hash);
  }
  return APPLICANT_NAME_AVATAR_PALETTES[Math.abs(hash) % APPLICANT_NAME_AVATAR_PALETTES.length];
}

const availableStatuses: BeneficiaryApplicant["status"][] = [
  "Active",
  "Verified",
  "In Review",
  "Pending",
];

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
                ? "border-amber-400 bg-[#FFF8F0] text-amber-950 font-bold"
                : "border-border text-slate-800 hover:border-amber-300 hover:bg-slate-50/50",
            )}
          >
            <span className="truncate pr-2">{getLabelText()}</span>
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
          className="w-64 p-2 text-xs bg-white shadow-xl border border-amber-200 rounded-xl space-y-2 z-50"
        >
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
              {selectedValues.length > 0
                ? `${selectedValues.length} ${tr("selected", "തിരഞ്ഞെടുത്തു")}`
                : tr("All", "എല്ലാം")}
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
              {selectedValues.length === 0 && (
                <Check className="h-3.5 w-3.5 text-amber-600 stroke-[2.5]" />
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
                      ? "bg-[#FFF8F0] text-amber-950 font-bold"
                      : "hover:bg-slate-100 text-slate-700 font-medium",
                  )}
                >
                  <div
                    className={cn(
                      "h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors",
                      isChecked
                        ? "border-amber-500 bg-amber-500 text-white"
                        : "border-slate-300 bg-white",
                    )}
                  >
                    {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                  </div>
                  <span className="truncate">{opt}</span>
                </div>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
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

type ApplicantsDatePreset =
  | "allTime"
  | "today"
  | "thisWeek"
  | "thisMonth"
  | "thisYear"
  | "yesterday"
  | "lastWeek"
  | "lastMonth"
  | "lastYear";

type ApplicantsDateFilterMode = "single" | "range";

const APPLICANTS_DATE_REFERENCE = new Date(2026, 9, 8);

const APPLICANTS_DATE_PRESETS_ROW1: { key: ApplicantsDatePreset; en: string; ml: string }[] = [
  { key: "allTime", en: "All time", ml: "എല്ലാ സമയവും" },
  { key: "today", en: "Today", ml: "ഇന്ന്" },
  { key: "yesterday", en: "Yesterday", ml: "ഇന്നലെ" },
  { key: "thisWeek", en: "This week", ml: "ഈ ആഴ്ച" },
  { key: "lastWeek", en: "Last week", ml: "കഴിഞ്ഞ ആഴ്ച" },
];

const APPLICANTS_DATE_PRESETS_ROW2: { key: ApplicantsDatePreset; en: string; ml: string }[] = [
  { key: "thisMonth", en: "This month", ml: "ഈ മാസം" },
  { key: "lastMonth", en: "Last month", ml: "കഴിഞ്ഞ മാസം" },
  { key: "thisYear", en: "This year", ml: "ഈ വർഷം" },
  { key: "lastYear", en: "Last year", ml: "കഴിഞ്ഞ വർഷം" },
];

function isSameApplicantsDate(a: Date | null | undefined, b: Date | null | undefined) {
  return Boolean(
    a &&
      b &&
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate(),
  );
}

function ApplicantsDateFilterControl({ lang }: { lang: "en" | "ml" }) {
  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);
  const locale = lang === "ml" ? "ml-IN" : "en-GB";
  const [isOpen, setIsOpen] = useState(false);
  const [appliedDate, setAppliedDate] = useState(() => new Date(APPLICANTS_DATE_REFERENCE));
  const [appliedPreset, setAppliedPreset] = useState<ApplicantsDatePreset | null>("thisMonth");
  const [draftDate, setDraftDate] = useState(() => new Date(APPLICANTS_DATE_REFERENCE));
  const [draftPreset, setDraftPreset] = useState<ApplicantsDatePreset | null>("thisMonth");
  const [draftMode, setDraftMode] = useState<ApplicantsDateFilterMode>("single");
  const [draftRangeStart, setDraftRangeStart] = useState<Date | null>(null);
  const [draftRangeEnd, setDraftRangeEnd] = useState<Date | null>(null);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(APPLICANTS_DATE_REFERENCE.getFullYear(), APPLICANTS_DATE_REFERENCE.getMonth(), 1),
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

  const presetDate = (preset: ApplicantsDatePreset) => {
    const reference = new Date(APPLICANTS_DATE_REFERENCE);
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

  const handlePresetSelect = (preset: ApplicantsDatePreset) => {
    const nextDate = presetDate(preset);
    setDraftPreset(preset);
    setDraftDate(nextDate);
    setDraftMode("single");
    setDraftRangeStart(nextDate);
    setDraftRangeEnd(null);
    setViewMonth(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
  };

  const handleModeChange = (mode: ApplicantsDateFilterMode) => {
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
    <div className="flex h-8 items-center rounded-md border border-border bg-background md:bg-white dark:md:bg-slate-800 p-0.5 shadow-2xs shrink-0">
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
                {APPLICANTS_DATE_PRESETS_ROW1.map((preset) => {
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
                {APPLICANTS_DATE_PRESETS_ROW2.map((preset) => {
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
                        ? isSameApplicantsDate(day, draftDate)
                        : isSameApplicantsDate(day, rangeStart) || isSameApplicantsDate(day, rangeEnd);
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
function BeneficiariesPage() {
  const { lang } = useLang();
  const navigate = useNavigate();
  const [beneficiariesList, setBeneficiariesList] = useState<BeneficiaryApplicant[]>(mockBeneficiaries);
  const [editingApplicant, setEditingApplicant] = useState<BeneficiaryApplicant | null>(null);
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
  const [viewingApplicant, setViewingApplicant] = useState<BeneficiaryApplicant | null>(null);
  const [timeRange, setTimeRange] = useState("30days");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"table" | "cards">(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      return "table";
    }
    return "cards";
  });
  const [visibleColumns, setVisibleColumns] = useState<Set<BeneficiaryColumnKey>>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem(STORAGE_BEN_VISIBLE_COLUMNS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as unknown;
          if (Array.isArray(parsed)) {
            const validKeys = new Set(DEFAULT_COLUMN_ORDER);
            const filteredKeys = parsed.filter(
              (k): k is BeneficiaryColumnKey => typeof k === "string" && validKeys.has(k as BeneficiaryColumnKey)
            );
            if (filteredKeys.length > 0) {
              return new Set(filteredKeys);
            }
          }
        }
      } catch {
        // Ignore storage errors
      }
    }
    return new Set(DEFAULT_VISIBLE_COLUMNS);
  });
  const [columnOrder, setColumnOrder] = useState<BeneficiaryColumnKey[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem(STORAGE_BEN_COLUMN_ORDER_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as unknown;
          if (Array.isArray(parsed)) {
            const validKeys = new Set(DEFAULT_COLUMN_ORDER);
            const deduped: BeneficiaryColumnKey[] = [];
            for (const item of parsed) {
              if (
                typeof item === "string" &&
                validKeys.has(item as BeneficiaryColumnKey) &&
                !deduped.includes(item as BeneficiaryColumnKey)
              ) {
                deduped.push(item as BeneficiaryColumnKey);
              }
            }
            for (const defKey of DEFAULT_COLUMN_ORDER) {
              if (!deduped.includes(defKey)) deduped.push(defKey);
            }
            return deduped;
          }
        }
      } catch {
        // Ignore storage errors
      }
    }
    return [...DEFAULT_COLUMN_ORDER];
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          STORAGE_BEN_VISIBLE_COLUMNS_KEY,
          JSON.stringify(Array.from(visibleColumns))
        );
      } catch {
        // Ignore storage errors
      }
    }
  }, [visibleColumns]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_BEN_COLUMN_ORDER_KEY, JSON.stringify(columnOrder));
      } catch {
        // Ignore storage errors
      }
    }
  }, [columnOrder]);
  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(null);
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);

  const toggleColumn = (key: BeneficiaryColumnKey) => {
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
    setColumnOrder(nextOrder);
    setDraggedColumnIndex(null);
  };

  const handleDeleteRecord = (id: string) => {
    setBeneficiariesList((prev) => prev.filter((item) => item.id !== id));
    toast.success(lang === "ml" ? "അപേക്ഷകന്റെ വിവരങ്ങൾ നീക്കം ചെയ്തു." : "Applicant profile deleted successfully.");
  };

  const handleBulkExport = () => {
    toast.success(
      lang === "ml"
        ? `${selectedIds.size} അപേക്ഷകരുടെ വിവരങ്ങൾ എക്സ്പോർട്ട് ചെയ്തു.`
        : `Exported ${selectedIds.size} selected applicant profile(s).`
    );
  };

  const handleBulkDelete = () => {
    const count = selectedIds.size;
    setBeneficiariesList((prev) => prev.filter((item) => !selectedIds.has(item.id)));
    setSelectedIds(new Set());
    toast.success(
      lang === "ml"
        ? `${count} അപേക്ഷകരുടെ വിവരങ്ങൾ നീക്കം ചെയ്തു.`
        : `Deleted ${count} selected applicant profile(s).`
    );
  };

  const handleBulkEnable = () => {
    const count = selectedIds.size;
    setBeneficiariesList((prev) =>
      prev.map((item) => (selectedIds.has(item.id) ? { ...item, status: "Active" } : item))
    );
    toast.success(
      lang === "ml"
        ? `${count} അപേക്ഷകരുടെ സ്റ്റാറ്റസ് 'Active' എന്ന് മാറ്റി.`
        : `Enabled ${count} selected applicant profile(s).`
    );
  };

  const handleBulkDisable = () => {
    const count = selectedIds.size;
    setBeneficiariesList((prev) =>
      prev.map((item) => (selectedIds.has(item.id) ? { ...item, status: "Pending" } : item))
    );
    toast.success(
      lang === "ml"
        ? `${count} അപേക്ഷകരുടെ സ്റ്റാറ്റസ് 'Pending' എന്ന് മാറ്റി.`
        : `Disabled ${count} selected applicant profile(s).`
    );
  };

  const handleBulkAssign = () => {
    toast.info(
      lang === "ml"
        ? `${selectedIds.size} അപേക്ഷകരെ യൂസർക്ക് അസൈൻ ചെയ്യുന്നു.`
        : `Assigning ${selectedIds.size} applicant profile(s) to user.`
    );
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
        ? `${selectedIds.size} തിരഞ്ഞെടുത്ത അപേക്ഷകളുടെ യൂസർമാർക്ക് സന്ദേശം അയയ്ക്കുന്നു.`
        : `Messaging assigned users for ${selectedIds.size} selected applicant(s).`
    );
  };

  const handleUpdateStatus = (id: string, newStatus: BeneficiaryApplicant["status"]) => {
    setBeneficiariesList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    toast.success(
      lang === "ml"
        ? `സ്റ്റാറ്റസ് '${newStatus}' എന്ന് മാറ്റി.`
        : `Status updated to '${newStatus}'.`
    );
  };

  const handleAssignUser = (id: string, newUser: string) => {
    setBeneficiariesList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, createdBy: newUser } : item))
    );
    toast.success(
      lang === "ml"
        ? `'${newUser}' ബാധ്യസ്ഥനാക്കി അസൈൻ ചെയ്തു.`
        : `Assigned applicant profile to ${newUser}.`
    );
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      setViewMode(window.innerWidth >= 768 ? "table" : "cards");
    }
  }, []);

  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);

  type ApplicantFilterTab = "status" | "view_by" | "location" | "sort" | "scheme";
  type ApplicantStatusFilter = "all" | "total" | "pending" | "review" | "beneficiary" | "rejected";
  type ApplicantViewScope = "my_view" | "team";
  type ApplicantLocationLevel =
    | "state"
    | "region"
    | "org_district"
    | "mandalam"
    | "area"
    | "local_body"
    | "ward"
    | "booth";
  type ApplicantGroupBy = "none" | "region" | "org_district" | "mandalam" | "area";

  // Child organisation levels available once a View By level is chosen.
  const applicantGroupOptionsForLevel = (level: ApplicantLocationLevel): ApplicantGroupBy[] => {
    switch (level) {
      case "state":
        return ["region", "org_district", "mandalam"];
      case "region":
        return ["org_district", "mandalam"];
      case "org_district":
        return ["mandalam"];
      case "mandalam":
        return ["area"];
      default:
        return [];
    }
  };

  const GROUP_REGION_BY_DISTRICT: Record<string, string> = {
    Thiruvananthapuram: "Southern Region",
    Kollam: "Southern Region",
    Pathanamthitta: "Southern Region",
    Alappuzha: "Southern Region",
    Kottayam: "Central Region",
    Idukki: "Central Region",
    Ernakulam: "Central Region",
    Thrissur: "Central Region",
    Palakkad: "Central Region",
    Malappuram: "Northern Region",
    Kozhikode: "Northern Region",
    Wayanad: "Northern Region",
    Kannur: "Northern Region",
    Kasaragod: "Northern Region",
  };

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<ApplicantFilterTab>("status");

  // Applied Filter & Sort states
  const [statusFilter, setStatusFilter] = useState<ApplicantStatusFilter>("all");
  const [viewScope, setViewScope] = useState<ApplicantViewScope>("my_view");
  const [viewDesignation, setViewDesignation] = useState<string>("all");
  const [viewTeamMembers, setViewTeamMembers] = useState<string[]>([]);
  const [locationLevel, setLocationLevel] = useState<ApplicantLocationLevel>("state");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [orgDistrictFilter, setOrgDistrictFilter] = useState<string>("all");
  const [mandalamFilter, setMandalamFilter] = useState<string>("all");
  const [areaFilter, setAreaFilter] = useState<string>("all");
  const [localBodyFilter, setLocalBodyFilter] = useState<string>("all");
  const [wardFilter, setWardFilter] = useState<string>("all");
  const [boothFilter, setBoothFilter] = useState<string>("all");
  const [groupBy, setGroupBy] = useState<ApplicantGroupBy>("none");
  const [schemeCategory, setSchemeCategory] = useState<string>("all");
  const [schemeDepartment, setSchemeDepartment] = useState<string>("all");
  const [schemeIdFilters, setSchemeIdFilters] = useState<string[]>([]);
  const [manualSortOrderSet, setManualSortOrderSet] = useState(false);

  // Draft Filter & Sort states (committed only on Apply Filter)
  const [draftStatusFilter, setDraftStatusFilter] = useState<ApplicantStatusFilter>("all");
  const [draftViewScope, setDraftViewScope] = useState<ApplicantViewScope>("my_view");
  const [draftViewDesignation, setDraftViewDesignation] = useState<string>("all");
  const [draftViewTeamMembers, setDraftViewTeamMembers] = useState<string[]>([]);
  const [draftLocationLevel, setDraftLocationLevel] = useState<ApplicantLocationLevel>("state");
  const [draftRegionFilter, setDraftRegionFilter] = useState<string>("all");
  const [draftOrgDistrictFilter, setDraftOrgDistrictFilter] = useState<string>("all");
  const [draftMandalamFilter, setDraftMandalamFilter] = useState<string>("all");
  const [draftAreaFilter, setDraftAreaFilter] = useState<string>("all");
  const [draftLocalBodyFilter, setDraftLocalBodyFilter] = useState<string>("all");
  const [draftWardFilter, setDraftWardFilter] = useState<string>("all");
  const [draftBoothFilter, setDraftBoothFilter] = useState<string>("all");
  const [draftGroupBy, setDraftGroupBy] = useState<ApplicantGroupBy>("none");
  const [draftSchemeCategory, setDraftSchemeCategory] = useState<string>("all");
  const [draftSchemeDepartment, setDraftSchemeDepartment] = useState<string>("all");
  const [draftSchemeIdFilters, setDraftSchemeIdFilters] = useState<string[]>([]);
  const [draftManualSortOrderSet, setDraftManualSortOrderSet] = useState(false);
  const [teamMemberSearchOpen, setTeamMemberSearchOpen] = useState(false);
  const [teamMemberSearchQuery, setTeamMemberSearchQuery] = useState("");
  const [schemeSearchOpen, setSchemeSearchOpen] = useState(false);
  const [schemeSearchQuery, setSchemeSearchQuery] = useState("");

  const availableCreatedBysList = useMemo(() => {
    const list = availableReviewers.concat(beneficiariesList.map((b) => b.createdBy));
    return Array.from(new Set(list)).sort();
  }, [beneficiariesList]);

  const availableDesignationsList = useMemo(() => {
    return Array.from(new Set(Object.values(beneficiaryCreatorDesignations))).sort();
  }, []);

  const availableDepartmentsList = useMemo(() => {
    return Array.from(new Set(schemes.map((s) => s.ministry.en))).sort();
  }, []);

  const filteredSchemeOptions = useMemo(() => {
    return schemes.filter((s) => {
      if (draftSchemeCategory !== "all" && s.category !== draftSchemeCategory) return false;
      if (draftSchemeDepartment !== "all" && s.ministry.en !== draftSchemeDepartment) return false;
      return true;
    });
  }, [draftSchemeCategory, draftSchemeDepartment]);

  const regionDistrictMap: Record<string, string[]> = {
    "reg-south": ["thiruvananthapuram", "kollam", "pathanamthitta", "alappuzha"],
    "reg-central": ["kottayam", "idukki", "ernakulam", "thrissur", "palakkad"],
    "reg-north": ["malappuram", "kozhikode", "wayanad", "kannur", "kasaragod"],
  };

  const orgDistrictMatchesDistrict = (orgDistId: string, districtName: string): boolean => {
    const od = organisationalDistricts.find((o) => o.id === orgDistId);
    if (!od) return true;
    const odEn = od.en.toLowerCase();
    const dLower = districtName.toLowerCase();
    if (odEn.includes(dLower) || dLower.includes(odEn)) return true;
    if (orgDistId.startsWith("od-tvm") && dLower === "thiruvananthapuram") return true;
    if (orgDistId.startsWith("od-klm") && dLower === "kollam") return true;
    if (orgDistId.startsWith("od-pta") && dLower === "pathanamthitta") return true;
    if (orgDistId.startsWith("od-alp") && dLower === "alappuzha") return true;
    if (orgDistId.startsWith("od-ktm") && dLower === "kottayam") return true;
    if (orgDistId.startsWith("od-idk") && dLower === "idukki") return true;
    if (orgDistId.startsWith("od-ekm") && dLower === "ernakulam") return true;
    if (orgDistId.startsWith("od-tsr") && dLower === "thrissur") return true;
    if (orgDistId.startsWith("od-pkd") && dLower === "palakkad") return true;
    if (orgDistId.startsWith("od-mlp") && dLower === "malappuram") return true;
    if (orgDistId.startsWith("od-kkd") && dLower === "kozhikode") return true;
    if (orgDistId.startsWith("od-wyd") && dLower === "wayanad") return true;
    if (orgDistId.startsWith("od-knr") && dLower === "kannur") return true;
    if (orgDistId.startsWith("od-ksd") && dLower === "kasaragod") return true;
    return false;
  };

  const draftLocationScopedRecords = useMemo(() => {
    return beneficiariesList.filter((b) => {
      if (draftOrgDistrictFilter !== "all" && !orgDistrictMatchesDistrict(draftOrgDistrictFilter, b.district)) return false;
      return true;
    });
  }, [beneficiariesList, draftOrgDistrictFilter]);

  const availableMandalamsList = useMemo(() => {
    const list = draftLocationScopedRecords.map((b) => b.mandalam).filter(Boolean) as string[];
    return Array.from(new Set(list)).sort();
  }, [draftLocationScopedRecords]);

  const availableAreasList = useMemo(() => {
    const list = draftLocationScopedRecords
      .filter((b) => draftMandalamFilter === "all" || (b.mandalam && b.mandalam.toLowerCase() === draftMandalamFilter.toLowerCase()))
      .map((b) => b.area)
      .filter(Boolean) as string[];
    return Array.from(new Set(list)).sort();
  }, [draftLocationScopedRecords, draftMandalamFilter]);

  const availableLocalBodiesList = useMemo(() => {
    const list = draftLocationScopedRecords
      .filter(
        (b) =>
          (draftMandalamFilter === "all" || (b.mandalam && b.mandalam.toLowerCase() === draftMandalamFilter.toLowerCase())) &&
          (draftAreaFilter === "all" || (b.area && b.area.toLowerCase() === draftAreaFilter.toLowerCase()))
      )
      .map((b) => b.localBodyEn)
      .filter(Boolean) as string[];
    return Array.from(new Set(list)).sort();
  }, [draftLocationScopedRecords, draftMandalamFilter, draftAreaFilter]);

  const availableWardsList = useMemo(() => {
    const list = draftLocationScopedRecords
      .filter(
        (b) =>
          (draftMandalamFilter === "all" || (b.mandalam && b.mandalam.toLowerCase() === draftMandalamFilter.toLowerCase())) &&
          (draftAreaFilter === "all" || (b.area && b.area.toLowerCase() === draftAreaFilter.toLowerCase())) &&
          (draftLocalBodyFilter === "all" || (b.localBodyEn && b.localBodyEn.toLowerCase() === draftLocalBodyFilter.toLowerCase()))
      )
      .map((b) => b.wardEn)
      .filter(Boolean) as string[];
    return Array.from(new Set(list)).sort();
  }, [draftLocationScopedRecords, draftMandalamFilter, draftAreaFilter, draftLocalBodyFilter]);

  const availableBoothsList = useMemo(
    () => ["Booth 101", "Booth 102", "Booth 103", "Booth 104", "Booth 105"],
    []
  );

  const getApplicantScheme = (b: BeneficiaryApplicant, index: number) => {
    const numId = parseInt(b.id.replace(/\D/g, ""), 10);
    const idx = Number.isNaN(numId) ? index : numId;
    return schemes[idx % schemes.length];
  };

  const topSearchQuery = useAdminTopSearch();

  const filteredBeneficiaries = useMemo(() => {
    const seenIds = new Set<string>();
    return beneficiariesList.filter((b, idx) => {
      if (seenIds.has(b.id)) return false;

      const q = topSearchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        b.applicantName.toLowerCase().includes(q) ||
        (b.mobile && b.mobile.toLowerCase().includes(q)) ||
        b.id.toLowerCase().includes(q) ||
        b.district.toLowerCase().includes(q) ||
        (b.mandalam && b.mandalam.toLowerCase().includes(q)) ||
        (b.area && b.area.toLowerCase().includes(q)) ||
        (b.localBodyEn && b.localBodyEn.toLowerCase().includes(q)) ||
        (b.wardEn && b.wardEn.toLowerCase().includes(q)) ||
        b.createdBy.toLowerCase().includes(q);

      const statusMatch =
        statusFilter === "all"
          ? true
          : statusFilter === "total"
            ? Number(b.applicationsCount) > 0
            : statusFilter === "pending"
              ? Number(b.pendingCount) > 0 || b.status === "Pending"
              : statusFilter === "review"
                ? Number(b.inReviewCount) > 0 || b.status === "In Review"
                : statusFilter === "beneficiary"
                  ? Number(b.approvedCount) > 0 || b.status === "Active" || b.status === "Verified"
                  : statusFilter === "rejected"
                    ? Number(b.rejectedCount) > 0
                    : true;

      const viewMatch =
        viewScope === "my_view"
          ? true
          : (viewDesignation === "all" || beneficiaryCreatorDesignations[b.createdBy] === viewDesignation) &&
            (viewTeamMembers.length === 0 || viewTeamMembers.includes(b.createdBy));

      const regionMatch =
        regionFilter === "all" ||
        (regionDistrictMap[regionFilter] || []).includes(b.district.toLowerCase());

      const orgDistrictMatch =
        orgDistrictFilter === "all" || orgDistrictMatchesDistrict(orgDistrictFilter, b.district);

      const mandalamMatch =
        mandalamFilter === "all" ||
        (b.mandalam ? b.mandalam.toLowerCase() === mandalamFilter.toLowerCase() : false);

      const areaMatch =
        areaFilter === "all" ||
        (b.area ? b.area.toLowerCase() === areaFilter.toLowerCase() : false);

      const localBodyMatch =
        localBodyFilter === "all" ||
        (b.localBodyEn ? b.localBodyEn.toLowerCase() === localBodyFilter.toLowerCase() : false);

      const wardMatch =
        wardFilter === "all" ||
        (b.wardEn ? b.wardEn.toLowerCase() === wardFilter.toLowerCase() : false);

      const applicantScheme = getApplicantScheme(b, idx);
      const schemeCatMatch =
        schemeCategory === "all" || applicantScheme.category === schemeCategory;
      const schemeDeptMatch =
        schemeDepartment === "all" || applicantScheme.ministry.en === schemeDepartment;
      const schemeIdMatch =
        schemeIdFilters.length === 0 || schemeIdFilters.includes(applicantScheme.id);

      const keep =
        searchMatch &&
        statusMatch &&
        viewMatch &&
        regionMatch &&
        orgDistrictMatch &&
        mandalamMatch &&
        areaMatch &&
        localBodyMatch &&
        wardMatch &&
        schemeCatMatch &&
        schemeDeptMatch &&
        schemeIdMatch;

      if (keep) seenIds.add(b.id);
      return keep;
    });
  }, [
    beneficiariesList,
    topSearchQuery,
    statusFilter,
    viewScope,
    viewDesignation,
    viewTeamMembers,
    regionFilter,
    orgDistrictFilter,
    mandalamFilter,
    areaFilter,
    localBodyFilter,
    wardFilter,
    schemeCategory,
    schemeDepartment,
    schemeIdFilters,
  ]);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  const [sortBy, setSortBy] = useState<BeneficiarySortByKey>(DEFAULT_BEN_SORT_BY);
  const [sortOrder, setSortOrder] = useState<BeneficiarySortOrder>(DEFAULT_BEN_SORT_ORDER);
  const [isSortPopoverOpen, setIsSortPopoverOpen] = useState(false);
  const [draftSortBy, setDraftSortBy] = useState<BeneficiarySortByKey>(DEFAULT_BEN_SORT_BY);
  const [draftSortOrder, setDraftSortOrder] = useState<BeneficiarySortOrder>(DEFAULT_BEN_SORT_ORDER);
  const isNonDefaultSort = sortBy !== DEFAULT_BEN_SORT_BY || sortOrder !== DEFAULT_BEN_SORT_ORDER;
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importDuplicateMode, setImportDuplicateMode] = useState<"skip" | "update">("skip");
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportScope, setExportScope] = useState<"filtered" | "all" | "selected">("filtered");
  const [exportFormat, setExportFormat] = useState<"csv" | "xlsx" | "pdf">("csv");
  const [exportColumnsMode, setExportColumnsMode] = useState<"visible" | "all">("visible");

  const sortedBeneficiaries = useMemo(() => {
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

    const compareNumbers = (aNum?: number | string | null, bNum?: number | string | null) => {
      const aParsed = aNum === null || aNum === undefined || aNum === "" ? NaN : Number(aNum);
      const bParsed = bNum === null || bNum === undefined || bNum === "" ? NaN : Number(bNum);
      const aMiss = Number.isNaN(aParsed);
      const bMiss = Number.isNaN(bParsed);
      if (aMiss && bMiss) return 0;
      if (aMiss) return 1;
      if (bMiss) return -1;
      const cmp = aParsed - bParsed;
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

    const getGroupVal = (item: BeneficiaryApplicant) => {
      if (groupBy === "region") return GROUP_REGION_BY_DISTRICT[item.district] || item.district || "";
      if (groupBy === "org_district") return item.district || "";
      if (groupBy === "mandalam") return item.mandalam || "";
      if (groupBy === "area") return item.area || "";
      return "";
    };

    return [...filteredBeneficiaries].sort((a, b) => {
      if (groupBy !== "none") {
        const gCmp = collator.compare(getGroupVal(a), getGroupVal(b));
        if (gCmp !== 0) return gCmp;
      }
      switch (sortBy) {
        case "applicantName":
          return compareStrings(a.applicantName, b.applicantName);
        case "district":
          return compareStrings(a.district, b.district);
        case "mandalam":
          return compareStrings(a.mandalam, b.mandalam);
        case "localBody":
          return compareStrings(
            lang === "ml" ? a.localBodyMl : a.localBodyEn,
            lang === "ml" ? b.localBodyMl : b.localBodyEn
          );
        case "wardNumber":
          return compareNumbers(a.wardNumber, b.wardNumber);
        case "applicationsCount":
          return compareNumbers(a.applicationsCount, b.applicationsCount);
        case "approvedCount":
          return compareNumbers(a.approvedCount, b.approvedCount);
        case "rejectedCount":
          return compareNumbers(a.rejectedCount, b.rejectedCount);
        case "inReviewCount":
          return compareNumbers(a.inReviewCount, b.inReviewCount);
        case "pendingCount":
          return compareNumbers(a.pendingCount, b.pendingCount);
        case "createdBy":
          return compareStrings(a.createdBy, b.createdBy);
        case "createdDate":
          return compareDates(a.createdAt, b.createdAt);
        case "lastUpdated":
          return compareDates(a.updatedAt || a.createdAt, b.updatedAt || b.createdAt);
        default:
          return 0;
      }
    });
  }, [filteredBeneficiaries, groupBy, sortBy, sortOrder, lang]);

  const isNumericSortKey = (key: BeneficiarySortByKey) =>
    ["applicationsCount", "approvedCount", "rejectedCount", "inReviewCount", "pendingCount", "wardNumber"].includes(key);

  const openFilterDrawer = (tab: ApplicantFilterTab = "status") => {
    setDraftStatusFilter(statusFilter);
    setDraftViewScope(viewScope);
    setDraftViewDesignation(viewDesignation);
    setDraftViewTeamMembers(viewTeamMembers);
    setDraftLocationLevel(locationLevel);
    setDraftRegionFilter(regionFilter);
    setDraftOrgDistrictFilter(orgDistrictFilter);
    setDraftMandalamFilter(mandalamFilter);
    setDraftAreaFilter(areaFilter);
    setDraftLocalBodyFilter(localBodyFilter);
    setDraftWardFilter(wardFilter);
    setDraftBoothFilter(boothFilter);
    setDraftGroupBy(groupBy);
    setDraftSortBy(sortBy);
    setDraftSortOrder(sortOrder);
    setDraftSchemeCategory(schemeCategory);
    setDraftSchemeDepartment(schemeDepartment);
    setDraftSchemeIdFilters(schemeIdFilters);
    setDraftManualSortOrderSet(manualSortOrderSet);
    setTeamMemberSearchQuery("");
    setTeamMemberSearchOpen(false);
    setSchemeSearchQuery("");
    setSchemeSearchOpen(false);
    setActiveFilterTab(tab);
    setIsFilterSheetOpen(true);
  };

  const applyFilterDrawer = () => {
    if (draftViewScope === "team" && draftViewTeamMembers.length === 0) {
      toast.error(
        tr(
          "Please select at least one eligible team member before applying Team View.",
          "ടീം വ്യൂ പ്രയോഗിക്കുന്നതിന് മുമ്പ് കുറഞ്ഞത് ഒരു ടീം അംഗത്തെയെങ്കിലും തിരഞ്ഞെടുക്കുക."
        )
      );
      setActiveFilterTab("view_by");
      return;
    }

    const willHaveFilter =
      draftStatusFilter !== "all" ||
      draftViewScope === "team" ||
      draftLocationLevel !== "state" ||
      draftRegionFilter !== "all" ||
      draftOrgDistrictFilter !== "all" ||
      draftMandalamFilter !== "all" ||
      draftAreaFilter !== "all" ||
      draftLocalBodyFilter !== "all" ||
      draftWardFilter !== "all" ||
      draftBoothFilter !== "all" ||
      draftGroupBy !== "none" ||
      draftSchemeCategory !== "all" ||
      draftSchemeDepartment !== "all" ||
      draftSchemeIdFilters.length > 0;

    let finalSortOrder = draftSortOrder;
    if (!draftManualSortOrderSet && isNumericSortKey(draftSortBy)) {
      finalSortOrder = willHaveFilter ? "desc" : "asc";
    }

    setStatusFilter(draftStatusFilter);
    setViewScope(draftViewScope);
    setViewDesignation(draftViewDesignation);
    setViewTeamMembers(draftViewTeamMembers);
    setLocationLevel(draftLocationLevel);
    setRegionFilter(draftRegionFilter);
    setOrgDistrictFilter(draftOrgDistrictFilter);
    setMandalamFilter(draftMandalamFilter);
    setAreaFilter(draftAreaFilter);
    setLocalBodyFilter(draftLocalBodyFilter);
    setWardFilter(draftWardFilter);
    setBoothFilter(draftBoothFilter);
    setGroupBy(draftGroupBy);
    setSortBy(draftSortBy);
    setSortOrder(finalSortOrder);
    setSchemeCategory(draftSchemeCategory);
    setSchemeDepartment(draftSchemeDepartment);
    setSchemeIdFilters(draftSchemeIdFilters);
    setManualSortOrderSet(draftManualSortOrderSet);
    setCurrentPage(1);
    setIsFilterSheetOpen(false);
  };

  const resetDraftFilters = () => {
    setDraftStatusFilter("all");
    setDraftViewScope("my_view");
    setDraftViewDesignation("all");
    setDraftViewTeamMembers([]);
    setDraftLocationLevel("state");
    setDraftRegionFilter("all");
    setDraftOrgDistrictFilter("all");
    setDraftMandalamFilter("all");
    setDraftAreaFilter("all");
    setDraftLocalBodyFilter("all");
    setDraftWardFilter("all");
    setDraftBoothFilter("all");
    setDraftGroupBy("none");
    setDraftSortBy(DEFAULT_BEN_SORT_BY);
    setDraftSortOrder(DEFAULT_BEN_SORT_ORDER);
    setDraftSchemeCategory("all");
    setDraftSchemeDepartment("all");
    setDraftSchemeIdFilters([]);
    setDraftManualSortOrderSet(false);
    setTeamMemberSearchQuery("");
    setTeamMemberSearchOpen(false);
    setSchemeSearchQuery("");
    setSchemeSearchOpen(false);
  };

  const clearAllFilters = () => {
    setStatusFilter("all");
    setViewScope("my_view");
    setViewDesignation("all");
    setViewTeamMembers([]);
    setLocationLevel("state");
    setRegionFilter("all");
    setOrgDistrictFilter("all");
    setMandalamFilter("all");
    setAreaFilter("all");
    setLocalBodyFilter("all");
    setWardFilter("all");
    setBoothFilter("all");
    setGroupBy("none");
    setSortBy(DEFAULT_BEN_SORT_BY);
    setSortOrder(DEFAULT_BEN_SORT_ORDER);
    setSchemeCategory("all");
    setSchemeDepartment("all");
    setSchemeIdFilters([]);
    setManualSortOrderSet(false);
    setCurrentPage(1);
  };

  const activeFilterCount = [
    statusFilter !== "all",
    viewScope === "team",
    locationLevel !== "state",
    regionFilter !== "all",
    orgDistrictFilter !== "all",
    mandalamFilter !== "all",
    areaFilter !== "all",
    localBodyFilter !== "all",
    wardFilter !== "all",
    boothFilter !== "all",
    groupBy !== "none",
    isNonDefaultSort,
    schemeCategory !== "all",
    schemeDepartment !== "all",
    schemeIdFilters.length > 0,
  ].filter(Boolean).length;

  const appliedFilterChips = useMemo(() => {
    const chips: { id: string; tab: ApplicantFilterTab; label: string; onRemove: () => void }[] = [];

    const statusLabels: Record<ApplicantStatusFilter, string> = {
      all: tr("All Statuses", "എല്ലാ അപേക്ഷകളും"),
      total: tr("Total Applications", "ആകെ അപേക്ഷകൾ"),
      pending: tr("Pending", "തീർപ്പുകൽപ്പിക്കാത്തവ"),
      review: tr("In Review", "പരിശോധനയിൽ"),
      beneficiary: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"),
      rejected: tr("Rejected", "നിരസിച്ചവ"),
    };
    if (statusFilter !== "all") {
      chips.push({
        id: "status",
        tab: "status",
        label: `${tr("Status", "നില")}: ${statusLabels[statusFilter]}`,
        onRemove: () => setStatusFilter("all"),
      });
    }

    if (viewScope === "team") {
      chips.push({
        id: "view_scope",
        tab: "view_by",
        label: `${tr("View", "കാഴ്ച")}: ${tr("Team View", "ടീം വ്യൂ")}`,
        onRemove: () => {
          setViewScope("my_view");
          setViewDesignation("all");
          setViewTeamMembers([]);
        },
      });
      if (viewDesignation !== "all") {
        chips.push({
          id: "view_designation",
          tab: "view_by",
          label: `${tr("Designation", "പദവി")}: ${viewDesignation}`,
          onRemove: () => {
            setViewDesignation("all");
            setViewTeamMembers([]);
          },
        });
      }
      if (viewTeamMembers.length > 0) {
        chips.push({
          id: "view_members",
          tab: "view_by",
          label:
            viewTeamMembers.length === 1
              ? `${tr("Team Member", "ടീം അംഗം")}: ${viewTeamMembers[0]}`
              : `${tr("Team Members", "ടീം അംഗങ്ങൾ")}: ${viewTeamMembers.length} ${tr("Selected", "തിരഞ്ഞെടുത്തു")}`,
          onRemove: () => {
            setViewScope("my_view");
            setViewDesignation("all");
            setViewTeamMembers([]);
          },
        });
      }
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
          label: `${tr("Location", "ലൊക്കേഷൻ")}: ${parts.join(" · ")}`,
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

    if (groupBy !== "none") {
      const groupLabels: Record<ApplicantGroupBy, string> = {
        none: tr("No Grouping", "ഗ്രൂപ്പിംഗ് ഇല്ല"),
        region: tr("Region", "മേഖല"),
        org_district: tr("Organisational District", "സംഘടനാ ജില്ല"),
        mandalam: tr("Assembly Mandalam", "അസംബ്ലി മണ്ഡലം"),
        area: tr("Area", "ഏരിയ"),
      };
      chips.push({
        id: "group_by",
        tab: "sort",
        label: `${tr("Group By", "ഗ്രൂപ്പ്")}: ${groupLabels[groupBy]}`,
        onRemove: () => setGroupBy("none"),
      });
    }

    if (isNonDefaultSort) {
      const sortOpt = BENEFICIARY_SORT_OPTIONS.find((o) => o.key === sortBy);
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
          setSortBy(DEFAULT_BEN_SORT_BY);
          setSortOrder(DEFAULT_BEN_SORT_ORDER);
          setManualSortOrderSet(false);
        },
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

    if (schemeDepartment !== "all") {
      chips.push({
        id: "scheme_dept",
        tab: "scheme",
        label: `${tr("Department", "വകുപ്പ്")}: ${schemeDepartment}`,
        onRemove: () => setSchemeDepartment("all"),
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

    return chips;
  }, [
    statusFilter,
    viewScope,
    viewDesignation,
    viewTeamMembers,
    locationLevel,
    regionFilter,
    orgDistrictFilter,
    mandalamFilter,
    areaFilter,
    localBodyFilter,
    wardFilter,
    boothFilter,
    groupBy,
    isNonDefaultSort,
    sortBy,
    sortOrder,
    schemeCategory,
    schemeDepartment,
    schemeIdFilters,
    lang,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    topSearchQuery,
    statusFilter,
    viewScope,
    viewDesignation,
    viewTeamMembers,
    regionFilter,
    orgDistrictFilter,
    mandalamFilter,
    areaFilter,
    localBodyFilter,
    wardFilter,
    boothFilter,
    groupBy,
    sortBy,
    sortOrder,
    schemeCategory,
    schemeDepartment,
    schemeIdFilters,
  ]);

  const totalPages = useMemo(() => Math.ceil(sortedBeneficiaries.length / pageSize) || 1, [sortedBeneficiaries.length, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const visibleBeneficiaries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedBeneficiaries.slice(start, start + pageSize);
  }, [sortedBeneficiaries, currentPage, pageSize]);

  const [expandedApplicantGroups, setExpandedApplicantGroups] = useState<Set<string>>(
    () => new Set()
  );

  const toggleApplicantGroup = (key: string) => {
    setExpandedApplicantGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  // Grouped accordion rows for Applicant Profiles, mirroring the Applications list.
  const applicantRenderItems = useMemo(() => {
    if (groupBy === "none") {
      return visibleBeneficiaries.map((b) => ({ kind: "row" as const, b, grouped: false }));
    }
    type GroupCounts = {
      key: string;
      label: string;
      rows: BeneficiaryApplicant[];
      applications: number;
      beneficiaries: number;
      rejected: number;
      inReview: number;
      pending: number;
    };
    const buckets = new Map<string, GroupCounts>();
    for (const item of sortedBeneficiaries) {
      const raw =
        groupBy === "region"
          ? GROUP_REGION_BY_DISTRICT[item.district] || item.district
          : groupBy === "org_district"
            ? item.district
            : groupBy === "mandalam"
              ? item.mandalam
              : item.area;
      const label = (raw || "").trim() || "Unspecified";
      let bucket = buckets.get(label);
      if (!bucket) {
        bucket = { key: label, label, rows: [], applications: 0, beneficiaries: 0, rejected: 0, inReview: 0, pending: 0 };
        buckets.set(label, bucket);
      }
      bucket.rows.push(item);
      bucket.applications += item.applicationsCount ?? 0;
      bucket.beneficiaries += item.approvedCount ?? 0;
      bucket.rejected += item.rejectedCount ?? 0;
      bucket.inReview += item.inReviewCount ?? 0;
      bucket.pending += item.pendingCount ?? 0;
    }
    const groups = Array.from(buckets.values()).sort(
      (a, b) => b.applications - a.applications || a.label.localeCompare(b.label)
    );
    const items: (
      | { kind: "group"; key: string; label: string; counts: GroupCounts }
      | { kind: "row"; b: BeneficiaryApplicant; grouped?: boolean }
    )[] = [];
    for (const group of groups) {
      items.push({ kind: "group", key: group.key, label: group.label, counts: group });
      if (expandedApplicantGroups.has(group.key)) {
        for (const row of group.rows) items.push({ kind: "row", b: row, grouped: true });
      }
    }
    return items;
  }, [groupBy, sortedBeneficiaries, visibleBeneficiaries, expandedApplicantGroups]);

  function toggleSelectAll() {
    if (selectedIds.size === filteredBeneficiaries.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredBeneficiaries.map((r) => r.id)));
    }
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-3 pb-6 [font-family:'Instrument_Sans',sans-serif]">
      {/* Merged Single Section Container */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs md:space-y-2 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:shadow-none">
        
        {/* Top Header Row with Filter & Create New Applicant Buttons on the Right */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/80 p-3 sm:px-4 sm:py-2 md:border-0 md:bg-transparent md:px-0 md:py-0 md:shadow-none">
          <div className="flex flex-wrap items-center gap-3 md:min-w-0 md:flex-1 md:flex-nowrap md:overflow-x-auto md:desktop-hide-scrollbar">
            <h2 className="text-base font-bold text-foreground md:shrink-0 md:whitespace-nowrap">
            {lang === "ml" ? "അപേക്ഷകർ" : "Applicants"}
            </h2>

            {selectedIds.size > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 bg-white dark:bg-card border border-border/80 rounded-full px-3 py-1 text-xs shadow-2xs animate-in fade-in transition-all md:flex-nowrap md:shrink-0 md:whitespace-nowrap">
                <span className="font-extrabold text-foreground text-[11px]">
                  {tr(
                    `${selectedIds.size}/${filteredBeneficiaries.length} selected`,
                    `${selectedIds.size}/${filteredBeneficiaries.length} തിരഞ്ഞെടുത്തു`,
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
                  <span>{tr("Message User", "യൂസർക്ക് സന്ദേശം")}</span>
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

          {/* Action Buttons Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full sm:ml-auto shrink-0">
            {/* Date filter action (Desktop) */}
            <div className="hidden md:block shrink-0">
              <ApplicantsDateFilterControl lang={lang} />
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

            {/* Filter Right-Sided Sliding Drawer Trigger */}
            <button
              type="button"
              onClick={() => openFilterDrawer("status")}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors shrink-0 cursor-pointer md:bg-white dark:md:bg-slate-800",
                activeFilterCount > 0
                  ? "border-primary bg-primary/10 text-primary font-bold"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF6900]" />
              <span>{lang === "ml" ? "ഫിൽട്ടർ" : "Filter"}</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground leading-none">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
              <SheetContent
                side="right"
                hideCloseButton
                className="w-full sm:w-[600px] sm:max-w-[600px] flex flex-col h-full p-0 gap-0 bg-white dark:bg-slate-900 border-l border-border z-50"
              >
                {/* Fixed Header */}
                <SheetHeader className="px-5 py-4 border-b border-border bg-white dark:bg-slate-900 flex flex-row items-center justify-between space-y-0 shrink-0">
                  <SheetTitle className="text-base font-extrabold flex items-center gap-2 text-foreground">
                    <SlidersHorizontal className="h-4 w-4 text-[#FF6900] shrink-0" />
                    <span>{lang === "ml" ? "അപേക്ഷക ഫിൽട്ടറും ക്രമീകരണവും" : "Filter & Sort Applicant"}</span>
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    {tr("Filter and sort applicant records.", "അപേക്ഷകരെ ഫിൽട്ടർ ചെയ്യുകയും ക്രമീകരിക്കുകയും ചെയ്യുക.")}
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
                    aria-label="Applicant filter categories"
                    className="w-[33%] bg-slate-50 dark:bg-slate-800/40 border-r border-border flex flex-col shrink-0"
                  >
                    {(
                      [
                        { id: "status", label: tr("Status", "നില"), icon: CheckCircle2 },
                        { id: "view_by", label: tr("View By", "കാഴ്ച"), icon: Eye },
                        { id: "location", label: tr("Location", "ലൊക്കേഷൻ"), icon: MapPin },
                        { id: "sort", label: tr("Sort", "ക്രമീകരണം"), icon: ArrowUpDown },
                        { id: "scheme", label: tr("Scheme", "പദ്ധതി"), icon: FileText },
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
                    {activeFilterTab === "status" && (
                      <div className="space-y-2">
                        <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                          {tr("APPLICATION STATUS", "അപേക്ഷാ നില")}
                        </h3>
                        <div role="radiogroup" className="space-y-1">
                          {(
                            [
                              { id: "all", label: tr("All Statuses", "എല്ലാ അപേക്ഷകളും"), color: null },
                              { id: "total", label: tr("Total Applications", "ആകെ അപേക്ഷകൾ"), color: null },
                              { id: "pending", label: tr("Pending", "തീർപ്പുകൽപ്പിക്കാത്തവ"), color: "bg-[#ff5500]" },
                              { id: "review", label: tr("In Review", "പരിശോധനയിൽ"), color: "bg-blue-500" },
                              { id: "beneficiary", label: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"), color: "bg-emerald-500" },
                              { id: "rejected", label: tr("Rejected", "നിരസിച്ചവ"), color: "bg-red-500" },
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

                    {activeFilterTab === "view_by" && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                            {tr("SELECT VIEW", "കാഴ്ച തിരഞ്ഞെടുക്കുക")}
                          </h3>
                          <div role="radiogroup" className="grid grid-cols-2 gap-2">
                            {(
                              [
                                { id: "my_view", label: tr("My View", "എന്റെ കാഴ്ച") },
                                { id: "team", label: tr("Team View", "ടീം വ്യൂ") },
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
                                    if (opt.id !== "team") {
                                      setDraftViewDesignation("all");
                                      setDraftViewTeamMembers([]);
                                      setTeamMemberSearchQuery("");
                                      setTeamMemberSearchOpen(false);
                                    }
                                  }}
                                  className={cn(
                                    "flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left transition-all cursor-pointer bg-white dark:bg-slate-900",
                                    isSelected
                                      ? "border-[#FF6900] text-[#FF6900] dark:text-orange-400 font-extrabold"
                                      : "border-border text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50"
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
                          const eligibleMembers = availableCreatedBysList.filter(
                            (member) =>
                              draftViewDesignation === "all" ||
                              beneficiaryCreatorDesignations[member] === draftViewDesignation
                          );
                          const visibleMembers = teamMemberSearchQuery.trim()
                            ? eligibleMembers.filter(
                                (member) =>
                                  member.toLowerCase().includes(teamMemberSearchQuery.toLowerCase()) ||
                                  (beneficiaryCreatorDesignations[member] || "")
                                    .toLowerCase()
                                    .includes(teamMemberSearchQuery.toLowerCase())
                              )
                            : eligibleMembers;
                          const allEligibleSelected =
                            visibleMembers.length > 0 &&
                            visibleMembers.every((m) => draftViewTeamMembers.includes(m));
                          const someEligibleSelected =
                            !allEligibleSelected &&
                            visibleMembers.some((m) => draftViewTeamMembers.includes(m));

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
                                    setDraftViewTeamMembers([]);
                                  }}
                                  searchable
                                  searchPlaceholder={tr("Search designation...", "പദവി തിരയുക...")}
                                  options={[
                                    { value: "all", label: tr("All Designations", "എല്ലാ പദവികളും") },
                                    ...availableDesignationsList.map((d) => ({ value: d, label: d })),
                                  ]}
                                />
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                    {tr("Team Members", "ടീം അംഗങ്ങൾ")}
                                  </span>
                                  <span className="text-[11px] font-bold text-[#FF6900]">
                                    {draftViewTeamMembers.length} {tr("Selected", "തിരഞ്ഞെടുത്തു")}
                                  </span>
                                </div>

                                <div className="rounded-lg border border-border divide-y divide-border/60 bg-white dark:bg-slate-900 max-h-[660px] overflow-y-auto">
                                  {eligibleMembers.length > 0 && (
                                    <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-border/60">
                                      {teamMemberSearchOpen ? (
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                          <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                          <input
                                            type="text"
                                            value={teamMemberSearchQuery}
                                            onChange={(e) => setTeamMemberSearchQuery(e.target.value)}
                                            placeholder={tr("Search Team Members", "ടീം അംഗങ്ങളെ തിരയുക")}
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
                                              if (allEligibleSelected) {
                                                setDraftViewTeamMembers([]);
                                              } else {
                                                setDraftViewTeamMembers([...visibleMembers]);
                                              }
                                            }}
                                            className="flex-1 text-left text-xs py-0.5 cursor-pointer text-[#FF6900] dark:text-orange-400 font-bold"
                                          >
                                            {tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                          </button>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() => setTeamMemberSearchOpen(true)}
                                              className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                                              aria-label={tr("Search Team Members", "ടീം അംഗങ്ങളെ തിരയുക")}
                                            >
                                              <Search className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (allEligibleSelected) {
                                                  setDraftViewTeamMembers([]);
                                                } else {
                                                  setDraftViewTeamMembers([...visibleMembers]);
                                                }
                                              }}
                                              className={cn(
                                                "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer",
                                                allEligibleSelected || someEligibleSelected
                                                  ? "border-[#FF6900] bg-[#FF6900] text-white"
                                                  : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                                              )}
                                              aria-label={tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                            >
                                              {allEligibleSelected ? (
                                                <Check className="h-3 w-3 stroke-[3]" />
                                              ) : someEligibleSelected ? (
                                                <Minus className="h-3 w-3 stroke-[3]" />
                                              ) : null}
                                            </button>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  )}

                                  {visibleMembers.length === 0 ? (
                                    <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                                      {tr("No eligible team members found.", "യോഗ്യരായ ടീം അംഗങ്ങളെ കണ്ടെത്തിയില്ല.")}
                                    </div>
                                  ) : (
                                    visibleMembers.map((member) => {
                                      const isChecked = draftViewTeamMembers.includes(member);
                                      return (
                                        <button
                                          key={member}
                                          type="button"
                                          onClick={() => {
                                            if (isChecked) {
                                              setDraftViewTeamMembers(
                                                draftViewTeamMembers.filter((m) => m !== member)
                                              );
                                            } else {
                                              setDraftViewTeamMembers([...draftViewTeamMembers, member]);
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
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-200 border border-border">
                                              {member.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "U"}
                                            </span>
                                            <span className="min-w-0">
                                              <span className="text-xs block truncate">{member}</span>
                                              {beneficiaryCreatorDesignations[member] && (
                                                <span className="text-[10px] text-muted-foreground block truncate">
                                                  {beneficiaryCreatorDesignations[member]}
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

                                {draftViewTeamMembers.length === 0 && (
                                  <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                    {tr(
                                      "Select at least one team member to apply Team View.",
                                      "ടീം വ്യൂ പ്രയോഗിക്കാൻ കുറഞ്ഞത് ഒരു ടീം അംഗത്തെയെങ്കിലും തിരഞ്ഞെടുക്കുക."
                                    )}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {activeFilterTab === "location" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {tr("Location Level", "ലൊക്കേഷൻ ലെവൽ")}
                          </label>
                          <DrawerSelect
                            value={draftLocationLevel}
                            onChange={(val) => {
                              const nextLevel = val as ApplicantLocationLevel;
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
                              { value: "state", label: tr("State", "സംസ്ഥാനം") },
                              { value: "region", label: tr("Region", "മേഖല") },
                              { value: "org_district", label: tr("Organisational District", "സംഘടനാ ജില്ല") },
                              { value: "mandalam", label: tr("Assembly Mandalam", "അസംബ്ലി മണ്ഡലം") },
                              { value: "area", label: tr("Area", "ഏരിയ") },
                              { value: "local_body", label: tr("Local Body", "തദ്ദേശ സ്ഥാപനം") },
                              { value: "ward", label: tr("Ward", "വാർഡ്") },
                              { value: "booth", label: tr("Booth", "ബൂത്ത്") },
                            ]}
                          />
                        </div>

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
                                ...availableMandalamsList.map((m) => ({ value: m, label: m })),
                              ]}
                            />
                          </div>
                        )}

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
                                ...availableAreasList.map((a) => ({ value: a, label: a })),
                              ]}
                            />
                          </div>
                        )}

                        {["local_body", "ward", "booth"].includes(draftLocationLevel) && (
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              {tr("Local Body", "തദ്ദേശ സ്ഥാപനം")}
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
                                ...availableLocalBodiesList.map((lb) => ({ value: lb, label: lb })),
                              ]}
                            />
                          </div>
                        )}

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
                                ...availableWardsList.map((w) => ({ value: w, label: w })),
                              ]}
                            />
                          </div>
                        )}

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
                                ...availableBoothsList.map((b) => ({ value: b, label: b })),
                              ]}
                            />
                          </div>
                        )}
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
                            onChange={(val) => setDraftGroupBy(val as ApplicantGroupBy)}
                            options={[
                              { value: "none", label: tr("No Grouping", "ഗ്രൂപ്പിംഗ് ഇല്ല") },
                              ...applicantGroupOptionsForLevel(draftLocationLevel).map((option) => ({
                                value: option,
                                label:
                                  option === "region"
                                    ? tr("Region", "മേഖല")
                                    : option === "org_district"
                                      ? tr("Organisational District", "സംഘടനാ ജില്ല")
                                      : option === "mandalam"
                                        ? tr("Assembly Mandalam", "അസംബ്ലി മണ്ഡലം")
                                        : tr("Area", "ഏരിയ"),
                              })),
                            ]}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {tr("Sort By", "ക്രമീകരിക്കുക")}
                          </label>
                          <DrawerSelect
                            value={draftSortBy}
                            onChange={(val) => {
                              const nextKey = val as BeneficiarySortByKey;
                              const opt = BENEFICIARY_SORT_OPTIONS.find((o) => o.key === nextKey);
                              setDraftSortBy(nextKey);
                              setDraftManualSortOrderSet(false);
                              if (isNumericSortKey(nextKey)) {
                                setDraftSortOrder("asc");
                              } else {
                                setDraftSortOrder(opt ? opt.defaultOrder : "asc");
                              }
                            }}
                            options={BENEFICIARY_SORT_OPTIONS.map((opt) => ({
                              value: opt.key,
                              label: lang === "ml" ? opt.ml : opt.en,
                            }))}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {tr("Sort Order", "ക്രമം")}
                          </label>
                          <div role="radiogroup" className="space-y-1">
                            {(() => {
                              const activeOpt =
                                BENEFICIARY_SORT_OPTIONS.find((o) => o.key === draftSortBy) ??
                                BENEFICIARY_SORT_OPTIONS[0];
                              const orderOptions = [
                                {
                                  value: "desc" as BeneficiarySortOrder,
                                  label: lang === "ml" ? activeOpt.descMl : activeOpt.descEn,
                                  Icon: ArrowDown,
                                },
                                {
                                  value: "asc" as BeneficiarySortOrder,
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
                              });
                            })()}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeFilterTab === "scheme" && (
                      <div className="space-y-4">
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
                                        className="flex-1 text-left text-xs py-0.5 cursor-pointer text-[#FF6900] dark:text-orange-400 font-bold"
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
                  </div>
                </div>

                {/* Fixed Footer (Right-aligned Reset All & Apply Filter) */}
                <SheetFooter className="px-5 py-3.5 border-t border-border bg-white dark:bg-slate-900 flex flex-row items-center justify-end gap-2.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetDraftFilters}
                    className="h-9 px-3.5 text-xs font-bold border-orange-300 dark:border-orange-700 bg-white dark:bg-slate-900 text-[#EA580C] dark:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{lang === "ml" ? "റീസെറ്റ്" : "Reset All"}</span>
                  </Button>
                  <Button
                    type="button"
                    onClick={applyFilterDrawer}
                    className="h-9 px-4 text-xs font-bold bg-[#FF6900] hover:bg-[#FF6900]/90 text-white cursor-pointer"
                  >
                    {lang === "ml" ? "ഫിൽട്ടർ പ്രയോഗിക്കുക" : "Apply Filter"}
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            {/* Create New Applicant Button */}
            <Button
              type="button"
              onClick={() => navigate({ to: "/admin/applications/new" })}
              className="h-9 w-9 rounded-full p-0 shadow-xs flex items-center justify-center cursor-pointer shrink-0 bg-[#FF6900] hover:bg-[#FF6900]/90 text-white"
            >
              <Plus className="h-4 w-4" />
            </Button>

            {/* 3-Dot More Actions Dropdown for Export & Import */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="mr-3 h-8 w-8 inline-flex items-center justify-center rounded-full border border-orange-200/70 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-orange-100/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  title={lang === "ml" ? "കൂടുതൽ നടപടികൾ" : "More Actions"}
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40 p-1 space-y-0.5 shadow-xl border-border">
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
                <DropdownMenuItem
                  onClick={() => {
                    setImportFile(null);
                    setImportDialogOpen(true);
                  }}
                  className="cursor-pointer text-xs font-semibold"
                >
                  <Upload className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                  {lang === "ml" ? "ഇമ്പോർട്ട്" : "Import"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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

        {/* Data Table View (Merged with Pagination) */}
        <div className="rounded-xl border border-border bg-card overflow-hidden md:rounded-2xl md:shadow-[0_4px_14px_rgba(15,23,42,0.1)] dark:md:shadow-[0_4px_16px_rgba(0,0,0,0.25)]">
          <div className="overflow-x-auto desktop-hide-scrollbar">
            <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 dark:bg-slate-900/70 md:bg-slate-100 dark:md:bg-[#1c2b43] font-bold text-muted-foreground md:text-slate-700 dark:md:text-slate-300 border-b border-border">
              <tr>
                <th className="py-3.5 pl-4 sm:pl-5 pr-2 w-10 text-center">
                  <Checkbox
                    checked={selectedIds.size === filteredBeneficiaries.length && filteredBeneficiaries.length > 0}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all applicants"
                  />
                </th>
                {columnOrder.map((colKey) => {
                  if (!visibleColumns.has(colKey)) return null;
                  const meta = BENEFICIARY_COLUMNS.find((c) => c.key === colKey);
                  if (!meta) return null;
                  const colSortMap: Partial<Record<BeneficiaryColumnKey, BeneficiarySortByKey>> = {
                    applicantName: "applicantName",
                    district: "district",
                    mandalam: "mandalam",
                    localBodyWard: "localBody",
                    applications: "applicationsCount",
                    approved: "approvedCount",
                    rejected: "rejectedCount",
                    inReview: "inReviewCount",
                    pending: "pendingCount",
                    createdBy: "createdBy",
                  };
                  const mappedSortKey = colSortMap[colKey];
                  const isSortedCol = mappedSortKey === sortBy;
                  const isCentered =
                    colKey === "applications" ||
                    colKey === "approved" ||
                    colKey === "rejected" ||
                    colKey === "inReview" ||
                    colKey === "pending" ||
                    colKey === "actions";
                  return (
                    <th
                      key={colKey}
                      className={cn(
                        "p-3 select-none",
                        colKey === "actions" ? "text-right" : isCentered ? "text-center" : "",
                        mappedSortKey && "cursor-pointer hover:text-foreground transition-colors"
                      )}
                      onClick={
                        mappedSortKey
                          ? () => {
                              const opt = BENEFICIARY_SORT_OPTIONS.find((o) => o.key === mappedSortKey);
                              const nextOrder: BeneficiarySortOrder = isSortedCol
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
                          <span>{lang === "ml" ? meta.ml : meta.en.toUpperCase()}</span>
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
              {applicantRenderItems.map((item) => {
                if (item.kind === "group") {
                  const isOpen = expandedApplicantGroups.has(item.key);
                  return (
                    <tr
                      key={`group-${item.key}`}
                      className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                      onClick={() => toggleApplicantGroup(item.key)}
                      aria-expanded={isOpen}
                    >
                      <td className="py-1 pl-4 sm:pl-5 pr-2" />
                      <td colSpan={3} className="py-1 pr-2">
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
                      </td>
                      {([
                        { id: "total", value: item.counts.applications, cls: "bg-slate-700" },
                        { id: "beneficiary", value: item.counts.beneficiaries, cls: "bg-emerald-600" },
                        { id: "rejected", value: item.counts.rejected, cls: "bg-red-600" },
                        { id: "review", value: item.counts.inReview, cls: "bg-blue-600" },
                        { id: "pending", value: item.counts.pending, cls: "bg-orange-600" },
                      ] as const).map((entry) => (
                        <td key={entry.id} className="py-1 text-center">
                          {statusFilter === "all" || entry.id === statusFilter ? (
                            <span
                              className={cn(
                                "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums text-white",
                                entry.value === 0 ? "bg-slate-300 dark:bg-slate-700" : entry.cls
                              )}
                            >
                              {entry.value}
                            </span>
                          ) : null}
                        </td>
                      ))}
                      <td className="py-1" />
                      <td className="py-1" />
                    </tr>
                  );
                }
                const b = item.b;
                const isSelected = selectedIds.has(b.id);
                return (
                  <tr
                    key={b.id}
                    className={`hover:bg-muted/40 transition-colors ${
                      item.grouped ? "bg-slate-50/70 dark:bg-slate-900/40 border-l-2 border-l-[#FF6900]/60" : ""
                    } ${isSelected ? "bg-primary/[0.04]" : ""}`}
                  >
                    <td className="py-3 pl-4 sm:pl-5 pr-2 text-center" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSelectOne(b.id)}
                        aria-label={`Select applicant ${b.applicantName}`}
                      />
                    </td>
                    {columnOrder.map((colKey) => {
                      if (!visibleColumns.has(colKey)) return null;
                      switch (colKey) {
                        case "applicantName": {
                          const initials = b.applicantName
                            ? b.applicantName
                                .trim()
                                .split(/\s+/)
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()
                            : "A";
                          return (
                            <td key="applicantName" className="p-3">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-extrabold text-xs shadow-2xs ${getApplicantAvatarPalette(`${b.id}:${b.applicantName}`)}`}
                                >
                                  {initials}
                                </div>
                                <div className="min-w-0">
                                  <Link
                                    to="/admin/applicants/$applicantId"
                                    params={{ applicantId: b.id }}
                                    className="font-bold text-foreground hover:text-primary hover:underline cursor-pointer block truncate"
                                  >
                                    {b.applicantName}
                                  </Link>
                                  <p className="text-[10px] font-sans tabular-nums text-muted-foreground leading-tight">
                                    {b.mobile || b.id}
                                  </p>
                                </div>
                              </div>
                            </td>
                          );
                        }
                        case "district":
                          return (
                            <td key="district" className="p-3 text-muted-foreground whitespace-nowrap">
                              <span className="block max-w-[160px] truncate" title={b.district || undefined}>
                                {b.district || "—"}
                              </span>
                            </td>
                          );
                        case "mandalam":
                          return (
                            <td key="mandalam" className="p-3 text-muted-foreground whitespace-nowrap">
                              <span className="block max-w-[160px] truncate" title={b.mandalam || undefined}>
                                {b.mandalam || "—"}
                              </span>
                            </td>
                          );
                        case "area":
                          return (
                            <td key="area" className="p-3 text-muted-foreground font-medium whitespace-nowrap">
                              <span className="block max-w-[160px] truncate" title={b.area || undefined}>
                                {b.area || "—"}
                              </span>
                            </td>
                          );
                        case "localBodyWard": {
                          const lbVal = (lang === "ml" ? b.localBodyMl : b.localBodyEn) || "—";
                          const wardVal = (lang === "ml" ? b.wardMl : b.wardEn) || "—";
                          return (
                            <td key="localBodyWard" className="p-3 whitespace-nowrap">
                              <p
                                className="max-w-[220px] truncate font-semibold text-foreground"
                                title={lbVal !== "—" ? lbVal : undefined}
                              >
                                {lbVal}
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
                        case "applications":
                          return (
                            <td key="applications" className="p-3 text-center font-sans tabular-nums font-bold text-foreground">
                              <span className="inline-block px-2 py-0.5 rounded-md bg-muted">
                                {b.applicationsCount}
                              </span>
                            </td>
                          );
                        case "approved":
                          return (
                            <td key="approved" className="p-3 text-center font-sans tabular-nums font-bold">
                              <span className="inline-flex h-5 min-w-5 items-center justify-center px-1 rounded-full border border-emerald-300 dark:border-emerald-400 bg-emerald-600 text-[11px] leading-none text-white shadow-2xs">
                                {b.approvedCount}
                              </span>
                            </td>
                          );
                        case "rejected":
                          return (
                            <td key="rejected" className="p-3 text-center font-sans tabular-nums font-bold">
                              <span className="inline-flex h-5 min-w-5 items-center justify-center px-1 rounded-full border border-red-300 dark:border-red-400 bg-red-600 text-[11px] leading-none text-white shadow-2xs">
                                {b.rejectedCount}
                              </span>
                            </td>
                          );
                        case "inReview":
                          return (
                            <td key="inReview" className="p-3 text-center font-sans tabular-nums font-bold">
                              <span className="inline-flex h-5 min-w-5 items-center justify-center px-1 rounded-full border border-sky-300 dark:border-sky-400 bg-sky-600 text-[11px] leading-none text-white shadow-2xs">
                                {b.inReviewCount}
                              </span>
                            </td>
                          );
                        case "pending":
                          return (
                            <td key="pending" className="p-3 text-center font-sans tabular-nums font-bold">
                              <span className="inline-flex h-5 min-w-5 items-center justify-center px-1 rounded-full border border-amber-300 dark:border-amber-400 bg-amber-600 text-[11px] leading-none text-white shadow-2xs">
                                {b.pendingCount}
                              </span>
                            </td>
                          );
                        case "createdBy": {
                          const creatorName = b.createdBy || "Not assigned";
                          const creatorDesig =
                            creatorName === "Not assigned"
                              ? "Unassigned"
                              : beneficiaryCreatorDesignations[creatorName] || "Booth Member";
                          return (
                            <td key="createdBy" className="p-3 whitespace-nowrap">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={getDesktopCreatorAvatar(creatorName)}
                                  alt={creatorName}
                                  className="h-8 w-8 shrink-0 rounded-full border border-border/50 object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-foreground">{creatorName}</p>
                                  <p className="truncate text-[10px] font-medium text-muted-foreground">
                                    {creatorDesig}
                                  </p>
                                </div>
                              </div>
                            </td>
                          );
                        }
                          case "actions":
                            return (
                              <td key="actions" className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button
                                      type="button"
                                      className="h-8 w-8 inline-flex items-center justify-center rounded-full border border-orange-200/70 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-orange-100/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                      title={lang === "ml" ? "നടപടികൾ" : "Actions"}
                                    >
                                      <MoreVertical className="h-4 w-4" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-52 p-1 space-y-0.5 shadow-xl border-border">
                                    <DropdownMenuItem
                                      onClick={() => navigate({ to: "/admin/applicants/$applicantId", params: { applicantId: b.id } })}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <Eye className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "അപേക്ഷകനെ കാണുക" : "View Applicant"}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                      onClick={() => {
                                        const cleanMobile = (b.mobile ? b.mobile.replace(/[^0-9]/g, "").slice(-10) : "") || "9847012345";
                                        navigate({
                                          to: "/admin/applications/new",
                                          search: {
                                            applicantId: b.id,
                                            mobile: cleanMobile,
                                            skipOtp: "true",
                                            edit: "true",
                                          },
                                        });
                                      }}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <Pencil className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "തിരുത്തുക" : "Edit"}
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
  onClick={() => {
    const cleanMobile = b.mobile ? b.mobile.replace(/[^0-9]/g, "").slice(-10) : "";
    navigate({
      to: "/admin/whatsapp",
      search: cleanMobile ? { phone: cleanMobile } : undefined,
    });
  }}
  className="cursor-pointer text-xs font-semibold"
>
  <MessageCircle className="h-3.5 w-3.5 mr-2 text-blue-600 dark:text-blue-400" />
  {lang === "ml" ? "അപേക്ഷകന് സന്ദേശം" : "Message Applicant"}
</DropdownMenuItem>

<DropdownMenuItem
  onClick={() => {
    toast.info(
      lang === "ml"
        ? `യൂസർക്ക് സന്ദേശം അയയ്ക്കുന്നു (${b.createdBy || "അസൈൻ ചെയ്തിട്ടില്ല"})`
        : `Messaging assigned user (${b.createdBy || "Unassigned"})`
    );
  }}
  className="cursor-pointer text-xs font-semibold"
>
  <Mail className="h-3.5 w-3.5 mr-2 text-indigo-600 dark:text-indigo-400" />
  {lang === "ml" ? "യൂസർക്ക് സന്ദേശം" : "Message User"}
</DropdownMenuItem>

<DropdownMenuItem
  onClick={() => {
    const rawDigits = b.mobile?.replace(/[^0-9]/g, "") || "9447012345";
    const formattedPhone = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
    window.open(`https://wa.me/${formattedPhone}`, "_blank");
  }}
  className="cursor-pointer text-xs font-semibold"
>
  <svg
    viewBox="0 0 24 24"
    className="h-3.5 w-3.5 mr-2 shrink-0"
    aria-hidden="true"
  >
    <path
      fill="#25D366"
      d="M12 2a10 10 0 0 0-8.66 15l-1.3 4.75 4.88-1.28A10 10 0 1 0 12 2Z"
    />
    <path
      fill="#FFFFFF"
      d="M16.57 14.37c-.24-.12-1.43-.71-1.65-.79-.22-.08-.38-.12-.54.12s-.62.79-.76.95c-.14.16-.28.18-.52.06a6.56 6.56 0 0 1-1.93-1.19 7.25 7.25 0 0 1-1.33-1.66c-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.41-.54-.42h-.46a.89.89 0 0 0-.64.3 2.7 2.7 0 0 0-.84 2c0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.15.2-.57.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28Z"
    />
  </svg>
  {lang === "ml" ? "അപേക്ഷകന് വാട്ട്സ്ആപ്പ്" : "WhatsApp to Applicant"}
</DropdownMenuItem>

<DropdownMenuItem
  onClick={() => handleUpdateStatus(b.id, b.status === "Active" || b.status === "Verified" ? "Inactive" : "Active")}
  className="cursor-pointer text-xs font-semibold"
>
  <Power className="h-3.5 w-3.5 mr-2 text-amber-600 dark:text-amber-400" />
  {b.status === "Active" || b.status === "Verified"
    ? (lang === "ml" ? "നിർജ്ജീവമാക്കുക" : "Deactivate")
    : (lang === "ml" ? "സജീവമാക്കുക" : "Activate")}
</DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                      onClick={() => handleDeleteRecord(b.id)}
                                      className="cursor-pointer text-xs font-semibold text-destructive focus:bg-destructive/10 focus:text-destructive"
                                    >
                                      <Trash2 className="h-3.5 w-3.5 mr-2 text-destructive" />
                                      {lang === "ml" ? "നീക്കം ചെയ്യുക" : "Delete"}
                                    </DropdownMenuItem>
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

        {/* Pagination Footer (Merged inside Table Card) */}
        {filteredBeneficiaries.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/70 px-4 py-3 text-xs text-muted-foreground font-semibold bg-card">
            <div>
              {lang === "ml"
                ? `${filteredBeneficiaries.length} അപേക്ഷകരിൽ ${Math.min((currentPage - 1) * pageSize + 1, filteredBeneficiaries.length)} മുതൽ ${Math.min(currentPage * pageSize, filteredBeneficiaries.length)} വരെ കാണിക്കുന്നു`
                : `Showing ${Math.min((currentPage - 1) * pageSize + 1, filteredBeneficiaries.length)} to ${Math.min(currentPage * pageSize, filteredBeneficiaries.length)} of ${filteredBeneficiaries.length} applicants`}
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
                          : "border border-border bg-background text-foreground hover:bg-muted"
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
        )}
        </div>

      </div>

      {/* Import Applicants Popup */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="sm:max-w-md font-sans bg-white dark:bg-slate-900 [&>button.absolute]:flex [&>button.absolute]:h-7 [&>button.absolute]:w-7 [&>button.absolute]:items-center [&>button.absolute]:justify-center [&>button.absolute]:rounded-full [&>button.absolute]:bg-slate-100 [&>button.absolute]:text-slate-600 [&>button.absolute]:opacity-100 hover:[&>button.absolute]:bg-slate-200 dark:[&>button.absolute]:bg-slate-800 dark:[&>button.absolute]:text-slate-300 dark:hover:[&>button.absolute]:bg-slate-700">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Upload className="h-4 w-4 text-primary shrink-0" />
              <span>{lang === "ml" ? "അപേക്ഷകരെ ഇംപോർട്ട് ചെയ്യുക" : "Import Applicants"}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3.5 py-1 text-xs">
            <p className="text-muted-foreground leading-relaxed">
              {lang === "ml"
                ? "അപേക്ഷകരുടെ വിവരങ്ങൾ ബൾക്കായി ചേർക്കാൻ CSV അല്ലെങ്കിൽ Excel (.xlsx) ഫയൽ അപ്‌ലോഡ് ചെയ്യുക."
                : "Upload a CSV or Excel (.xlsx) spreadsheet to bulk import applicant profiles."}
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
                    "ID,Applicant Name,Mobile,District,Mandalam,Area,Local Body,Ward,Created By\nBEN-9001,Ramesh Kumar,+91 9447000000,Thiruvananthapuram,Kazhakoottam,Kazhakoottam North,Thiruvananthapuram Corporation,Ward 1 — Town Central,Rahul M.\n";
                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "applicants_import_template.csv";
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
              {lang === "ml" ? "ഇംപോർട്ട് ചെയ്യുക" : "Import Applicants"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Applicants Popup */}
      <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
        <DialogContent className="sm:max-w-lg font-sans bg-white dark:bg-slate-900 [&>button.absolute]:flex [&>button.absolute]:h-7 [&>button.absolute]:w-7 [&>button.absolute]:items-center [&>button.absolute]:justify-center [&>button.absolute]:rounded-full [&>button.absolute]:bg-slate-100 [&>button.absolute]:text-slate-600 [&>button.absolute]:opacity-100 hover:[&>button.absolute]:bg-slate-200 dark:[&>button.absolute]:bg-slate-800 dark:[&>button.absolute]:text-slate-300 dark:hover:[&>button.absolute]:bg-slate-700">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Download className="h-4 w-4 text-primary shrink-0" />
              <span>{lang === "ml" ? "അപേക്ഷകരെ എക്സ്പോർട്ട് ചെയ്യുക" : "Export Applicants"}</span>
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
                  <span className="tabular-nums font-bold shrink-0">{sortedBeneficiaries.length}</span>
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
                  <span className="truncate">{lang === "ml" ? "എല്ലാ അപേക്ഷകരും" : "All Applicants"}</span>
                  <span className="tabular-nums font-bold shrink-0">{beneficiariesList.length}</span>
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
                    ? beneficiariesList
                    : exportScope === "selected"
                      ? beneficiariesList.filter((r) => selectedIds.has(r.id))
                      : sortedBeneficiaries;
                if (exportFormat === "csv") {
                  const headers = [
                    "ID",
                    "Applicant Name",
                    "Mobile",
                    "District",
                    "Mandalam",
                    "Area",
                    "Local Body",
                    "Ward",
                    "Applications",
                    "Approved",
                    "Rejected",
                    "In Review",
                    "Pending",
                    "Created By",
                  ];
                  const lines = exportRows.map((row) => {
                    const vals = [
                      row.id,
                      row.applicantName,
                      row.mobile || "",
                      row.district,
                      row.mandalam || "",
                      row.area || "",
                      (lang === "ml" ? row.localBodyMl : row.localBodyEn) || "",
                      (lang === "ml" ? row.wardMl : row.wardEn) || "",
                      row.applicationsCount,
                      row.approvedCount,
                      row.rejectedCount,
                      row.inReviewCount,
                      row.pendingCount,
                      row.createdBy,
                    ];
                    return vals.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
                  });
                  const csv = [headers.join(","), ...lines].join("\n");
                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `applicants_export_${new Date().toISOString().slice(0, 10)}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                }
                setExportDialogOpen(false);
                toast.success(
                  lang === "ml"
                    ? `${exportRows.length} അപേക്ഷകരെ (${exportFormat.toUpperCase()}) എക്സ്പോർട്ട് ചെയ്തു`
                    : `Exported ${exportRows.length} applicants as ${exportFormat.toUpperCase()}`
                );
              }}
            >
              <Download className="h-3.5 w-3.5 mr-1.5" />
              {lang === "ml" ? "എക്സ്പോർട്ട് ചെയ്യുക" : "Export"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Applicant Modal */}
      {editingApplicant && (
        <Dialog open={!!editingApplicant} onOpenChange={() => setEditingApplicant(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">
                {lang === "ml" ? "അപേക്ഷകന്റെ വിവരങ്ങൾ തിരുത്തുക" : "Edit Applicant Profile"} ({editingApplicant.id})
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs">
              <div>
                <label className="font-semibold block mb-1">
                  {lang === "ml" ? "അപേക്ഷകന്റെ പേര്" : "Applicant Name"}
                </label>
                <input
                  type="text"
                  value={editingApplicant.applicantName}
                  onChange={(e) => setEditingApplicant({ ...editingApplicant, applicantName: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background font-semibold outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">
                  {lang === "ml" ? "ജില്ല" : "District"}
                </label>
                <input
                  type="text"
                  value={editingApplicant.district}
                  onChange={(e) => setEditingApplicant({ ...editingApplicant, district: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background font-semibold outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">
                  {lang === "ml" ? "സ്റ്റാറ്റസ്" : "Status"}
                </label>
                <select
                  value={editingApplicant.status}
                  onChange={(e) => setEditingApplicant({ ...editingApplicant, status: e.target.value as BeneficiaryApplicant["status"] })}
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background font-semibold outline-none focus:ring-1 focus:ring-primary"
                >
                  {availableStatuses.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">
                  {lang === "ml" ? "സൃഷ്ടിച്ചത് / അസൈൻ ചെയ്തയാൾ" : "Created By / Assigned Officer"}
                </label>
                <select
                  value={editingApplicant.createdBy}
                  onChange={(e) => setEditingApplicant({ ...editingApplicant, createdBy: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-border bg-background font-semibold outline-none focus:ring-1 focus:ring-primary"
                >
                  {availableReviewers.map((rev) => (
                    <option key={rev} value={rev}>{rev}</option>
                  ))}
                </select>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingApplicant(null)}>
                {lang === "ml" ? "റദ്ദാക്കുക" : "Cancel"}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setBeneficiariesList((prev) =>
                    prev.map((item) => (item.id === editingApplicant.id ? editingApplicant : item))
                  );
                  setEditingApplicant(null);
                  toast.success(lang === "ml" ? "പ്രൊഫൈൽ വിവരങ്ങൾ അപ്‌ഡേറ്റ് ചെയ്തു" : "Applicant profile updated");
                }}
              >
                {lang === "ml" ? "സേവ് ചെയ്യുക" : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* View Applicant Detail Modal */}
      {viewingApplicant && (
        <Dialog open={!!viewingApplicant} onOpenChange={() => setViewingApplicant(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">
                {lang === "ml" ? "അപേക്ഷകന്റെ വിവരങ്ങൾ" : "Applicant Profile Details"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-xs divide-y divide-border/60">
              <div className="pb-2 flex justify-between">
                <span className="text-muted-foreground">{lang === "ml" ? "ഐഡി" : "ID"}:</span>
                <span className="font-sans tabular-nums font-bold">{viewingApplicant.id}</span>
              </div>
              <div className="pt-2 pb-2 flex justify-between">
                <span className="text-muted-foreground">{lang === "ml" ? "പേര്" : "Applicant Name"}:</span>
                <span className="font-bold">{viewingApplicant.applicantName}</span>
              </div>
              <div className="pt-2 pb-2 flex justify-between">
                <span className="text-muted-foreground">{lang === "ml" ? "ജില്ല" : "District"}:</span>
                <span>{viewingApplicant.district}</span>
              </div>
              <div className="pt-2 pb-2 flex justify-between">
                <span className="text-muted-foreground">{lang === "ml" ? "ഫോൺ" : "Mobile"}:</span>
                <span className="font-sans tabular-nums">{viewingApplicant.mobile || "N/A"}</span>
              </div>
              <div className="pt-2 pb-2 flex justify-between">
                <span className="text-muted-foreground">{lang === "ml" ? "സൃഷ്ടിച്ചത്" : "Created By"}:</span>
                <span>{viewingApplicant.createdBy}</span>
              </div>
              <div className="pt-2 pb-2 grid grid-cols-4 gap-2 text-center bg-muted/30 p-2 rounded-lg">
                <div>
                  <p className="text-[10px] text-muted-foreground">Applications</p>
                  <p className="font-bold">{viewingApplicant.applicationsCount}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Approved</p>
                  <p className="font-bold text-emerald-600">{viewingApplicant.approvedCount}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Rejected</p>
                  <p className="font-bold text-destructive">{viewingApplicant.rejectedCount}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Pending</p>
                  <p className="font-bold text-amber-600">{viewingApplicant.pendingCount}</p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button size="sm" onClick={() => setViewingApplicant(null)}>
                {lang === "ml" ? "അടയ്ക്കുക" : "Close"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Right Side Popup Sheet for Manage Columns */}
      <Sheet open={isManageColumnsOpen} onOpenChange={setIsManageColumnsOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0 bg-white border-l border-border z-50">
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
                  `${visibleColumns.size} of ${BENEFICIARY_COLUMNS.length} visible`,
                  `${visibleColumns.size} / ${BENEFICIARY_COLUMNS.length} കാണിക്കുന്നു`
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  setVisibleColumns(new Set(BENEFICIARY_COLUMNS.map((c) => c.key)));
                  setColumnOrder(BENEFICIARY_COLUMNS.map((c) => c.key));
                }}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                {tr("Show All", "എല്ലാം കാണിക്കുക")}
              </button>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-5 space-y-2">
            {columnOrder.map((colKey, index) => {
              const meta = BENEFICIARY_COLUMNS.find((c) => c.key === colKey);
              if (!meta) return null;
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
                    id={`sheet-col-ben-${colKey}`}
                    checked={isChecked}
                    onCheckedChange={() => toggleColumn(colKey)}
                  />
                  <label
                    htmlFor={`sheet-col-ben-${colKey}`}
                    className="flex-1 text-xs font-bold text-foreground cursor-pointer select-none truncate"
                  >
                    {lang === "ml" ? meta.ml : meta.en}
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
                setColumnOrder([...DEFAULT_COLUMN_ORDER]);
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
  );
}
