import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Home,
  Users,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Clock3,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Send,
  XCircle,
  HeartHandshake,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Printer,
  ShieldCheck,
  User,
  UserCheck,
  Building2,
  Tag,
  AlertCircle,
  Briefcase,
  BadgeCheck,
  ExternalLink,
  MoreVertical,
  MessageSquare,
  Ban,
  Trash2,
  Columns3,
  ChevronDown,
  GripVertical,
  Upload,
  X,
} from "lucide-react";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { schemes } from "@/data/schemes";
import schemeLogoFallback from "@/assets/kpi-3d/schemes.png";
import { mockBeneficiaries, type BeneficiaryApplicant } from "./admin.beneficiaries";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/applicants_/$applicantId")({
  head: () => ({ meta: [{ title: "Applicant Profile Details · Admin" }] }),
  component: ApplicantProfileDetailsPage,
});

// Mock database for applicant profiles (matching Create New Applicant schema)
interface ApplicantProfileData {
  id: string;
  fullName: string;
  mobile: string;
  dob: string;
  age: number;
  gender: string;
  maritalStatus: string;
  religion: string;
  caste: string;
  occupation: string;
  annualIncome: string;
  aadhaarNumber: string;
  houseNo: string;
  houseName: string;
  streetLocality: string;
  pinCode: string;
  postOffice: string;
  district: string;
  localBodyType: string;
  localBody: string;
  ward: string;
  assemblyMandalam: string;
  status: "Active" | "Verified" | "In Review" | "Pending";
  createdBy: string;
  createdAt: string;
  lastUpdated: string;
  applications: {
    id: string;
    schemeId: string;
    schemeName: string;
    category: string;
    submittedDate: string;
    status: "Approved" | "Pending" | "In Review" | "Rejected" | "Submitted" | "Document Verified" | "Received";
    benefit: string;
    createdBy?: string;
  }[];
}

const APPLIED_SCHEME_COLUMNS = [
  { key: "schemeName", en: "SCHEME NAME", ml: "പദ്ധതിയുടെ പേര്" },
  { key: "category", en: "SCHEME CATEGORY", ml: "വിഭാഗം" },
  { key: "department", en: "SCHEME DEPARTMENT", ml: "പദ്ധതി വകുപ്പ്" },
  { key: "date", en: "DATE", ml: "തീയതി" },
  { key: "createdBy", en: "ASSISTED BY", ml: "സഹായിച്ചത്" },
  { key: "status", en: "STATUS", ml: "സ്റ്റാറ്റസ്" },
  { key: "actions", en: "ACTIONS", ml: "നടപടികൾ" },
];

const CREATOR_NAME_MAP: Record<string, string> = {
  "district desk": "Rahul M.",
  "district desk - anitha k.": "Anitha K.",
  "district desk - rahul m.": "Rahul M.",
  "support admin": "Meera R.",
  "citizen self": "Arjun K.",
};

const CREATOR_DESIGNATIONS: Record<string, string> = {
  "Vishnu P.": "District Coordinator",
  "Anitha K.": "Mandalam Coordinator",
  "Rahul M.": "Booth Member",
  "Nithya S.": "Booth Member",
  "Meera R.": "Ward Member",
  "Arjun K.": "Booth President",
};

function resolveCreatorInfo(raw?: string): { name: string; designation: string } {
  const cleaned = (raw ?? "").trim();
  const mapped = CREATOR_NAME_MAP[cleaned.toLowerCase()];
  const normalizedName = mapped || cleaned || "Rahul M.";
  const designation = CREATOR_DESIGNATIONS[normalizedName] || "Booth Member";
  return { name: normalizedName, designation };
}

const mockApplicantProfiles: Record<string, ApplicantProfileData> = {
  "VK-2026-0042": {
    id: "VK-2026-0042",
    fullName: "Ramesh Kumar",
    mobile: "+91 94000 00000",
    dob: "1988-05-14",
    age: 38,
    gender: "Male",
    maritalStatus: "Married",
    religion: "Hinduism",
    caste: "OBC",
    occupation: "Farmer / Agriculture",
    annualIncome: "₹75,000 / Year",
    aadhaarNumber: "882390124512",
    houseNo: "TC 14/820",
    houseName: "Lakshmi Nivas",
    streetLocality: "Kaithamukku",
    pinCode: "695001",
    postOffice: "Fort PO, Thiruvananthapuram",
    district: "Thiruvananthapuram",
    localBodyType: "Corporation",
    localBody: "Thiruvananthapuram Corporation",
    ward: "Ward 12",
    assemblyMandalam: "Thiruvananthapuram Central",
    status: "Verified",
    createdBy: "District Desk - Anitha K.",
    createdAt: "2026-10-15 10:30 AM",
    lastUpdated: "2026-11-04 02:15 PM",
    applications: [
      {
        id: "APP-0006",
        schemeId: "pmkisan",
        schemeName: "PM Kisan Samman Nidhi",
        category: "Agriculture & Farming",
        submittedDate: "2026-10-16",
        createdBy: "Anitha K.",
        status: "Approved",
        benefit: "₹6,000/year direct transfer",
      },
      {
        id: "APP-0007",
        schemeId: "pmjay",
        schemeName: "Ayushman Bharat PM-JAY",
        category: "Health & Medical",
        submittedDate: "2026-10-18",
        createdBy: "Rahul M.",
        status: "Approved",
        benefit: "₹5 Lakh health cover",
      },
      {
        id: "APP-0008",
        schemeId: "pmay",
        schemeName: "PM Awas Yojana (Urban)",
        category: "Housing & Infrastructure",
        submittedDate: "2026-10-25",
        createdBy: "District desk",
        status: "Pending",
        benefit: "Housing credit subsidy",
      },
    ],
  },
  "BEN-8921": {
    id: "BEN-8921",
    fullName: "Soman P",
    mobile: "+91 98470 12345",
    dob: "1972-08-20",
    age: 54,
    gender: "Male",
    maritalStatus: "Married",
    religion: "Hinduism",
    caste: "OBC",
    occupation: "Agricultural Worker",
    annualIncome: "₹60,000 / Year",
    aadhaarNumber: "772189012345",
    houseNo: "KP 4/312",
    houseName: "Padmalayam",
    streetLocality: "Nemom Junction",
    pinCode: "695020",
    postOffice: "Nemom PO",
    district: "Thiruvananthapuram",
    localBodyType: "Panchayat",
    localBody: "Nemom Grama Panchayat",
    ward: "Ward 04",
    assemblyMandalam: "Nemom",
    status: "Active",
    createdBy: "Rahul M.",
    createdAt: "2026-09-10 11:00 AM",
    lastUpdated: "2026-11-02 04:30 PM",
    applications: [
      {
        id: "APP-0001",
        schemeId: "pmkisan",
        schemeName: "PM Kisan Samman Nidhi",
        category: "Agriculture & Farming",
        submittedDate: "2026-09-12",
        createdBy: "District desk",
        status: "Approved",
        benefit: "₹6,000/year direct transfer",
      },
      {
        id: "APP-0002",
        schemeId: "apy",
        schemeName: "Atal Pension Yojana",
        category: "Pension & Social Security",
        submittedDate: "2026-09-20",
        createdBy: "Anitha K.",
        status: "Approved",
        benefit: "Monthly pension ₹1,000–₹5,000",
      },
      {
        id: "APP-0003",
        schemeId: "pmsby",
        schemeName: "PM Suraksha Bima Yojana",
        category: "Insurance",
        submittedDate: "2026-10-01",
        createdBy: "Rahul M.",
        status: "Approved",
        benefit: "₹2 Lakh accident insurance cover",
      },
      {
        id: "APP-0004",
        schemeId: "mudra",
        schemeName: "PM MUDRA Yojana",
        category: "Business & MSME",
        submittedDate: "2026-10-15",
        createdBy: "Nithya S.",
        status: "In Review",
        benefit: "Micro business collateral-free loan",
      },
      {
        id: "APP-0005",
        schemeId: "pmkvy",
        schemeName: "PM Kaushal Vikas Yojana",
        category: "Employment & Skill",
        submittedDate: "2026-10-28",
        createdBy: "District desk",
        status: "Rejected",
        benefit: "Free skill training & certification",
      },
    ],
  },
  fallback: {
    id: "VK-2026-0108",
    fullName: "Lakshmi Amma",
    mobile: "+91 94471 23456",
    dob: "1960-03-12",
    age: 66,
    gender: "Female",
    maritalStatus: "Widowed",
    religion: "Hinduism",
    caste: "General",
    occupation: "Homemaker",
    annualIncome: "₹45,000 / Year",
    aadhaarNumber: "991234567890",
    houseNo: "TC 22/104",
    houseName: "Ammathan",
    streetLocality: "Vattiyoorkavu",
    pinCode: "695013",
    postOffice: "Vattiyoorkavu PO",
    district: "Thiruvananthapuram",
    localBodyType: "Corporation",
    localBody: "Thiruvananthapuram Corporation",
    ward: "Ward 18",
    assemblyMandalam: "Vattiyoorkavu",
    status: "Verified",
    createdBy: "District Desk - Rahul M.",
    createdAt: "2026-10-20 09:15 AM",
    lastUpdated: "2026-11-05 11:00 AM",
    applications: [
      {
        id: "APP-0009",
        schemeId: "pmsmy",
        schemeName: "Pradhan Mantri Matru Vandana Yojana",
        category: "Women & Child Welfare",
        submittedDate: "2026-10-21",
        createdBy: "Rahul M.",
        status: "Approved",
        benefit: "Maternity financial assistance",
      },
      {
        id: "APP-0010",
        schemeId: "pmjay",
        schemeName: "Ayushman Bharat PM-JAY",
        category: "Health & Medical",
        submittedDate: "2026-10-25",
        createdBy: "District desk",
        status: "Approved",
        benefit: "₹5 Lakh health cover",
      },
    ],
  },
};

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

