import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSearch,
  FileText,
  MapPin,
  MessageCircle,
  MoreVertical,
  Network,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  User,
  UserCheck,
  UserPlus,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/recent-activity")({
  head: () => ({ meta: [{ title: "Recent Activity · Admin" }] }),
  component: RecentActivityPage,
});

type ModuleName =
  | "Applications"
  | "Help Requests"
  | "Applicants"
  | "Beneficiaries"
  | "Documents"
  | "Users & Roles"
  | "Schemes"
  | "Chat & Broadcasts"
  | "Organisational Charts"
  | "Master Data"
  | "System";

type ActionName =
  | "Created"
  | "Updated"
  | "Status Changed"
  | "Assigned"
  | "Verified"
  | "Role Changed"
  | "Activated"
  | "Deactivated"
  | "Broadcast Sent"
  | "Bulk Update"
  | "Deleted"
  | "System";

type ActivityRecord = {
  id: string;
  module: ModuleName;
  action: ActionName;
  shortTitle: string;
  title: string;
  relatedName: string;
  referenceId: string;
  actor: string;
  designation: string;
  orgLevel: "State" | "Region" | "Organisation District" | "Mandalam";
  location: string;
  timestamp: string;
  previousValue?: string;
  updatedValue?: string;
  affectedCount?: number;
  affectedRecords?: string[];
  details: string;
};

type SortOrder = "newest" | "oldest";

const CURRENT_USER = "Jayasurya";
const TODAY_KEY = "2026-12-10";
const YESTERDAY_KEY = "2026-12-09";