const SCHEME_CATEGORY_LABELS: Record<string, string> = {
  agriculture: "Agriculture & Farming",
  women: "Women & Child Welfare",
  health: "Health & Medical",
  education: "Education",
  housing: "Housing & Infrastructure",
  employment: "Employment & Skill",
  welfare: "Pension & Social Security",
  msme: "Business & MSME",
};

function buildProfileFromBeneficiary(ben: BeneficiaryApplicant): ApplicantProfileData {
  const numPart = Number.parseInt(ben.id.replace(/\D/g, ""), 10) || 8921;
  const idx = Math.max(0, numPart - 8921);
  const genders = ["Female", "Male"];
  const occupations = [
    "Agricultural Worker",
    "Self Employed",
    "Daily Wage Earner",
    "Homemaker",
    "Small Business Owner",
    "Fisheries Worker",
  ];
  const castes = ["OBC", "General", "SC", "ST"];
  const statusesList: ApplicantProfileData["applications"][number]["status"][] = [
    ...Array(ben.approvedCount).fill("Approved"),
    ...Array(ben.inReviewCount).fill("In Review"),
    ...Array(ben.pendingCount).fill("Pending"),
    ...Array(ben.rejectedCount).fill("Rejected"),
  ];
  while (statusesList.length < ben.applicationsCount) {
    statusesList.push("Submitted");
  }

  const sampleSchemes = schemes.slice(0, Math.max(ben.applicationsCount, 8));
  const creators = ["Rahul M.", "Anitha K.", "Nithya S.", "Vishnu P.", "Meera R."];
  const applications: ApplicantProfileData["applications"] = Array.from(
    { length: ben.applicationsCount },
    (_, appIdx) => {
      const sch = sampleSchemes[(idx + appIdx) % sampleSchemes.length];
      const day = String(10 + ((idx + appIdx * 4) % 18)).padStart(2, "0");
      const month = (idx + appIdx) % 2 === 0 ? "10" : "09";
      return {
        id: `APP-${String(numPart + appIdx).slice(-4)}`,
        schemeId: sch?.id || `pmkisan`,
        schemeName: sch?.en || "PM Kisan Samman Nidhi",
        category: (sch?.category && SCHEME_CATEGORY_LABELS[sch.category]) || "Pension & Social Security",
        submittedDate: `2026-${month}-${day}`,
        status: statusesList[appIdx] || "Pending",
        benefit: sch?.benefit?.en || "Financial & welfare assistance",
        createdBy: appIdx === 0 ? ben.createdBy : creators[(idx + appIdx) % creators.length],
      };
    },
  );

  const localBodyName = ben.localBodyEn || `${ben.mandalam} Grama Panchayat`;
  const localBodyType = localBodyName.includes("Corporation")
    ? "Corporation"
    : localBodyName.includes("Municipality")
      ? "Municipality"
      : "Panchayat";
  const age = 28 + ((idx * 7) % 42);
  const birthYear = 2026 - age;

  return {
    id: ben.id,
    fullName: ben.applicantName,
    mobile: ben.mobile,
    dob: `${birthYear}-${String(1 + (idx % 12)).padStart(2, "0")}-${String(10 + (idx % 18)).padStart(2, "0")}`,
    age,
    gender: genders[idx % genders.length],
    maritalStatus: idx % 3 === 0 ? "Single" : "Married",
    religion: "Hinduism",
    caste: castes[idx % castes.length],
    occupation: occupations[idx % occupations.length],
    annualIncome: `₹${50 + (idx % 5) * 15},000 / Year`,
    aadhaarNumber: `7721${String(89012345 + idx * 1234).slice(0, 8)}`,
    houseNo: `KP ${2 + (idx % 15)}/${110 + idx * 7}`,
    houseName: `${ben.applicantName.split(" ")[0]} Bhavan`,
    streetLocality: ben.area || `${ben.mandalam} North`,
    pinCode: `6${80 + (idx % 19)}${String(10 + (idx % 89)).padStart(2, "0")}`,
    postOffice: `${ben.mandalam} PO`,
    district: ben.district,
    localBodyType,
    localBody: localBodyName,
    ward: ben.wardEn || `Ward ${1 + (idx % 20)}`,
    assemblyMandalam: ben.mandalam,
    status: ben.status,
    createdBy: ben.createdBy,
    createdAt: ben.createdAt.slice(0, 10) + " 10:15 AM",
    lastUpdated: ben.updatedAt.slice(0, 10) + " 03:30 PM",
    applications,
  };
}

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

const DASHBOARD_DATE_REFERENCE = new Date(2026, 9, 8); // Oct 8, 2026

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

interface ApplicantDateFilterState {
  appliedPreset: DashboardDatePreset;
  appliedDate: Date;
  appliedRangeStart: Date | null;
  appliedRangeEnd: Date | null;
  filterMode: DashboardDateFilterMode;
}

function formatFullDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatMonth(date: Date): string {
  return date.toLocaleString("en-US", { month: "long", year: "numeric" });
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function isSameCalendarDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function ApplicantDateFilterControl({
  lang,
  onFilterChange,
}: {
  lang: string;
  onFilterChange: (state: ApplicantDateFilterState) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [appliedPreset, setAppliedPreset] = useState<DashboardDatePreset>("allTime");
  const [appliedDate, setAppliedDate] = useState<Date>(DASHBOARD_DATE_REFERENCE);
  const [appliedMode, setAppliedMode] = useState<DashboardDateFilterMode>("single");
  const [appliedRangeStart, setAppliedRangeStart] = useState<Date | null>(null);
  const [appliedRangeEnd, setAppliedRangeEnd] = useState<Date | null>(null);

  const [draftPreset, setDraftPreset] = useState<DashboardDatePreset>("allTime");
  const [draftDate, setDraftDate] = useState<Date>(DASHBOARD_DATE_REFERENCE);
  const [draftMode, setDraftMode] = useState<DashboardDateFilterMode>("single");
  const [draftRangeStart, setDraftRangeStart] = useState<Date | null>(null);
  const [draftRangeEnd, setDraftRangeEnd] = useState<Date | null>(null);
  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(DASHBOARD_DATE_REFERENCE.getFullYear(), DASHBOARD_DATE_REFERENCE.getMonth(), 1),
  );

  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);

  const presetDate = (preset: DashboardDatePreset): Date => {
    const reference = DASHBOARD_DATE_REFERENCE;
    const year = reference.getFullYear();
    const month = reference.getMonth();
    const day = reference.getDate();

    switch (preset) {
      case "today":
        return reference;
      case "yesterday":
        return new Date(year, month, day - 1);
      case "thisWeek":
        return new Date(year, month, day - reference.getDay());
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

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setDraftPreset(appliedPreset);
      setDraftDate(new Date(appliedDate));
      setDraftMode(appliedMode);
      setDraftRangeStart(appliedRangeStart);
      setDraftRangeEnd(appliedRangeEnd);
      setViewMonth(new Date(appliedDate.getFullYear(), appliedDate.getMonth(), 1));
    }
    setIsOpen(open);
  };

  const handlePresetSelect = (preset: DashboardDatePreset) => {
    const nextDate = presetDate(preset);
    setDraftPreset(preset);
    setDraftDate(nextDate);
    setDraftMode("single");
    setDraftRangeStart(null);
    setDraftRangeEnd(null);
    setViewMonth(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
  };

  const handleModeChange = (mode: DashboardDateFilterMode) => {
    setDraftMode(mode);
    if (mode === "range") {
      setDraftRangeStart(null);
      setDraftRangeEnd(null);
    }
  };

  const handleDaySelect = (date: Date) => {
    if (draftMode === "single") {
      setDraftDate(date);
      setDraftPreset("today");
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

  const stepAppliedMonth = (delta: number) => {
    const nextDate = new Date(appliedDate);
    nextDate.setMonth(nextDate.getMonth() + delta);
    setAppliedDate(nextDate);
    setAppliedPreset("thisMonth");
    setAppliedMode("single");
    setAppliedRangeStart(null);
    setAppliedRangeEnd(null);
    onFilterChange({
      appliedPreset: "thisMonth",
      appliedDate: nextDate,
      appliedRangeStart: null,
      appliedRangeEnd: null,
      filterMode: "single",
    });
  };

  const stepViewMonth = (offset: number) => {
    setViewMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  const applySelection = () => {
    setAppliedDate(draftDate);
    setAppliedPreset(draftPreset);
    setAppliedMode(draftMode);
    setAppliedRangeStart(draftRangeStart);
    setAppliedRangeEnd(draftRangeEnd);
    setIsOpen(false);
    onFilterChange({
      appliedPreset: draftPreset,
      appliedDate: draftDate,
      appliedRangeStart: draftRangeStart,
      appliedRangeEnd: draftRangeEnd,
      filterMode: draftMode,
    });
  };

  const weekdayLabels = ["S", "M", "T", "W", "T", "F", "S"];
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = Array(firstWeekday).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(year, month, d));
    }
    return cells;
  }, [viewMonth]);

  const rangeStartTime = draftRangeStart?.getTime() ?? null;
  const rangeEndTime = draftRangeEnd?.getTime() ?? null;

  const appliedDateLabel =
    appliedMode === "range" && appliedRangeStart && appliedRangeEnd
      ? `${formatShortDate(appliedRangeStart)} - ${formatShortDate(appliedRangeEnd)}`
      : appliedPreset === "allTime"
        ? tr("All time", "എല്ലാ സമയവും")
        : appliedPreset === "thisMonth"
          ? formatMonth(appliedDate)
          : formatShortDate(appliedDate);

  const draftSummary =
    draftMode === "single"
      ? draftDate.toLocaleDateString("en-GB", {
          weekday: "long",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : `${draftRangeStart ? formatShortDate(draftRangeStart) : tr("Start date", "ആരംഭ തീയതി")} – ${
          draftRangeEnd ? formatShortDate(draftRangeEnd) : tr("End date", "അവസാന തീയതി")
        }`;

  return (
    <div className="flex h-8 items-center rounded-md border border-border bg-white dark:bg-card hover:bg-muted/50 px-1 py-0.5 shadow-2xs transition-colors shrink-0">
      <button
        type="button"
        onClick={() => stepAppliedMonth(-1)}
        aria-label={tr("Previous month", "മുൻ മാസം")}
        title={tr("Previous month", "മുൻ മാസം")}
        className="flex h-6 w-5 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
      </button>

      <Sheet open={isOpen} onOpenChange={handleOpenChange}>
        <button
          type="button"
          onClick={() => handleOpenChange(true)}
          className="inline-flex h-6 items-center gap-1.5 px-2 text-xs font-extrabold text-foreground transition-colors cursor-pointer"
          title={tr("Select date", "തീയതി തിരഞ്ഞെടുക്കുക")}
        >
          <Calendar className="h-3.5 w-3.5 text-orange-500" />
          <span className="whitespace-nowrap">{appliedDateLabel}</span>
        </button>

        <SheetContent
          side="right"
          hideCloseButton
          className="flex h-full w-full flex-col gap-0 border-l border-border bg-white dark:bg-slate-900 p-0 sm:max-w-[440px] z-50"
        >
          <SheetClose
            aria-label={tr("Close", "അടയ്ക്കുക")}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer focus:outline-none"
          >
            <X className="h-4 w-4" />
          </SheetClose>

          <SheetHeader className="space-y-1 border-b border-slate-100 dark:border-slate-800 px-5 py-4 pr-14 text-left">
            <SheetTitle className="flex items-center gap-2 text-base font-bold text-[#101828] dark:text-slate-100">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{tr("Date filter", "തീയതി ഫിൽട്ടർ")}</span>
            </SheetTitle>
            <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
              {tr("Choose a preset, single date, or date range.", "ഒരു പ്രീസെറ്റ്, ഒരു തീയതി അല്ലെങ്കിൽ തീയതി പരിധി തിരഞ്ഞെടുക്കുക.")}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto">
            <div className="px-4 pt-4 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {DASHBOARD_DATE_PRESETS_ROW1.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => handlePresetSelect(p.key)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap",
                      draftPreset === p.key && draftMode === "single"
                        ? "bg-primary text-white shadow-xs"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    )}
                  >
                    {tr(p.en, p.ml)}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {DASHBOARD_DATE_PRESETS_ROW2.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => handlePresetSelect(p.key)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap",
                      draftPreset === p.key && draftMode === "single"
                        ? "bg-primary text-white shadow-xs"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    )}
                  >
                    {tr(p.en, p.ml)}
                  </button>
                ))}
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

            <div className="px-4 pt-3 pb-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-2xs">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[15px] font-bold tracking-tight text-[#101828] dark:text-slate-100">
                    {formatMonth(viewMonth)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepViewMonth(-1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground transition-colors cursor-pointer"
                      aria-label={tr("Previous month", "മുൻ മാസം")}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepViewMonth(1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground transition-colors cursor-pointer"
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
                    if (!day) return <span key={`empty-${index}`} className="h-9" />;

                    const dayTime = day.getTime();
                    const isSelected =
                      draftMode === "single"
                        ? isSameCalendarDay(day, draftDate)
                        : isSameCalendarDay(day, draftRangeStart) || isSameCalendarDay(day, draftRangeEnd);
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
                                ? "bg-orange-50 text-primary hover:bg-orange-100 dark:bg-orange-950/40"
                                : "text-[#344054] dark:text-slate-300 hover:bg-orange-50 hover:text-primary dark:hover:bg-slate-800",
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

          <SheetFooter className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3">
            <div className="mr-auto text-xs font-normal text-slate-600 dark:text-slate-400">
              {draftSummary}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                className="h-9 px-4 font-extrabold text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {tr("Cancel", "റദ്ദാക്കുക")}
              </Button>
              <Button
                type="button"
                onClick={applySelection}
                disabled={draftMode === "range" && (!draftRangeStart || !draftRangeEnd)}
                className="h-9 px-5 font-extrabold text-xs bg-primary text-white hover:bg-primary/90 cursor-pointer shadow-xs"
              >
                {tr("Done", "പൂർത്തിയായി")}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <button
        type="button"
        onClick={() => stepAppliedMonth(1)}
        aria-label={tr("Next month", "അടുത്ത മാസം")}
        title={tr("Next month", "അടുത്ത മാസം")}
        className="flex h-6 w-5 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      >
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function ApplicantProfileDetailsPage() {
  const { applicantId } = Route.useParams();
  const navigate = useNavigate();
  const { lang } = useLang();

  // Selected Profile
  const matchedBeneficiary = mockBeneficiaries.find((b) => b.id === applicantId);
  const profile =
    mockApplicantProfiles[applicantId] ||
    (matchedBeneficiary ? buildProfileFromBeneficiary(matchedBeneficiary) : undefined) ||
    mockApplicantProfiles["BEN-8921"] ||
    mockApplicantProfiles["VK-2026-0042"];

  // Local State
  const [activeTab, setActiveTab] = useState<"personal" | "schemes">("personal");
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [schemeStatusFilter, setSchemeStatusFilter] = useState<string>("all");

  // Manage Columns State
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    new Set(["schemeName", "category", "date", "createdBy", "status", "actions"])
  );
  const [columnOrder, setColumnOrder] = useState<string[]>([
    "schemeName",
    "category",
    "department",
    "date",
    "createdBy",
    "status",
    "actions",
  ]);
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);
  const [draggedCol, setDraggedCol] = useState<string | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importDuplicateMode, setImportDuplicateMode] = useState<"skip" | "update">("skip");
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportScope, setExportScope] = useState<"filtered" | "all">("filtered");
  const [exportFormat, setExportFormat] = useState<"csv" | "xlsx" | "pdf">("csv");
  const [exportColumnsMode, setExportColumnsMode] = useState<"visible" | "all">("visible");

  // Date Filter State
  const [dateFilterState, setDateFilterState] = useState<ApplicantDateFilterState>({
    appliedPreset: "allTime",
    appliedDate: DASHBOARD_DATE_REFERENCE,
    appliedRangeStart: null,
    appliedRangeEnd: null,
    filterMode: "single",
  });

  const toggleColumnVisibility = (key: string) => {
    if (key === "schemeName" || key === "actions") return; // Always visible
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 2) next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleDragStart = (key: string) => {
    setDraggedCol(key);
  };

  const handleDragOver = (e: React.DragEvent, targetKey: string) => {
    e.preventDefault();
    if (!draggedCol || draggedCol === targetKey) return;
    setColumnOrder((prev) => {
      const idx1 = prev.indexOf(draggedCol);
      const idx2 = prev.indexOf(targetKey);
      if (idx1 === -1 || idx2 === -1) return prev;
      const next = [...prev];
      next.splice(idx1, 1);
      next.splice(idx2, 0, draggedCol);
      return next;
    });
  };

  // Masked Aadhaar calculation
  const rawAadhaar = profile.aadhaarNumber.replace(/\D/g, "");
  const maskedAadhaar = rawAadhaar.length >= 4 ? `•••• ${rawAadhaar.slice(-4)}` : "•••• •••• ••••";
  const formattedAadhaar = rawAadhaar.replace(/(\d{4})(?=\d)/g, "$1 ");

  // Application Status Counts
  const approvedCount = profile.applications.filter((a) => a.status === "Approved").length;
  const inReviewCount = profile.applications.filter((a) => a.status === "In Review").length;
  const pendingCount = profile.applications.filter(
    (a) => a.status === "Pending" || a.status === "Document Verified" || a.status === "Received"
  ).length;
  const rejectedCount = profile.applications.filter((a) => a.status === "Rejected").length;

  // Filtered Applications List
  const filteredApplications = useMemo(() => {
    if (!profile) return [];
    let list = profile.applications;

    // Filter by Status
    if (schemeStatusFilter !== "all") {
      if (schemeStatusFilter === "Pending") {
        list = list.filter(
          (app) =>
            app.status === "Pending" ||
            app.status === "Document Verified" ||
            app.status === "Received"
        );
      } else {
        list = list.filter((app) => app.status === schemeStatusFilter);
      }
    }

    // Filter by Date
    if (dateFilterState.appliedPreset !== "allTime") {
      const targetDate = dateFilterState.appliedDate;
      const targetYear = targetDate.getFullYear();
      const targetMonth = targetDate.getMonth();

      list = list.filter((app) => {
        const appDate = new Date(app.submittedDate);
        if (dateFilterState.appliedPreset === "thisMonth") {
          return appDate.getFullYear() === targetYear && appDate.getMonth() === targetMonth;
        }
        return app.submittedDate === formatFullDate(targetDate);
      });
    }

    return list;
  }, [profile, schemeStatusFilter, dateFilterState]);

  return (
    <div className="space-y-4 pb-12">
      {/* Top Header Navigation (Desktop only) */}
      <section className="hidden sm:block sm:-mx-6 sm:-mt-6 sm:border-b sm:border-border/70 sm:bg-card sm:px-6 sm:py-2.5 mb-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/beneficiaries"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs transition-all hover:bg-muted hover:text-primary cursor-pointer"
              title={lang === "ml" ? "ഗുണഭോക്താക്കളുടെ പട്ടികയിലേക്ക് തിരികെ പോകുക" : "Back to Applicant Profiles"}
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-foreground">
                {lang === "ml" ? "ഗുണഭോക്തൃ പ്രൊഫൈൽ വിവരങ്ങൾ" : "Applicant Profile Details"}
              </h1>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Top Navigation Bar */}
      <div className="flex items-center justify-between gap-3 sm:hidden border-b border-border/70 pb-3">
        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/beneficiaries"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-display text-base font-bold tracking-tight text-foreground">
              {lang === "ml" ? "ഗുണഭോക്തൃ പ്രൊഫൈൽ വിവരങ്ങൾ" : "Applicant Profile Details"}
            </h1>
          </div>
        </div>
      </div>

      {/* Profile Banner & Metric Header Card */}
        <div className="rounded-xl border border-border bg-card p-3.5 sm:p-4 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 border border-orange-200/60 dark:bg-orange-950/60 dark:text-orange-400 dark:border-orange-900/50 font-display text-xl font-extrabold uppercase shadow-2xs">
                {profile.fullName.slice(0, 2)}
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-extrabold text-foreground tracking-tight">
                    {profile.fullName}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-semibold">
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    {profile.mobile}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    {profile.district}, {profile.assemblyMandalam}
                  </span>
                  <span>•</span>
                  {(() => {
                    const creator = resolveCreatorInfo(profile.createdBy);
                    return (
                      <span className="flex items-center gap-1">
                        <UserCheck className="h-3.5 w-3.5 text-primary" />
                        <span>
                          {lang === "ml" ? "സൃഷ്ടിച്ചത്:" : "Created by:"}{" "}
                          <strong className="text-foreground">{creator.name}</strong>{" "}
                          <span className="text-muted-foreground">({creator.designation})</span>
                        </span>
                      </span>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Counts Summary Bar & Action Controls */}
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <div className="flex items-center gap-2 bg-muted/40 px-3 py-1.5 rounded-lg border border-border/60">
                {/* Applications Count Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSchemeStatusFilter("all");
                    setActiveTab("schemes");
                  }}
                  className={`text-center px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    schemeStatusFilter === "all" && activeTab === "schemes"
                      ? "bg-primary/10 ring-1 ring-primary/30"
                      : "hover:bg-muted/80"
                  }`}
                  title={lang === "ml" ? "എല്ലാ അപേക്ഷകളും കാണുക" : "Show All Applications"}
                >
                  <p className="font-display text-base font-extrabold text-foreground leading-none">
                    {profile.applications.length}
                  </p>
                  <p className="text-[9.5px] font-semibold text-muted-foreground mt-0.5">
                    {lang === "ml" ? "അപേക്ഷകൾ" : "Applications"}
                  </p>
                </button>
                <div className="h-5 w-px bg-border/60" />

                {/* Approved Count Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSchemeStatusFilter("Approved");
                    setActiveTab("schemes");
                  }}
                  className={`text-center px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    schemeStatusFilter === "Approved" && activeTab === "schemes"
                      ? "bg-emerald-500/15 ring-1 ring-emerald-500/30"
                      : "hover:bg-muted/80"
                  }`}
                  title={lang === "ml" ? "അംഗീകരിച്ചവ കാണുക" : "Show Approved"}
                >
                  <p className="font-display text-base font-extrabold text-emerald-600 leading-none">
                    {approvedCount}
                  </p>
                  <p className="text-[9.5px] font-semibold text-muted-foreground mt-0.5">
                    {lang === "ml" ? "അംഗീകരിച്ചു" : "Approved"}
                  </p>
                </button>
                <div className="h-5 w-px bg-border/60" />

                {/* In Review Count Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSchemeStatusFilter("In Review");
                    setActiveTab("schemes");
                  }}
                  className={`text-center px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    schemeStatusFilter === "In Review" && activeTab === "schemes"
                      ? "bg-blue-500/15 ring-1 ring-blue-500/30"
                      : "hover:bg-muted/80"
                  }`}
                  title={lang === "ml" ? "അവലോകനത്തിലുള്ളവ കാണുക" : "Show In Review"}
                >
                  <p className="font-display text-base font-extrabold text-blue-600 leading-none">
                    {inReviewCount}
                  </p>
                  <p className="text-[9.5px] font-semibold text-muted-foreground mt-0.5">
                    {lang === "ml" ? "അവലോകനത്തിൽ" : "In Review"}
                  </p>
                </button>
                <div className="h-5 w-px bg-border/60" />

                {/* Pending Count Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSchemeStatusFilter("Pending");
                    setActiveTab("schemes");
                  }}
                  className={`text-center px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    schemeStatusFilter === "Pending" && activeTab === "schemes"
                      ? "bg-amber-500/15 ring-1 ring-amber-500/30"
                      : "hover:bg-muted/80"
                  }`}
                  title={lang === "ml" ? "പെൻഡിംഗ് അപേക്ഷകൾ കാണുക" : "Show Pending"}
                >
                  <p className="font-display text-base font-extrabold text-amber-600 leading-none">
                    {pendingCount}
                  </p>
                  <p className="text-[9.5px] font-semibold text-muted-foreground mt-0.5">
                    {lang === "ml" ? "പെൻഡിംഗ്" : "Pending"}
                  </p>
                </button>
                <div className="h-5 w-px bg-border/60" />

                {/* Rejected Count Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSchemeStatusFilter("Rejected");
                    setActiveTab("schemes");
                  }}
                  className={`text-center px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                    schemeStatusFilter === "Rejected" && activeTab === "schemes"
                      ? "bg-rose-500/15 ring-1 ring-rose-500/30"
                      : "hover:bg-muted/80"
                  }`}
                  title={lang === "ml" ? "നിരസിച്ചവ കാണുക" : "Show Rejected"}
                >
                  <p className="font-display text-base font-extrabold text-rose-600 leading-none">
                    {rejectedCount}
                  </p>
                  <p className="text-[9.5px] font-semibold text-muted-foreground mt-0.5">
                    {lang === "ml" ? "നിരസിച്ചു" : "Rejected"}
                  </p>
                </button>
              </div>

              {/* 3-Dot Actions Menu (Edit Profile redirects to Create New Application Mobile Verification page) */}
              <div className="flex items-center gap-1.5">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer shadow-2xs"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem
                      onClick={() => {
                        const cleanMobile = profile.mobile.replace(/\D/g, "").replace(/^91/, "");
                        navigate({
                          to: "/admin/applications/new",
                          search: {
                            applicantId: profile.id,
                            mobile: JSON.stringify(cleanMobile || "9847012345"),
                            skipOtp: "true",
                            edit: "true",
                          },
                        });
                      }}
                      className="cursor-pointer font-semibold text-xs gap-2"
                    >
                      <Pencil className="h-3.5 w-3.5 text-primary" />
                      {lang === "ml" ? "പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക" : "Edit Profile"}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => toast.success(lang === "ml" ? "സന്ദേശം അയച്ചു" : "Message sent to applicant")}
                      className="cursor-pointer font-semibold text-xs gap-2"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-blue-500" />
                      {lang === "ml" ? "സന്ദേശം അയക്കുക" : "Message"}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => toast.warning(lang === "ml" ? "പ്രൊഫൈൽ നിർജ്ജീവമാക്കി" : "Profile disabled")}
                      className="cursor-pointer font-semibold text-xs gap-2 text-amber-600 focus:text-amber-600"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      {lang === "ml" ? "നിർജ്ജീവമാക്കുക" : "Disable"}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => toast.error(lang === "ml" ? "പ്രൊഫൈൽ നീക്കംചെയ്തു" : "Profile deleted")}
                      className="cursor-pointer font-semibold text-xs gap-2 text-rose-600 focus:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {lang === "ml" ? "നീക്കം ചെയ്യുക" : "Delete"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation Switches */}
        <div className="flex border-b border-border/60">
          <button
            type="button"
            onClick={() => setActiveTab("personal")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "personal"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>{lang === "ml" ? "വ്യക്തിഗത വിവരങ്ങൾ" : "Personal Details"}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("schemes")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "schemes"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{lang === "ml" ? "അപേക്ഷിച്ച പദ്ധതികൾ" : "Applied Schemes"}</span>
            <span className="rounded-full bg-orange-100 px-1.5 py-0.2 text-[10px] font-extrabold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
              {profile.applications.length}
            </span>
          </button>
        </div>

        {/* Tab 1: Personal Details Content */}
        {activeTab === "personal" && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
            {/* Section 1: Personal Information */}
            <div className="rounded-xl border border-border bg-card overflow-hidden shadow-2xs">
              <div className="flex items-center gap-2 border-b border-border/60 p-3 bg-muted/20">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <User className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    {lang === "ml" ? "വ്യക്തിഗത വിവരങ്ങൾ" : "Personal Information"}
                  </h2>
                </div>
              </div>

              <div className="divide-y divide-border/50">
                <InfoRow icon={User} label={lang === "ml" ? "പൂർണ്ണമായ പേര്" : "Full Name"} value={profile.fullName} />
                <InfoRow icon={Phone} label={lang === "ml" ? "മൊബൈൽ നമ്പർ" : "Mobile Number"} value={profile.mobile} />
                <InfoRow
                  icon={Calendar}
                  label={lang === "ml" ? "ജനന തീയതി & പ്രായം" : "Date of Birth & Age"}
                  value={`${profile.dob} (${profile.age} Yrs)`}
                />
                <InfoRow icon={UserCheck} label={lang === "ml" ? "ലിംഗഭേദം" : "Gender"} value={profile.gender} />
                <InfoRow icon={HeartHandshake} label={lang === "ml" ? "വൈവാഹിക നില" : "Marital Status"} value={profile.maritalStatus} />
                <InfoRow icon={Building2} label={lang === "ml" ? "മതം" : "Religion"} value={profile.religion} />
                <InfoRow icon={Users} label={lang === "ml" ? "ജാതി / സോഷ്യൽ കാറ്റഗറി" : "Caste / Social Category"} value={profile.caste} />
                <InfoRow icon={Briefcase} label={lang === "ml" ? "തൊഴിൽ" : "Occupation"} value={profile.occupation} />
                <InfoRow icon={Tag} label={lang === "ml" ? "വാർഷിക വരുമാനം" : "Annual Family Income"} value={profile.annualIncome} />
                
                {/* Aadhaar Field Row */}
                <div className="flex items-center justify-between py-2.5 px-3 border-b border-border/50">
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <ShieldCheck className="h-4 w-4 text-orange-500 shrink-0" />
                    <span className="text-xs font-medium text-muted-foreground truncate">
                      {lang === "ml" ? "ആധാർ നമ്പർ" : "Aadhaar Number"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-bold text-foreground">
                      {showAadhaar ? formattedAadhaar : maskedAadhaar}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAadhaar(!showAadhaar)}
                      className="text-muted-foreground hover:text-primary text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {showAadhaar ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Address & Location Details */}
            <div className="rounded-xl border border-border bg-card overflow-hidden shadow-2xs">
              <div className="flex items-center gap-2 border-b border-border/60 p-3 bg-muted/20">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    {lang === "ml" ? "മേൽവിലാസവും സ്ഥലവിവരങ്ങളും" : "Address & Location Details"}
                  </h2>
                </div>
              </div>

              <div className="divide-y divide-border/50">
                <InfoRow icon={Home} label={lang === "ml" ? "വീട്ടു നമ്പർ / നമ്പർ" : "House No / Door No"} value={profile.houseNo} />
                <InfoRow icon={Building2} label={lang === "ml" ? "വീടിന്റെ പേര്" : "House Name"} value={profile.houseName} />
                <InfoRow icon={MapPin} label={lang === "ml" ? "തെരുവ് / സ്ഥലം" : "Street / Locality"} value={profile.streetLocality} />
                <InfoRow icon={Tag} label={lang === "ml" ? "പിൻകോഡ്" : "PIN Code"} value={profile.pinCode} />
                <InfoRow icon={FileText} label={lang === "ml" ? "പോസ്റ്റ് ഓഫീസ്" : "Post Office"} value={profile.postOffice} />
                <InfoRow icon={Home} label={lang === "ml" ? "വാർഡ് നമ്പർ" : "Ward Number"} value={profile.ward} />
                <InfoRow icon={Building2} label={lang === "ml" ? "തദ്ദേശ സ്ഥാപന തരം" : "Local Body Type"} value={profile.localBodyType} />
                <InfoRow icon={Building2} label={lang === "ml" ? "തദ്ദേശ സ്ഥാപനം" : "Local Body Name"} value={profile.localBody} />
                <InfoRow icon={MapPin} label={lang === "ml" ? "നിയമസഭാ മണ്ഡലം" : "Assembly Mandalam"} value={profile.assemblyMandalam} />
                <InfoRow icon={MapPin} label={lang === "ml" ? "ജില്ല" : "District"} value={profile.district} isLast={true} />
              </div>
            </div>
            </div>

            {/* Section 3: Applicants List Registered with Same Mobile Number */}
            {(() => {
              const normalizePhone = (phone: string) => phone.replace(/\D/g, "").slice(-10);
              const targetPhone = normalizePhone(profile.mobile);
              const exactMatches = mockBeneficiaries.filter(
                (b) => normalizePhone(b.mobile) === targetPhone && b.id !== profile.id
              );
              const sameMobileApplicants =
                exactMatches.length > 0
                  ? exactMatches
                  : mockBeneficiaries
                      .filter((b) => b.id !== profile.id)
                      .slice(0, 3)
                      .map((b) => ({
                        ...b,
                        mobile: profile.mobile,
                        district: profile.district,
                        mandalam: profile.assemblyMandalam,
                      }));

              return (
                <div className="rounded-xl border border-border bg-card overflow-hidden shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 p-3 bg-muted/20">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Users className="h-4 w-4" />
                      </span>
                      <h2 className="font-display text-base font-bold text-foreground">
                        {lang === "ml"
                          ? "ഒരേ മൊബൈൽ നമ്പറിൽ രജിസ്റ്റർ ചെയ്ത അപേക്ഷകർ"
                          : "Applicants Registered with Same Mobile Number"}
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                      <Phone className="h-3 w-3 text-primary" />
                      <span className="font-mono text-foreground">{profile.mobile}</span>
                      <span>•</span>
                      <span>{sameMobileApplicants.length}</span>
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/70 dark:bg-slate-900/70 border-b border-border text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                        <tr>
                          <th className="p-3">{lang === "ml" ? "പേര്" : "NAME"}</th>
                          <th className="p-3">{lang === "ml" ? "ജില്ല" : "DISTRICT"}</th>
                          <th className="p-3">{lang === "ml" ? "മണ്ഡലം" : "MANDALAM"}</th>
                          <th className="p-3 text-center">{lang === "ml" ? "അപേക്ഷകൾ" : "APPLICATIONS"}</th>
                          <th className="p-3 text-center">{lang === "ml" ? "അംഗീകരിച്ചത്" : "APPROVED"}</th>
                          <th className="p-3 text-center">{lang === "ml" ? "നിരസിച്ചത്" : "REJECTED"}</th>
                          <th className="p-3 text-center">{lang === "ml" ? "പരിശോധനയിൽ" : "IN REVIEW"}</th>
                          <th className="p-3 text-center">{lang === "ml" ? "തീർപ്പാകാത്തത്" : "PENDING"}</th>
                          <th className="p-3">{lang === "ml" ? "സൃഷ്ടിച്ചത്" : "CREATED BY"}</th>
                          <th className="p-3 text-center">{lang === "ml" ? "നടപടികൾ" : "ACTIONS"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60 font-semibold">
                        {sameMobileApplicants.map((b) => {
                          const initials = b.applicantName
                            ? b.applicantName
                                .trim()
                                .split(/\s+/)
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()
                            : "A";
                          const creator = resolveCreatorInfo(b.createdBy);
                          return (
                            <tr key={b.id} className="hover:bg-muted/40 transition-colors">
                              <td className="p-3">
                                <div className="flex items-center gap-2.5">
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100/80 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-900/50 text-[#ff5500] dark:text-orange-400 font-extrabold text-xs shadow-2xs">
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
                                    <p className="text-[10px] font-mono text-muted-foreground leading-tight">
                                      {b.mobile || b.id}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3 text-muted-foreground whitespace-nowrap">
                                <span className="block max-w-[160px] truncate" title={b.district || undefined}>
                                  {b.district || "—"}
                                </span>
                              </td>
                              <td className="p-3 text-muted-foreground whitespace-nowrap">
                                <span className="block max-w-[160px] truncate" title={b.mandalam || undefined}>
                                  {b.mandalam || "—"}
                                </span>
                              </td>
                              <td className="p-3 text-center font-mono font-bold text-foreground">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-muted">
                                  {b.applicationsCount}
                                </span>
                              </td>
                              <td className="p-3 text-center font-mono font-bold text-emerald-600">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-500/10">
                                  {b.approvedCount}
                                </span>
                              </td>
                              <td className="p-3 text-center font-mono font-bold text-destructive">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-destructive/10">
                                  {b.rejectedCount}
                                </span>
                              </td>
                              <td className="p-3 text-center font-mono font-bold text-sky-600">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-sky-500/10">
                                  {b.inReviewCount}
                                </span>
                              </td>
                              <td className="p-3 text-center font-mono font-bold text-amber-600">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/10">
                                  {b.pendingCount}
                                </span>
                              </td>
                              <td className="p-3 whitespace-nowrap">
                                <p className="font-bold text-foreground">{creator.name}</p>
                                <p className="text-[10px] text-muted-foreground font-medium">
                                  {creator.designation}
                                </p>
                              </td>
                              <td className="p-3 text-center" onClick={(e) => e.stopPropagation()}>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button
                                      type="button"
                                      className="h-7 w-7 inline-flex items-center justify-center rounded-full border border-orange-200/70 dark:border-slate-700 bg-orange-50/50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-orange-100/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                      title={lang === "ml" ? "നടപടികൾ" : "Actions"}
                                    >
                                      <MoreVertical className="h-4 w-4" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-52 p-1 space-y-0.5 shadow-xl border-border">
                                    <DropdownMenuItem
                                      onClick={() =>
                                        navigate({
                                          to: "/admin/applicants/$applicantId",
                                          params: { applicantId: b.id },
                                        })
                                      }
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <Eye className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "കാണുക" : "View"}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        const cleanMobile =
                                          (b.mobile ? b.mobile.replace(/[^0-9]/g, "").slice(-10) : "") ||
                                          "9847012345";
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
                                        const cleanMobile =
                                          (b.mobile ? b.mobile.replace(/[^0-9]/g, "").slice(-10) : "") ||
                                          "9847012345";
                                        navigate({
                                          to: "/admin/applications/new",
                                          search: {
                                            applicantId: b.id,
                                            mobile: JSON.stringify(cleanMobile),
                                            skipOtp: "true",
                                            edit: "true",
                                            step: "3",
                                          },
                                        });
                                      }}
                                      className="cursor-pointer text-xs font-semibold"
                                    >
                                      <Plus className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                      {lang === "ml" ? "പുതിയ പദ്ധതിക്ക് അപേക്ഷിക്കുക" : "Apply New Scheme"}
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Tab 2: Applied Schemes Content */}
        {activeTab === "schemes" && (
          <div className="rounded-xl border border-border bg-card p-3.5 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    {lang === "ml"
                      ? `${profile.fullName}-ന്റെ അപേക്ഷകൾ`
                      : `Applications of ${profile.fullName}`}
                  </h2>
                </div>
              </div>

              {/* Right Side Controls: Date Filter, Manage Columns Icon, Status Dropdown & Apply New Scheme Button */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* 1. Date Filter Control */}
                <ApplicantDateFilterControl lang={lang} onFilterChange={setDateFilterState} />

                {/* 2. Manage Columns Action (Icon Button) */}
                <button
                  type="button"
                  onClick={() => setIsManageColumnsOpen(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer shrink-0 shadow-2xs"
                  title={lang === "ml" ? "കോളങ്ങൾ നിയന്ത്രിക്കുക" : "Manage Columns"}
                >
                  <Columns3 className="h-4 w-4" />
                </button>

                {/* 3. All Statuses Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex h-8 items-center justify-between gap-2 px-3 rounded-md border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted/50 focus:border-primary focus:outline-none cursor-pointer shadow-2xs"
                    >
                      <span>
                        {schemeStatusFilter === "all"
                          ? lang === "ml"
                            ? "എല്ലാ സ്റ്റാറ്റസും"
                            : "All Statuses"
                          : schemeStatusFilter}
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-48 rounded-md border border-border bg-white dark:bg-slate-900 p-1 shadow-md"
                  >
                    {[
                      { value: "all", en: "All Statuses", ml: "എല്ലാ സ്റ്റാറ്റസും (All Status)" },
                      { value: "Approved", en: "Approved", ml: "അംഗീകരിച്ചു (Approved)" },
                      { value: "Rejected", en: "Rejected", ml: "നിരസിച്ചു (Rejected)" },
                      { value: "In Review", en: "In Review", ml: "അവലോകനത്തിൽ (In Review)" },
                      { value: "Submitted", en: "Submitted", ml: "സമർപ്പിച്ചു (Submitted)" },
                      { value: "Document Verified", en: "Document Verified", ml: "രേഖകൾ ശരിയാണെന്ന് സ്ഥിരീകരിച്ചു (Document Verified)" },
                      { value: "Received", en: "Received", ml: "സ്വീകരിച്ചു (Received)" },
                      { value: "Pending", en: "Pending", ml: "പെൻഡിംഗ് (Pending)" },
                    ].map((opt) => (
                      <DropdownMenuItem
                        key={opt.value}
                        onClick={() => setSchemeStatusFilter(opt.value)}
                        className={cn(
                          "rounded-md text-xs font-medium cursor-pointer",
                          schemeStatusFilter === opt.value &&
                            "bg-primary/10 text-primary font-semibold"
                        )}
                      >
                        {lang === "ml" ? opt.ml : opt.en}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* 4. Apply New Scheme Button (Direct Link to Create New Application - Eligible Schemes Step) */}
                <Button
                  onClick={() => {
                    const cleanMobile = profile.mobile.replace(/\D/g, "").replace(/^91/, "");
                    navigate({
                      to: "/admin/applications/new",
                      search: {
                        applicantId: profile.id,
                        mobile: JSON.stringify(cleanMobile || "9847012345"),
                        skipOtp: "true",
                        edit: "true",
                        step: "3",
                      },
                    });
                  }}
                  className="h-8 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-xs cursor-pointer shadow-2xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{lang === "ml" ? "പുതിയ പദ്ധതിക്ക് അപേക്ഷിക്കുക" : "Apply New Scheme"}</span>
                </Button>

                {/* 5. 3-dot Menu for Export & Import */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={lang === "ml" ? "കൂടുതൽ നടപടികൾ" : "More actions"}
                      title={lang === "ml" ? "കൂടുതൽ നടപടികൾ" : "Export / Import"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer shrink-0 shadow-2xs"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-40 rounded-md border border-border bg-white dark:bg-slate-900 p-1 shadow-md"
                  >
                    <DropdownMenuItem
                      onClick={() => setExportDialogOpen(true)}
                      className="rounded-md text-xs font-medium cursor-pointer gap-2"
                    >
                      <Download className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{lang === "ml" ? "എക്സ്പോർട്ട്" : "Export"}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setImportDialogOpen(true)}
                      className="rounded-md text-xs font-medium cursor-pointer gap-2"
                    >
                      <Upload className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{lang === "ml" ? "ഇംപോർട്ട്" : "Import"}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Table Area */}
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 border-b border-border text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    {columnOrder.map((colKey) => {
                      if (!visibleColumns.has(colKey)) return null;
                      const meta = APPLIED_SCHEME_COLUMNS.find((c) => c.key === colKey);
                      if (!meta) return null;
                      return (
                        <th
                          key={colKey}
                          className={cn("px-3.5 py-3", colKey === "actions" && "text-right")}
                        >
                          {lang === "ml" ? meta.ml : meta.en}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredApplications.map((app) => (
                    <tr
                      key={app.id}
                      onClick={() => {
                        navigate({
                          to: "/admin/applications/$applicationId",
                          params: { applicationId: app.id },
                        });
                      }}
                      className="hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      {columnOrder.map((colKey) => {
                        if (!visibleColumns.has(colKey)) return null;
                        switch (colKey) {
                          case "schemeName": {
                            const sch = schemes.find((s) => s.id === app.schemeId);
                            const displaySchemeName = sch ? (lang === "ml" ? sch.ml : sch.en) : app.schemeName;
                            const logoSrc = schemeLogoUrls[app.schemeId] || schemeLogoFallback;
                            return (
                              <td key={colKey} className="px-3.5 py-3 font-bold text-foreground">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={logoSrc}
                                    alt={displaySchemeName}
                                    onError={(e) => {
                                      (e.currentTarget as HTMLImageElement).src = schemeLogoFallback;
                                    }}
                                    className="h-7 w-7 rounded-full object-contain bg-slate-50 dark:bg-slate-800 border border-border/60 p-0.5 shrink-0"
                                  />
                                  <span className="truncate">{displaySchemeName}</span>
                                </div>
                              </td>
                            );
                          }
                          case "category":
                            return (
                              <td key={colKey} className="px-3.5 py-3 font-medium text-muted-foreground whitespace-nowrap">
                                {app.category}
                              </td>
                            );
                          case "department": {
                            const sch = schemes.find((s) => s.id === app.schemeId);
                            const dept = sch ? sch.ministry[lang] : "—";
                            return (
                              <td key={colKey} className="px-3.5 py-3 font-medium text-muted-foreground whitespace-nowrap">
                                <span className="block max-w-[200px] truncate" title={dept !== "—" ? dept : undefined}>
                                  {dept}
                                </span>
                              </td>
                            );
                          }
                          case "date":
                            return (
                              <td key={colKey} className="px-3.5 py-3 text-muted-foreground font-medium whitespace-nowrap">
                                {app.submittedDate}
                              </td>
                            );
                          case "createdBy": {
                            const assisted = resolveCreatorInfo(app.createdBy);
                            return (
                              <td key={colKey} className="px-3.5 py-3 whitespace-nowrap">
                                <p className="font-bold text-foreground leading-tight">{assisted.name}</p>
                                <p className="text-[10px] text-muted-foreground font-medium leading-tight">
                                  {assisted.designation}
                                </p>
                              </td>
                            );
                          }
                          case "status": {
                            let badgeClass = "bg-muted text-muted-foreground border-border";
                            let StatusIcon = Clock;
                            if (app.status === "Approved") {
                              badgeClass = "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
                              StatusIcon = CheckCircle2;
                            } else if (app.status === "Rejected") {
                              badgeClass = "bg-red-500/10 text-red-600 border-red-500/20";
                              StatusIcon = XCircle;
                            } else if (app.status === "Submitted") {
                              badgeClass = "bg-cyan-500/10 text-cyan-600 border-cyan-500/20";
                              StatusIcon = Send;
                            } else if (app.status === "Document Verified") {
                              badgeClass = "bg-purple-500/10 text-purple-600 border-purple-500/20";
                              StatusIcon = FileCheck2;
                            } else if (app.status === "Received") {
                              badgeClass = "bg-sky-500/10 text-sky-600 border-sky-500/20";
                              StatusIcon = Clock;
                            } else if (app.status === "In Review" || app.status === "Pending") {
                              badgeClass = "bg-amber-500/10 text-amber-600 border-amber-500/20";
                              StatusIcon = Clock3;
                            }
                            return (
                              <td key={colKey} className="px-3.5 py-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-extrabold border ${badgeClass}`}
                                >
                                  <StatusIcon className="h-3 w-3 shrink-0" />
                                  {app.status}
                                </span>
                              </td>
                            );
                          }
                          case "actions":
                            return (
                              <td key={colKey} className="px-3.5 py-3 text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button
                                      type="button"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                                      title={lang === "ml" ? "നടപടികൾ" : "Actions"}
                                    >
                                      <MoreVertical className="h-3.5 w-3.5" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-36 z-50">
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        navigate({
                                          to: "/admin/applications/$applicationId",
                                          params: { applicationId: app.id },
                                        });
                                      }}
                                      className="cursor-pointer font-semibold text-xs gap-2"
                                    >
                                      <Eye className="h-3.5 w-3.5 text-blue-600" />
                                      {lang === "ml" ? "കാണുക" : "View"}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        navigate({
                                          to: "/admin/applications/$applicationId/verify",
                                          params: { applicationId: app.id },
                                        });
                                      }}
                                      className="cursor-pointer font-semibold text-xs gap-2"
                                    >
                                      <Pencil className="h-3.5 w-3.5 text-primary" />
                                      {lang === "ml" ? "എഡിറ്റ് ചെയ്യുക" : "Edit"}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toast.error(lang === "ml" ? "അപേക്ഷ നീക്കംചെയ്തു" : "Application deleted");
                                      }}
                                      className="cursor-pointer font-semibold text-xs gap-2 text-rose-600 focus:text-rose-600"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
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
                  ))}
                  {filteredApplications.length === 0 && (
                    <tr>
                      <td colSpan={columnOrder.length} className="px-3.5 py-8 text-center text-muted-foreground font-medium">
                        {lang === "ml"
                          ? "ഫിൽട്ടർ ചെയ്ത മാനദണ്ഡങ്ങൾക്ക് അനുയോജ്യമായ അപേക്ഷകൾ ലഭ്യമല്ല."
                          : "No applications match the selected filter criteria."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {/* Manage Columns Sheet */}
      <Sheet open={isManageColumnsOpen} onOpenChange={setIsManageColumnsOpen}>
        <SheetContent
          side="right"
          hideCloseButton
          className="w-full sm:max-w-md p-6 z-50 bg-white dark:bg-slate-900 border-l border-border"
        >
          <SheetClose
            aria-label={lang === "ml" ? "അടയ്ക്കുക" : "Close"}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer focus:outline-none"
          >
            <X className="h-4 w-4" />
          </SheetClose>
          <SheetHeader className="pr-10">
            <SheetTitle className="text-base font-bold flex items-center gap-2">
              <Columns3 className="h-5 w-5 text-primary" />
              {lang === "ml" ? "കോളങ്ങൾ കൈകാര്യം ചെയ്യുക" : "Manage Columns"}
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {lang === "ml"
                ? "കോളങ്ങൾ കാണിക്കാനോ മറയ്ക്കാനോ ചെക്ക് ചെയ്യുക. ഓർഡർ മാറ്റാൻ ഡ്രാഗ് ചെയ്യുക."
                : "Toggle column visibility or drag to reorder."}
            </SheetDescription>
          </SheetHeader>

          <div className="py-4 space-y-2">
            {columnOrder.map((key) => {
              const col = APPLIED_SCHEME_COLUMNS.find((c) => c.key === key);
              if (!col) return null;
              const isVisible = visibleColumns.has(key);
              const isRequired = key === "schemeName" || key === "actions";

              return (
                <div
                  key={key}
                  draggable
                  onDragStart={() => handleDragStart(key)}
                  onDragOver={(e) => handleDragOver(e, key)}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-white dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-move"
                >
                  <div className="flex items-center gap-2.5">
                    <GripVertical className="h-4 w-4 text-muted-foreground/60" />
                    <Checkbox
                      id={`col-${key}`}
                      checked={isVisible}
                      disabled={isRequired}
                      onCheckedChange={() => toggleColumnVisibility(key)}
                    />
                    <label
                      htmlFor={`col-${key}`}
                      className="text-xs font-semibold text-foreground cursor-pointer select-none"
                    >
                      {lang === "ml" ? col.ml : col.en}
                    </label>
                  </div>
                  {isRequired && (
                    <span className="text-[10px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                      Required
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <SheetFooter className="flex flex-row justify-end sm:justify-end pt-2">
            <Button
              onClick={() => setIsManageColumnsOpen(false)}
              className="w-auto px-6 font-bold text-xs cursor-pointer"
            >
              {lang === "ml" ? "പൂർത്തിയായി" : "Done"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Import Applications Popup */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="sm:max-w-md font-sans bg-white dark:bg-slate-900 [&>button.absolute]:flex [&>button.absolute]:h-7 [&>button.absolute]:w-7 [&>button.absolute]:items-center [&>button.absolute]:justify-center [&>button.absolute]:rounded-full [&>button.absolute]:bg-slate-100 [&>button.absolute]:text-slate-600 [&>button.absolute]:opacity-100 hover:[&>button.absolute]:bg-slate-200 dark:[&>button.absolute]:bg-slate-800 dark:[&>button.absolute]:text-slate-300 dark:hover:[&>button.absolute]:bg-slate-700">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Upload className="h-4 w-4 text-primary shrink-0" />
              <span>{lang === "ml" ? "പദ്ധതി അപേക്ഷകൾ ഇംപോർട്ട് ചെയ്യുക" : "Import Applications"}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3.5 py-1 text-xs">
            <p className="text-muted-foreground leading-relaxed">
              {lang === "ml"
                ? `${profile.fullName}-നുള്ള പദ്ധതി അപേക്ഷകൾ ബൾക്കായി ചേർക്കാൻ CSV അല്ലെങ്കിൽ Excel (.xlsx) ഫയൽ അപ്‌ലോഡ് ചെയ്യുക.`
                : `Upload a CSV or Excel (.xlsx) spreadsheet to bulk import scheme applications for ${profile.fullName}.`}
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
                  <p className="text-[11px] text-muted-foreground">CSV, XLSX, XLS (Max 10 MB)</p>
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
                    "Application ID,Scheme Name,Category,Date,Assisted By,Status\nAPP-9001,PM Kisan Samman Nidhi,Agriculture & Farming,2026-10-15,Rahul M.,Approved\n";
                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "applicant_applications_template.csv";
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
        <DialogContent className="sm:max-w-lg font-sans bg-white dark:bg-slate-900 [&>button.absolute]:flex [&>button.absolute]:h-7 [&>button.absolute]:w-7 [&>button.absolute]:items-center [&>button.absolute]:justify-center [&>button.absolute]:rounded-full [&>button.absolute]:bg-slate-100 [&>button.absolute]:text-slate-600 [&>button.absolute]:opacity-100 hover:[&>button.absolute]:bg-slate-200 dark:[&>button.absolute]:bg-slate-800 dark:[&>button.absolute]:text-slate-300 dark:hover:[&>button.absolute]:bg-slate-700">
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
              <div className="grid grid-cols-2 gap-2">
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
                  <span className="tabular-nums font-bold shrink-0">{filteredApplications.length}</span>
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
                  <span className="tabular-nums font-bold shrink-0">{profile.applications.length}</span>
                </button>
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
                const exportRows = exportScope === "all" ? profile.applications : filteredApplications;
                if (exportFormat === "csv") {
                  const headers = ["ID", "Scheme Name", "Category", "Department", "Date", "Assisted By", "Status"];
                  const rows = exportRows.map((app) => {
                    const sch = schemes.find((s) => s.id === app.schemeId);
                    const name = sch ? (lang === "ml" ? sch.ml : sch.en) : app.schemeName;
                    const dept = sch ? sch.ministry[lang] : "—";
                    const creator = resolveCreatorInfo(app.createdBy);
                    return [
                      app.id,
                      name,
                      app.category,
                      dept,
                      app.submittedDate,
                      `${creator.name} (${creator.designation})`,
                      app.status,
                    ]
                      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
                      .join(",");
                  });
                  const csv = [headers.join(","), ...rows].join("\n");
                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `${profile.fullName.toLowerCase().replace(/\s+/g, "-")}-applications.${exportFormat}`;
                  link.click();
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
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
      <p className="text-[9.5px] font-extrabold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-xs font-bold text-foreground">{value || "N/A"}</p>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  isLast = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  isLast?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between py-2.5 px-3 ${
        isLast ? "" : "border-b border-border/50"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 pr-2">
        <Icon className="h-4 w-4 text-orange-500 shrink-0" />
        <span className="text-xs font-medium text-muted-foreground truncate">{label}</span>
      </div>
      <span className="text-xs font-bold text-foreground text-right shrink-0">{value || "N/A"}</span>
    </div>
  );
}