const ACTIVITIES: ActivityRecord[] = [
  {
    id: "ACT-1001",
    module: "Applications",
    action: "Verified",
    shortTitle: "Documents Verified",
    title: "Verified documents and updated application status",
    relatedName: "Deepa Nair",
    referenceId: "APP-0004",
    actor: "Sunitha Kumari",
    designation: "Senior Superintendent",
    orgLevel: "Organisation District",
    location: "Thiruvananthapuram City",
    timestamp: "2026-12-10T10:12:00+05:30",
    previousValue: "Pending",
    updatedValue: "Document Verified",
    details: "Aadhaar, income certificate and bank proof were verified successfully.",
  },
  {
    id: "ACT-1002",
    module: "Applications",
    action: "Status Changed",
    shortTitle: "Application Approved",
    title: "Marked PM-KISAN application as beneficiary",
    relatedName: "Ramesh Kumar",
    referenceId: "APP-0001",
    actor: "District Desk",
    designation: "District Helpdesk",
    orgLevel: "Organisation District",
    location: "Kollam East",
    timestamp: "2026-12-10T09:48:00+05:30",
    previousValue: "In Review",
    updatedValue: "Approved",
    details: "Application passed verification and was approved for beneficiary status.",
  },
  {
    id: "ACT-1003",
    module: "Applicants",
    action: "Created",
    shortTitle: "New Applicant Created",
    title: "Created a new applicant profile",
    relatedName: "Anil Kumar",
    referenceId: "BEN-9034",
    actor: "Rahul M.",
    designation: "Booth President",
    orgLevel: "Mandalam",
    location: "Ernakulam City",
    timestamp: "2026-12-10T09:21:00+05:30",
    details: "Applicant profile created with mobile number and address details.",
  },
  {
    id: "ACT-1004",
    module: "Documents",
    action: "Updated",
    shortTitle: "Documents Uploaded",
    title: "Uploaded land records for an application",
    relatedName: "K. Krishnan",
    referenceId: "APP-0018",
    actor: "Nithya S.",
    designation: "Booth Secretary",
    orgLevel: "Mandalam",
    location: "Kollam West",
    timestamp: "2026-12-10T08:57:00+05:30",
    details: "Land ownership documents were uploaded and attached to the application.",
  },
  {
    id: "ACT-1005",
    module: "Help Requests",
    action: "Created",
    shortTitle: "Help Request Converted",
    title: "Converted a help request into two applications",
    relatedName: "Soman P",
    referenceId: "HELP-0088",
    actor: "Anitha K.",
    designation: "Mandalam Secretary",
    orgLevel: "Mandalam",
    location: "Kollam",
    timestamp: "2026-12-09T16:30:00+05:30",
    affectedCount: 2,
    affectedRecords: ["APP-0088", "APP-0089"],
    details: "The help request was converted and both applications were assigned to the district desk.",
  },
  {
    id: "ACT-1006",
    module: "Users & Roles",
    action: "Role Changed",
    shortTitle: "User Role Updated",
    title: "Updated the role assigned to a user",
    relatedName: "Arun A. Kumar",
    referenceId: "USR-GEN-4",
    actor: CURRENT_USER,
    designation: "State Admin",
    orgLevel: "State",
    location: "Kerala State",
    timestamp: "2026-12-09T14:20:00+05:30",
    previousValue: "Sub Admin",
    updatedValue: "Admin",
    details: "Role assignment updated by the state administrator.",
  },
  {
    id: "ACT-1007",
    module: "Chat & Broadcasts",
    action: "Broadcast Sent",
    shortTitle: "Broadcast Message Sent",
    title: "Sent a WhatsApp broadcast to beneficiaries",
    relatedName: "PM-Kisan reminder",
    referenceId: "WC-1042",
    actor: "District Desk",
    designation: "District Helpdesk",
    orgLevel: "Organisation District",
    location: "Thrissur City",
    timestamp: "2026-12-09T11:05:00+05:30",
    affectedCount: 12400,
    affectedRecords: ["12,400 recipients"],
    details: "Broadcast delivered to 12,290 recipients and read by 9,120.",
  },
  {
    id: "ACT-1008",
    module: "Schemes",
    action: "Activated",
    shortTitle: "Scheme Activated",
    title: "Activated a scheme for new applications",
    relatedName: "PM Vishwakarma",
    referenceId: "SCHEME-0014",
    actor: CURRENT_USER,
    designation: "State Admin",
    orgLevel: "State",
    location: "Kerala State",
    timestamp: "2026-12-08T16:42:00+05:30",
    previousValue: "Inactive",
    updatedValue: "Active",
    details: "The scheme is now available to eligible applicants across all districts.",
  },
  {
    id: "ACT-1009",
    module: "Beneficiaries",
    action: "Bulk Update",
    shortTitle: "Bulk Beneficiaries Approved",
    title: "Approved beneficiaries in bulk",
    relatedName: "128 beneficiary records",
    referenceId: "BULK-0047",
    actor: CURRENT_USER,
    designation: "State Admin",
    orgLevel: "State",
    location: "Kerala State",
    timestamp: "2026-12-08T10:15:00+05:30",
    affectedCount: 128,
    affectedRecords: ["BEN-8921", "BEN-8922", "BEN-8925", "BEN-8930", "and 124 more"],
    details: "Bulk approval completed after document verification.",
  },
  {
    id: "ACT-1010",
    module: "Organisational Charts",
    action: "Updated",
    shortTitle: "Organisational Hierarchy Updated",
    title: "Updated the organisational hierarchy",
    relatedName: "Thrissur North",
    referenceId: "ORG-0021",
    actor: "District Lead",
    designation: "District President",
    orgLevel: "Organisation District",
    location: "Thrissur North",
    timestamp: "2026-12-07T17:10:00+05:30",
    details: "Mandalam and booth assignments were updated for the organisational district.",
  },
  {
    id: "ACT-1011",
    module: "Master Data",
    action: "Created",
    shortTitle: "Designation Added",
    title: "Added a new designation to master data",
    relatedName: "Mahila Morcha Secretary",
    referenceId: "DESIG-031",
    actor: "Anitha K.",
    designation: "Mandalam Secretary",
    orgLevel: "State",
    location: "Kerala State",
    timestamp: "2026-12-07T10:35:00+05:30",
    details: "Designation added and made available for user role assignments.",
  },
  {
    id: "ACT-1012",
    module: "System",
    action: "System",
    shortTitle: "Scheduled Backup Completed",
    title: "Completed scheduled data backup",
    relatedName: "Nightly backup",
    referenceId: "SYS-20261207",
    actor: "System",
    designation: "Automated Service",
    orgLevel: "State",
    location: "Kerala State",
    timestamp: "2026-12-07T06:00:00+05:30",
    details: "Database backup completed successfully with no errors.",
  },
  {
    id: "ACT-1013",
    module: "Help Requests",
    action: "Assigned",
    shortTitle: "Help Request Assigned",
    title: "Assigned a help request to a district user",
    relatedName: "Latha Joseph",
    referenceId: "HELP-0091",
    actor: "Nithya S.",
    designation: "Booth Secretary",
    orgLevel: "Mandalam",
    location: "Kollam",
    timestamp: "2026-12-06T15:22:00+05:30",
    previousValue: "Unassigned",
    updatedValue: "Geetha Nair",
    details: "Help request assigned for document verification and follow-up.",
  },
  {
    id: "ACT-1014",
    module: "Applications",
    action: "Status Changed",
    shortTitle: "Application Rejected",
    title: "Rejected an application after verification",
    relatedName: "Biju Nair",
    referenceId: "APP-0022",
    actor: "District Desk",
    designation: "District Helpdesk",
    orgLevel: "Organisation District",
    location: "Alappuzha North",
    timestamp: "2026-12-06T11:40:00+05:30",
    previousValue: "In Review",
    updatedValue: "Rejected",
    details: "Application rejected because mandatory income proof was not submitted.",
  },
  {
    id: "ACT-1015",
    module: "Users & Roles",
    action: "Deactivated",
    shortTitle: "User Account Deactivated",
    title: "Deactivated a user account",
    relatedName: "Sreejith Nair",
    referenceId: "USR-GEN-88",
    actor: CURRENT_USER,
    designation: "State Admin",
    orgLevel: "State",
    location: "Kerala State",
    timestamp: "2026-12-05T18:05:00+05:30",
    previousValue: "Active",
    updatedValue: "Inactive",
    details: "Account deactivated after an administrative review.",
  },
];

type CircleStyle = { icon: typeof Activity; bgClass: string };

const CIRCLE_GREEN: CircleStyle = {
  icon: CheckCircle2,
  bgClass: "bg-emerald-600 text-white dark:bg-emerald-500",
};
const CIRCLE_RED: CircleStyle = {
  icon: XCircle,
  bgClass: "bg-rose-600 text-white dark:bg-rose-500",
};

const MODULE_STYLES: Record<ModuleName, CircleStyle> = {
  Applications: { icon: FileText, bgClass: "bg-blue-600 text-white dark:bg-blue-500" },
  Applicants: { icon: UserPlus, bgClass: "bg-purple-600 text-white dark:bg-purple-500" },
  Beneficiaries: CIRCLE_GREEN,
  Documents: { icon: FileSearch, bgClass: "bg-amber-600 text-white dark:bg-amber-500" },
  "Help Requests": { icon: AlertTriangle, bgClass: "bg-cyan-600 text-white dark:bg-cyan-500" },
  "Chat & Broadcasts": { icon: MessageCircle, bgClass: "bg-orange-600 text-white dark:bg-orange-500" },
  Schemes: { icon: Settings, bgClass: "bg-slate-600 text-white dark:bg-slate-500" },
  "Users & Roles": { icon: UserCheck, bgClass: "bg-indigo-600 text-white dark:bg-indigo-500" },
  "Organisational Charts": { icon: Network, bgClass: "bg-slate-600 text-white dark:bg-slate-500" },
  "Master Data": { icon: FileText, bgClass: "bg-slate-600 text-white dark:bg-slate-500" },
  System: { icon: ShieldCheck, bgClass: "bg-slate-600 text-white dark:bg-slate-500" },
};

function resolveCircleStyle(record: ActivityRecord): CircleStyle {
  const updated = (record.updatedValue || "").toLowerCase();
  if (updated.includes("rejected") || record.action === "Deleted") return CIRCLE_RED;
  if (record.action === "Verified" || updated.includes("approved") || updated.includes("verified")) return CIRCLE_GREEN;
  return MODULE_STYLES[record.module];
}

const MODULES: ModuleName[] = [
  "Applications",
  "Help Requests",
  "Applicants",
  "Beneficiaries",
  "Documents",
  "Users & Roles",
  "Schemes",
  "Chat & Broadcasts",
  "Organisational Charts",
  "Master Data",
  "System",
];

const ACTIONS: ActionName[] = [
  "Created",
  "Updated",
  "Status Changed",
  "Assigned",
  "Verified",
  "Role Changed",
  "Activated",
  "Deactivated",
  "Broadcast Sent",
  "Bulk Update",
  "Deleted",
  "System",
];

const REGIONS = ["South Region", "Central Region", "North Region"];

const ALL_30_ORGANISATION_DISTRICTS = [
  "Thiruvananthapuram City",
  "Thiruvananthapuram Rural",
  "Neyyattinkara",
  "Attingal",
  "Kollam City",
  "Kollam Rural",
  "Kottarakkara",
  "Pathanamthitta",
  "Adoor",
  "Alappuzha North",
  "Alappuzha South",
  "Mavelikkara",
  "Kottayam",
  "Palai",
  "Idukki",
  "Thodupuzha",
  "Ernakulam City",
  "Ernakulam Rural",
  "Muvattupuzha",
  "Thrissur City",
  "Thrissur North",
  "Thrissur South",
  "Palakkad East",
  "Palakkad West",
  "Malappuram North",
  "Malappuram South",
  "Kozhikode City",
  "Kozhikode Rural",
  "Wayanad",
  "Kannur North",
  "Kannur South",
  "Kasaragod",
];

const ASSEMBLY_MANDALAMS_LIST = [
  "Nemom",
  "Vattiyoorkavu",
  "Kazhakoottam",
  "Thiruvananthapuram",
  "Attingal",
  "Nedumangad",
  "Kollam",
  "Eravipuram",
  "Kottarakkara",
  "Kochi",
  "Ernakulam",
  "Thrippunithura",
  "Thrissur",
  "Ollur",
  "Palakkad",
  "Kozhikode North",
  "Kozhikode South",
  "Kannur",
];

const LOCAL_AREAS_LIST = [
  "Area / Booth 101",
  "Area / Booth 102",
  "Ward 12 Local Area",
  "Ward 14 Local Area",
  "Central Ward Area",
  "Panchayat Area 1",
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dateKey(timestamp: string) {
  return new Date(timestamp).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function groupLabel(key: string) {
  if (key === TODAY_KEY) return "Today";
  if (key === YESTERDAY_KEY) return "Yesterday";
  const [year, month, day] = key.split("-");
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
}

function timeLabel(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function recordDestination(record: ActivityRecord) {
  if (record.module === "Applications" || record.module === "Documents") {
    return { to: "/admin/applications/$applicationId", params: { applicationId: record.referenceId }, label: "View Application" };
  }
  if (record.module === "Applicants" || record.module === "Beneficiaries") {
    return { to: "/admin/applicants/$applicantId", params: { applicantId: record.referenceId }, label: "View Applicant" };
  }
  if (record.module === "Help Requests") {
    return { to: "/admin/help-requests/$requestId", params: { requestId: record.referenceId }, label: "View Help Request" };
  }
  if (record.module === "Users & Roles") {
    return { to: "/admin/settings/user-details", search: { userId: record.referenceId }, label: "View User" };
  }
  if (record.module === "Chat & Broadcasts") {
    return { to: "/admin/whatsapp/$messageId", params: { messageId: record.referenceId }, label: "View Broadcast" };
  }
  if (record.module === "Schemes") {
    return { to: "/admin/schemes/$schemeId", params: { schemeId: record.referenceId }, label: "View Scheme" };
  }
  if (record.module === "Organisational Charts") {
    return { to: "/admin/settings", search: { tab: "location" }, label: "View Organisational Chart" };
  }
  return null;
}

function statusPillClass(value?: string) {
  const normalized = (value || "").toLowerCase();
  if (["approved", "beneficiary", "verified", "document verified", "active"].some((item) => normalized.includes(item))) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300";
  }
  if (normalized.includes("review")) {
    return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300";
  }
  if (normalized.includes("pending")) {
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300";
  }
  if (normalized.includes("rejected")) {
    return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300";
  }
  if (normalized.includes("inactive") || normalized.includes("unassigned")) {
    return "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
  return "border-border bg-muted/40 text-muted-foreground";
}

function RecentActivityPage() {
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedPreset, setSelectedPreset] = useState("All time");
  const [dateSelectionMode, setDateSelectionMode] = useState<"single" | "range">("single");
  const [selectedSingleDate, setSelectedSingleDate] = useState<Date>(new Date(2026, 9, 8));
  const [selectedMonthDate, setSelectedMonthDate] = useState<Date>(new Date(2026, 9, 1));
  const [dateOpen, setDateOpen] = useState(false);

  const [filterOpen, setFilterOpen] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<"module" | "action" | "location" | "user" | "sort">("module");

  const [modules, setModules] = useState<ModuleName[]>([]);
  const [actions, setActions] = useState<ActionName[]>([]);
  const [orgLevel, setOrgLevel] = useState("all");
  const [location, setLocation] = useState("all");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedOrgDistrict, setSelectedOrgDistrict] = useState("all");
  const [selectedMandalam, setSelectedMandalam] = useState("all");
  const [selectedArea, setSelectedArea] = useState("all");
  const [performedBy, setPerformedBy] = useState("all");
  const [designation, setDesignation] = useState("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [selected, setSelected] = useState<ActivityRecord | null>(null);
  const [visibleCount, setVisibleCount] = useState(10);
  const [isLoading, setIsLoading] = useState(false);

  const locations = useMemo(
    () => Array.from(new Set(ACTIVITIES.filter((item) => orgLevel === "all" || item.orgLevel === orgLevel).map((item) => item.location))).sort(),
    [orgLevel],
  );
  const performers = useMemo(() => Array.from(new Set(ACTIVITIES.map((item) => item.actor))).sort(), []);
  const designations = useMemo(() => Array.from(new Set(ACTIVITIES.map((item) => item.designation))).sort(), []);

  const usersListWithDesignation = useMemo(() => {
    const map = new Map<string, string>();
    ACTIVITIES.forEach((item) => {
      if (!map.has(item.actor)) {
        map.set(item.actor, item.designation);
      }
    });
    // Add additional team users if not present
    if (!map.has("Abhilash K. Antony")) map.set("Abhilash K. Antony", "State Admin");
    if (!map.has("Deepa Nair")) map.set("Deepa Nair", "Senior Superintendent");
    if (!map.has("Soman P")) map.set("Soman P", "Mandalam Secretary");
    if (!map.has("Kavya Warrier")) map.set("Kavya Warrier", "Booth President");

    return Array.from(map.entries()).map(([name, desig]) => ({ name, designation: desig }));
  }, []);

  const filteredUsersList = useMemo(() => {
    if (designation === "all") return usersListWithDesignation;
    return usersListWithDesignation.filter((u) => u.designation === designation);
  }, [designation, usersListWithDesignation]);

  const filtered = useMemo(() => {
    const now = new Date("2026-12-10T11:00:00+05:30").getTime();
    return ACTIVITIES.filter((item) => {
      if (modules.length && !modules.includes(item.module)) return false;
      if (actions.length && !actions.includes(item.action)) return false;
      if (orgLevel !== "all" && item.orgLevel !== orgLevel) return false;
      if (location !== "all" && item.location !== location) return false;
      if (performedBy !== "all" && item.actor !== performedBy) return false;
      if (designation !== "all" && item.designation !== designation) return false;

      const timestamp = new Date(item.timestamp).getTime();
      const itemDateStr = dateKey(item.timestamp);
      if (dateFilter === "today" && itemDateStr !== TODAY_KEY) return false;
      if (dateFilter === "yesterday" && itemDateStr !== YESTERDAY_KEY) return false;
      if (dateFilter === "7d" && timestamp < now - 7 * 86400000) return false;
      if (dateFilter === "30d" && timestamp < now - 30 * 86400000) return false;
      if (dateFilter === "single_date") {
        const selectedStr = new Date(selectedSingleDate.getTime() - selectedSingleDate.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 10);
        if (itemDateStr !== selectedStr) return false;
      }
      return true;
    }).sort((a, b) => {
      const delta = new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      return sortOrder === "newest" ? delta : -delta;
    });
  }, [modules, actions, orgLevel, location, performedBy, designation, dateFilter, selectedSingleDate, sortOrder]);

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  const grouped = useMemo(() => {
    const map = new Map<string, ActivityRecord[]>();
    for (const item of visible) {
      const key = dateKey(item.timestamp);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return Array.from(map.entries());
  }, [visible]);

  const hasFilters =
    modules.length > 0 ||
    actions.length > 0 ||
    orgLevel !== "all" ||
    location !== "all" ||
    performedBy !== "all" ||
    designation !== "all" ||
    dateFilter !== "all" ||
    sortOrder !== "newest";

  const clearFilters = () => {
    setModules([]);
    setActions([]);
    setOrgLevel("all");
    setLocation("all");
    setSelectedRegion("all");
    setSelectedOrgDistrict("all");
    setSelectedMandalam("all");
    setSelectedArea("all");
    setPerformedBy("all");
    setDesignation("all");
    setDateFilter("all");
    setSelectedPreset("All time");
    setSortOrder("newest");
    setVisibleCount(10);
  };

  const applyFilters = () => {
    setIsLoading(true);
    setFilterOpen(false);
    setVisibleCount(10);
    window.setTimeout(() => setIsLoading(false), 350);
  };

  const toggle = <T,>(list: T[], value: T) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  const handleSelectPreset = (preset: string) => {
    setSelectedPreset(preset);
    if (preset === "All time") setDateFilter("all");
    else if (preset === "Today") setDateFilter("today");
    else if (preset === "Yesterday") setDateFilter("yesterday");
    else if (preset === "This week") setDateFilter("7d");
    else if (preset === "Last week") setDateFilter("7d");
    else if (preset === "This month") setDateFilter("30d");
    else if (preset === "Last month") setDateFilter("30d");
    else if (preset === "This year") setDateFilter("all");
    else if (preset === "Last year") setDateFilter("all");
  };

  const handlePrevMonth = () => {
    setSelectedMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setSelectedMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const formatSingleDateDisplay = (date: Date) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = days[date.getDay()];
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    return `${dayName}, ${dd}/${mm}/${yyyy}`;
  };

  const selectedDateLabel = useMemo(() => {
    if (selectedPreset && selectedPreset !== "Single Date") return selectedPreset;
    if (dateFilter === "today") return "Today";
    if (dateFilter === "yesterday") return "Yesterday";
    if (dateFilter === "7d") return "This week";
    if (dateFilter === "30d") return "This month";
    if (dateFilter === "single_date") {
      return selectedSingleDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    }
    return "Date Range";
  }, [selectedPreset, dateFilter, selectedSingleDate]);

  return (
    <div className="space-y-2.5">
      {/* Page Header (Line under text removed) */}
      <div className="flex items-center justify-between gap-4 pb-0.5">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground">Recent Activity</h1>

        <div className="flex items-center gap-2">
          {/* Date Filter Button */}
          <button
            type="button"
            onClick={() => setDateOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 text-xs font-bold text-foreground hover:bg-accent/40 shadow-2xs cursor-pointer transition-colors"
          >
            <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>{selectedDateLabel}</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          </button>

          {/* Filter & Sorting Button */}
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-all shadow-2xs cursor-pointer",
              hasFilters
                ? "border-primary/50 bg-primary/10 text-primary dark:bg-primary/20"
                : "border-border/80 bg-card text-foreground hover:border-border hover:bg-accent/30",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filter & Sorting</span>
            {hasFilters && (
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-black text-white">
                !
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border/70 bg-muted/20 px-2.5 py-1.5">
          {modules.map((item) => (
            <span key={item} className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              {item}
              <button type="button" onClick={() => setModules((current) => current.filter((value) => value !== item))} aria-label={`Remove ${item}`}>
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
          {actions.map((item) => (
            <span key={item} className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold text-foreground">
              {item}
              <button type="button" onClick={() => setActions((current) => current.filter((value) => value !== item))} aria-label={`Remove ${item}`}>
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
          {dateFilter !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">Date: {selectedDateLabel}</span>}
          {orgLevel !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">{orgLevel}</span>}
          {location !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">{location}</span>}
          {performedBy !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">{performedBy}</span>}
          {designation !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">{designation}</span>}
          {sortOrder !== "newest" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">Oldest First</span>}
          <button type="button" onClick={clearFilters} className="ml-auto text-[10px] font-bold text-primary hover:underline cursor-pointer">Clear All</button>
        </div>
      )}

      {/* Activity Notification Feed */}
      <section className="space-y-3">
        {isLoading ? (
          <div className="rounded-[10px] border border-border bg-card p-3 space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex animate-pulse items-center gap-3 py-1.5">
                <div className="h-8 w-8 rounded-full bg-muted shrink-0" />
                <div className="flex-1 space-y-1">
                  <div className="h-3 w-1/3 rounded bg-muted" />
                  <div className="h-2.5 w-1/2 rounded bg-muted" />
                </div>
                <div className="h-3 w-12 rounded bg-muted shrink-0" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[10px] border border-border bg-card flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-bold text-foreground">
              {hasFilters ? "No activity matches your filters." : "No recent activity available."}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Try adjusting the filters.</p>
            {hasFilters && (
              <Button variant="outline" size="sm" className="mt-3 cursor-pointer" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {grouped.map(([key, items]) => (
              <div key={key} className="space-y-1">
                {/* Clean Neutral Date Heading Outside Containers */}
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
                  {groupLabel(key)} <span className="font-normal text-muted-foreground/80">({items.length})</span>
                </h3>

                {/* Minimal Activity Container */}
                <div className="rounded-[10px] border border-border/80 bg-card overflow-hidden shadow-2xs">
                  <ul>
                    {items.map((item) => {
                      const circleStyle = resolveCircleStyle(item);
                      const Icon = circleStyle.icon;
                      return (
                        <li
                          key={item.id}
                          onClick={() => setSelected(item)}
                          className="group min-h-[54px] flex items-center justify-between gap-3 px-3.5 py-2 border-b border-border/50 last:border-b-0 cursor-pointer hover:bg-muted/40 transition-colors"
                        >
                          {/* 1. Left: Circle Icon Badge */}
                          <span
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-2xs font-semibold",
                              circleStyle.bgClass,
                            )}
                          >
                            <Icon className="h-4 w-4" strokeWidth={2.2} />
                          </span>

                          {/* 2. Centre: Short title & metadata line (Applicant Icon + Name · User Icon + By User · MapPin Icon + Location) */}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-[13.5px] font-medium leading-tight text-foreground truncate group-hover:text-primary transition-colors">
                              {item.shortTitle}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11.5px] font-normal text-muted-foreground truncate leading-none">
                              <span className="inline-flex items-center gap-1 shrink-0">
                                <User className="h-3 w-3 text-muted-foreground/70" />
                                <span className="truncate">{item.relatedName}</span>
                              </span>
                              <span className="text-muted-foreground/40 shrink-0">·</span>
                              <span className="inline-flex items-center gap-1 shrink-0">
                                <UserCheck className="h-3 w-3 text-muted-foreground/70" />
                                <span className="truncate">By {item.actor}</span>
                              </span>
                              {item.location && (
                                <>
                                  <span className="text-muted-foreground/40 shrink-0">·</span>
                                  <span className="inline-flex items-center gap-1 truncate">
                                    <MapPin className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                                    <span className="truncate">{item.location}</span>
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* 3. Right: Timestamp */}
                          <span className="text-[11.5px] font-normal text-muted-foreground shrink-0">
                            {timeLabel(item.timestamp)}
                          </span>

                          {/* 4. Far right: 3-dot dropdown menu */}
                          <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/70 hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                                >
                                  <MoreVertical className="h-3.5 w-3.5" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44 z-[100]">
                                <DropdownMenuItem
                                  onClick={() => setSelected(item)}
                                  className="cursor-pointer text-xs font-medium"
                                >
                                  <Eye className="h-3.5 w-3.5 mr-2 text-primary" />
                                  View Details
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ))}

            {visible.length < filtered.length && (
              <div className="flex justify-center pt-1.5">
                <Button variant="outline" size="sm" onClick={() => setVisibleCount((count) => count + 6)} className="cursor-pointer h-7 text-xs">
                  Load More
                </Button>
              </div>
            )}
            <p className="text-center text-[10.5px] text-muted-foreground font-medium">
              Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} activities
            </p>
          </div>
        )}
      </section>

      {/* Date Filter Right-Sided Side Sheet */}
      <Sheet open={dateOpen} onOpenChange={setDateOpen}>
        <SheetContent
          side="right"
          className="w-[540px] sm:w-[560px] max-w-[95vw] p-6 flex flex-col justify-between h-full bg-card border-l border-border shadow-2xl z-50 space-y-4 [&>button.absolute]:hidden"
        >
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">Date filter</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Choose a preset, single date, or date range.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDateOpen(false)}
              className="text-muted-foreground hover:text-foreground p-1 rounded-full cursor-pointer transition-colors"
            >
              <XCircle className="h-6 w-6" />
            </button>
          </div>

          {/* Presets Pills */}
          <div className="space-y-2">
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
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
                        : "border-border bg-card text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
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
                        : "border-border bg-card text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center justify-between pt-1 border-t border-border text-xs">
            <span className="font-semibold text-muted-foreground">Select date</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDateSelectionMode("single")}
                className={cn(
                  "pb-0.5 font-bold transition-colors cursor-pointer",
                  dateSelectionMode === "single" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                Single Date
              </button>
              <button
                type="button"
                onClick={() => setDateSelectionMode("range")}
                className={cn(
                  "pb-0.5 font-bold transition-colors cursor-pointer",
                  dateSelectionMode === "range" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                Date Range
              </button>
            </div>
          </div>

          {/* Calendar Card */}
          <div className="rounded-2xl border border-border p-4 bg-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-foreground">
                {selectedMonthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </span>
              <div className="flex items-center gap-2 text-muted-foreground">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 rounded-md hover:bg-muted transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 rounded-md hover:bg-muted transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center text-xs font-semibold text-muted-foreground">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <div key={i} className="py-1">
                  {d}
                </div>
              ))}
            </div>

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
                          setSelectedPreset("Single Date");
                          setDateFilter("single_date");
                        }}
                        className={cn(
                          "h-7 w-7 rounded-full text-xs transition-all cursor-pointer flex items-center justify-center mx-auto",
                          isSelected
                            ? "bg-primary text-primary-foreground font-bold shadow-xs"
                            : "text-foreground hover:bg-muted font-medium",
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
          <div className="pt-4 border-t border-border flex items-center justify-between mt-auto">
            <span className="text-xs text-muted-foreground font-medium">
              {formatSingleDateDisplay(selectedSingleDate)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDateOpen(false)}
                className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setDateOpen(false)}
                className="rounded-full bg-primary hover:opacity-90 px-5 py-1.5 text-xs font-bold text-primary-foreground shadow-xs transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Filter & Sort Tabbed Right-Sided Side Sheet */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent side="right" className="w-full sm:max-w-[600px] p-0 flex flex-col h-full bg-card border-l border-border/80 shadow-2xl z-[110]">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border/80 bg-card">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-4.5 w-4.5 text-primary" />
              <SheetTitle className="font-display text-lg font-bold text-foreground">
                Filter & Sort Recent Activity
              </SheetTitle>
            </div>
          </div>

          {/* Body */}
          <div className="grid grid-cols-12 flex-1 overflow-hidden min-h-[380px]">
            {/* Left Vertical Tabs */}
            <div className="col-span-4 border-r border-border/80 bg-muted/15 py-3 space-y-0.5">
              <button
                type="button"
                onClick={() => setActiveFilterTab("module")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeFilterTab === "module"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>Module</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilterTab("action")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeFilterTab === "action"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <Activity className="h-4 w-4 shrink-0" />
                <span>Action</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilterTab("location")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeFilterTab === "location"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <MapPin className="h-4 w-4 shrink-0" />
                <span>Location</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilterTab("user")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeFilterTab === "user"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <UserCheck className="h-4 w-4 shrink-0" />
                <span>User</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilterTab("sort")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeFilterTab === "sort"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <ArrowUpDown className="h-4 w-4 shrink-0" />
                <span>Sort</span>
              </button>
            </div>

            {/* Right Tab Content */}
            <div className="col-span-8 p-5 overflow-y-auto bg-card space-y-4">
              {activeFilterTab === "module" && (
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                    Activity Module
                  </label>
                  <div className="space-y-0.5">
                    <div
                      onClick={() => setModules([])}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                        modules.length === 0
                          ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                          : "hover:bg-accent/40 text-foreground font-medium"
                      }`}
                    >
                      <span>All Modules</span>
                      <div
                        className={`h-4 w-4 rounded-full border flex items-center justify-center transition-colors ${
                          modules.length === 0
                            ? "border-primary bg-primary text-white"
                            : "border-muted-foreground/40 bg-transparent"
                        }`}
                      >
                        {modules.length === 0 && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>

                    {MODULES.map((item) => {
                      const isSelected = modules.length === 1 && modules[0] === item;
                      return (
                        <div
                          key={item}
                          onClick={() => setModules([item])}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                              : "hover:bg-accent/40 text-foreground font-medium"
                          }`}
                        >
                          <span>{item}</span>
                          <div
                            className={`h-4 w-4 rounded-full border flex items-center justify-center transition-colors ${
                              isSelected
                                ? "border-primary bg-primary text-white"
                                : "border-muted-foreground/40 bg-transparent"
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeFilterTab === "action" && (
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                    Action Type
                  </label>
                  <div className="space-y-0.5">
                    <div
                      onClick={() => setActions([])}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                        actions.length === 0
                          ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                          : "hover:bg-accent/40 text-foreground font-medium"
                      }`}
                    >
                      <span>All Actions</span>
                      <div
                        className={`h-4 w-4 rounded-full border flex items-center justify-center transition-colors ${
                          actions.length === 0
                            ? "border-primary bg-primary text-white"
                            : "border-muted-foreground/40 bg-transparent"
                        }`}
                      >
                        {actions.length === 0 && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>

                    {ACTIONS.map((item) => {
                      const isSelected = actions.length === 1 && actions[0] === item;
                      return (
                        <div
                          key={item}
                          onClick={() => setActions([item])}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                              : "hover:bg-accent/40 text-foreground font-medium"
                          }`}
                        >
                          <span>{item}</span>
                          <div
                            className={`h-4 w-4 rounded-full border flex items-center justify-center transition-colors ${
                              isSelected
                                ? "border-primary bg-primary text-white"
                                : "border-muted-foreground/40 bg-transparent"
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeFilterTab === "location" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Organisation Level
                    </label>
                    <div className="relative">
                      <select
                        value={orgLevel}
                        onChange={(e) => {
                          const val = e.target.value;
                          setOrgLevel(val);
                          setLocation("all");
                          setSelectedRegion("all");
                          setSelectedOrgDistrict("all");
                          setSelectedMandalam("all");
                          setSelectedArea("all");
                        }}
                        className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="all">All Organisation Levels</option>
                        <option value="State">State</option>
                        <option value="Region">Region</option>
                        <option value="Organisation District">Organisation District</option>
                        <option value="Mandalam">Assembly Mandalam</option>
                        <option value="Area">Area</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  {orgLevel === "State" && (
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                        Location
                      </label>
                      <div className="rounded-md border border-border/80 bg-muted/20 px-3.5 py-2 text-xs font-semibold text-foreground">
                        Kerala State
                      </div>
                    </div>
                  )}

                  {orgLevel === "Region" && (
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                        Select Region
                      </label>
                      <div className="relative">
                        <select
                          value={selectedRegion}
                          onChange={(e) => {
                            setSelectedRegion(e.target.value);
                            setLocation(e.target.value);
                          }}
                          className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        >
                          <option value="all">All Regions (3 Regions)</option>
                          {REGIONS.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      </div>
                    </div>
                  )}

                  {orgLevel === "Organisation District" && (
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                        Select Organisation District
                      </label>
                      <div className="relative">
                        <select
                          value={selectedOrgDistrict}
                          onChange={(e) => {
                            setSelectedOrgDistrict(e.target.value);
                            setLocation(e.target.value);
                          }}
                          className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        >
                          <option value="all">All Organisation Districts (30)</option>
                          {ALL_30_ORGANISATION_DISTRICTS.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      </div>
                    </div>
                  )}

                  {orgLevel === "Mandalam" && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                          Select Organisation District
                        </label>
                        <div className="relative">
                          <select
                            value={selectedOrgDistrict}
                            onChange={(e) => setSelectedOrgDistrict(e.target.value)}
                            className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            <option value="all">All Organisation Districts (30)</option>
                            {ALL_30_ORGANISATION_DISTRICTS.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                          Select Assembly Mandalam
                        </label>
                        <div className="relative">
                          <select
                            value={selectedMandalam}
                            onChange={(e) => {
                              setSelectedMandalam(e.target.value);
                              setLocation(e.target.value);
                            }}
                            className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            <option value="all">All Assembly Mandalams</option>
                            {ASSEMBLY_MANDALAMS_LIST.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        </div>
                      </div>
                    </div>
                  )}

                  {orgLevel === "Area" && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                          Select Organisation District
                        </label>
                        <div className="relative">
                          <select
                            value={selectedOrgDistrict}
                            onChange={(e) => setSelectedOrgDistrict(e.target.value)}
                            className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            <option value="all">All Organisation Districts (30)</option>
                            {ALL_30_ORGANISATION_DISTRICTS.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                          Select Assembly Mandalam
                        </label>
                        <div className="relative">
                          <select
                            value={selectedMandalam}
                            onChange={(e) => setSelectedMandalam(e.target.value)}
                            className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            <option value="all">All Assembly Mandalams</option>
                            {ASSEMBLY_MANDALAMS_LIST.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                          Select Area
                        </label>
                        <div className="relative">
                          <select
                            value={selectedArea}
                            onChange={(e) => {
                              setSelectedArea(e.target.value);
                              setLocation(e.target.value);
                            }}
                            className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            <option value="all">All Areas</option>
                            {LOCAL_AREAS_LIST.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeFilterTab === "user" && (
                <div className="space-y-4">
                  {/* 1. User Designation Dropdown */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      User Designation
                    </label>
                    <div className="relative">
                      <select
                        value={designation}
                        onChange={(e) => {
                          setDesignation(e.target.value);
                          setPerformedBy("all");
                        }}
                        className="w-full appearance-none rounded-md border border-border bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="all">All Designations</option>
                        {designations.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  {/* 2. User List Vertically with Radio Selection */}
                  <div className="space-y-2 pt-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                      User List {filteredUsersList.length > 0 && `(${filteredUsersList.length})`}
                    </label>
                    <div className="space-y-0.5 max-h-[300px] overflow-y-auto pr-1">
                      <div
                        onClick={() => setPerformedBy("all")}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                          performedBy === "all"
                            ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                            : "hover:bg-accent/40 text-foreground font-medium"
                        }`}
                      >
                        <div className="flex flex-col">
                          <span>All Users</span>
                          <span className="text-[10px] text-muted-foreground font-normal">
                            Show activity from all users
                          </span>
                        </div>
                        <div
                          className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                            performedBy === "all"
                              ? "border-primary bg-primary text-white"
                              : "border-muted-foreground/40 bg-transparent"
                          }`}
                        >
                          {performedBy === "all" && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </div>

                      {filteredUsersList.map((user) => {
                        const isSelected = performedBy === user.name;
                        return (
                          <div
                            key={user.name}
                            onClick={() => setPerformedBy(user.name)}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                                : "hover:bg-accent/40 text-foreground font-medium"
                            }`}
                          >
                            <div className="flex flex-col min-w-0 pr-2">
                              <span className="truncate">{user.name}</span>
                              <span className="text-[10px] text-muted-foreground font-normal truncate">
                                {user.designation}
                              </span>
                            </div>
                            <div
                              className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? "border-primary bg-primary text-white"
                                  : "border-muted-foreground/40 bg-transparent"
                              }`}
                            >
                              {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeFilterTab === "sort" && (
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                    Sort Order
                  </label>
                  <div className="space-y-0.5">
                    <div
                      onClick={() => setSortOrder("newest")}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                        sortOrder === "newest"
                          ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                          : "hover:bg-accent/40 text-foreground font-medium"
                      }`}
                    >
                      <span>↑ Newest First</span>
                      <div
                        className={`h-4 w-4 rounded-full border flex items-center justify-center transition-colors ${
                          sortOrder === "newest"
                            ? "border-primary bg-primary text-white"
                            : "border-muted-foreground/40 bg-transparent"
                        }`}
                      >
                        {sortOrder === "newest" && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>

                    <div
                      onClick={() => setSortOrder("oldest")}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                        sortOrder === "oldest"
                          ? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
                          : "hover:bg-accent/40 text-foreground font-medium"
                      }`}
                    >
                      <span>↓ Oldest First</span>
                      <div
                        className={`h-4 w-4 rounded-full border flex items-center justify-center transition-colors ${
                          sortOrder === "oldest"
                            ? "border-primary bg-primary text-white"
                            : "border-muted-foreground/40 bg-transparent"
                        }`}
                      >
                        {sortOrder === "oldest" && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-border/80 px-6 py-4 bg-muted/15 mt-auto">
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={applyFilters}
              className="rounded-lg bg-primary px-6 py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-primary/90 transition-all cursor-pointer"
            >
              Apply Filters
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Activity Details Drawer */}
      <Sheet open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <SheetContent side="right" className="flex w-full flex-col bg-card p-0 sm:max-w-md">
          {selected && (() => {
            const circleStyle = resolveCircleStyle(selected);
            const Icon = circleStyle.icon;
            const destination = recordDestination(selected);
            return (
              <>
                <SheetHeader className="border-b border-border p-5 text-left">
                  <SheetTitle className="flex items-center gap-2.5 text-base">
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-2xs font-semibold",
                        circleStyle.bgClass,
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    Activity Details
                  </SheetTitle>
                  <SheetDescription>{selected.referenceId}</SheetDescription>
                </SheetHeader>
                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                  <div>
                    <p className="text-sm font-bold text-foreground">{selected.title}</p>
                    <p className="mt-1 text-[11px] font-semibold text-muted-foreground">{selected.module} · {selected.action}</p>
                  </div>
                  <Detail label="Related Record" value={`${selected.relatedName} (${selected.referenceId})`} />
                  <Detail label="Performed By" value={`${selected.actor} · ${selected.designation}`} />
                  <Detail label="Organisation" value={`${selected.orgLevel} · ${selected.location}`} />
                  <Detail label="Date & Time" value={`${groupLabel(dateKey(selected.timestamp))} · ${timeLabel(selected.timestamp)}`} />
                  <Detail label="Details" value={selected.details} />
                  {(selected.previousValue || selected.updatedValue) && (
                    <div>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Value Change</p>
                      <div className="flex items-center gap-2">
                        <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", statusPillClass(selected.previousValue))}>{selected.previousValue}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-primary" />
                        <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", statusPillClass(selected.updatedValue))}>{selected.updatedValue}</span>
                      </div>
                    </div>
                  )}
                  {selected.affectedCount ? (
                    <div>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Affected Records</p>
                      <p className="text-xs font-semibold text-foreground">{selected.affectedCount.toLocaleString()} record(s)</p>
                      {selected.affectedRecords && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {selected.affectedRecords.map((rec) => (
                            <span key={rec} className="rounded bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                              {rec}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
                <div className="border-t border-border p-4">
                  {destination ? (
                    <Button asChild className="w-full cursor-pointer">
                      <Link to={destination.to as any} params={(destination as any).params} search={(destination as any).search}>
                        {destination.label}
                      </Link>
                    </Button>
                  ) : (
                    <p className="text-center text-[11px] text-muted-foreground">No linked record is available for this system activity.</p>
                  )}
                </div>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[10px] font-bold transition-colors cursor-pointer",
        active ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="text-xs font-semibold text-foreground">{value}</p>
    </div>
  );
}
