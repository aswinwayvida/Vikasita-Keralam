import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  FileSearch,
  FileText,
  Filter,
  Loader2,
  MapPin,
  MessageCircle,
  Network,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  User,
  UserCheck,
  UserPlus,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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

type ViewKey = "all" | "my" | "team" | "system";
type SortOrder = "newest" | "oldest";
type DateFilter = "all" | "today" | "yesterday" | "7d" | "30d";

const CURRENT_USER = "Jayasurya";
const TODAY_KEY = "2026-12-10";
const YESTERDAY_KEY = "2026-12-09";

const ACTIVITIES: ActivityRecord[] = [
  {
    id: "ACT-1001",
    module: "Applications",
    action: "Verified",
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

type SphereStyle = { icon: typeof Activity; gradient: string; glow: string };

const SPHERE_GREEN: SphereStyle = {
  icon: CheckCircle2,
  gradient: "linear-gradient(135deg, #7DE9AC 0%, #079669 100%)",
  glow: "rgba(7,150,105,0.28)",
};
const SPHERE_RED: SphereStyle = {
  icon: XCircle,
  gradient: "linear-gradient(135deg, #FFA3A3 0%, #D93646 100%)",
  glow: "rgba(217,54,70,0.28)",
};

const MODULE_STYLES: Record<ModuleName, SphereStyle> = {
  Applications: { icon: FileText, gradient: "linear-gradient(135deg, #79B8FF 0%, #2454E6 100%)", glow: "rgba(36,84,230,0.28)" },
  Applicants: { icon: UserPlus, gradient: "linear-gradient(135deg, #C9A0FF 0%, #7843D5 100%)", glow: "rgba(120,67,213,0.28)" },
  Beneficiaries: SPHERE_GREEN,
  Documents: { icon: FileSearch, gradient: "linear-gradient(135deg, #FFD18A 0%, #F07800 100%)", glow: "rgba(240,120,0,0.28)" },
  "Help Requests": { icon: AlertTriangle, gradient: "linear-gradient(135deg, #77E4EF 0%, #079DAF 100%)", glow: "rgba(7,157,175,0.28)" },
  "Chat & Broadcasts": { icon: MessageCircle, gradient: "linear-gradient(135deg, #FFBD80 0%, #F36B16 100%)", glow: "rgba(243,107,22,0.28)" },
  Schemes: { icon: Settings, gradient: "linear-gradient(135deg, #A8B7CD 0%, #526581 100%)", glow: "rgba(82,101,129,0.28)" },
  "Users & Roles": { icon: UserCheck, gradient: "linear-gradient(135deg, #A8B7CD 0%, #526581 100%)", glow: "rgba(82,101,129,0.28)" },
  "Organisational Charts": { icon: Network, gradient: "linear-gradient(135deg, #A8B7CD 0%, #526581 100%)", glow: "rgba(82,101,129,0.28)" },
  "Master Data": { icon: FileText, gradient: "linear-gradient(135deg, #A8B7CD 0%, #526581 100%)", glow: "rgba(82,101,129,0.28)" },
  System: { icon: ShieldCheck, gradient: "linear-gradient(135deg, #A8B7CD 0%, #526581 100%)", glow: "rgba(82,101,129,0.28)" },
};

function resolveSphereStyle(record: ActivityRecord): SphereStyle {
  const updated = (record.updatedValue || "").toLowerCase();
  if (updated.includes("rejected") || record.action === "Deleted") return SPHERE_RED;
  if (record.action === "Verified" || updated.includes("approved") || updated.includes("verified")) return SPHERE_GREEN;
  return MODULE_STYLES[record.module];
}

const MODULES = Object.keys(MODULE_STYLES) as ModuleName[];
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
  const [view, setView] = useState<ViewKey>("all");
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [modules, setModules] = useState<ModuleName[]>([]);
  const [actions, setActions] = useState<ActionName[]>([]);
  const [orgLevel, setOrgLevel] = useState("all");
  const [location, setLocation] = useState("all");
  const [performedBy, setPerformedBy] = useState("all");
  const [designation, setDesignation] = useState("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [filterOpen, setFilterOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [selected, setSelected] = useState<ActivityRecord | null>(null);
  const [expandedBulk, setExpandedBulk] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(10);
  const [isLoading, setIsLoading] = useState(false);

  const locations = useMemo(
    () => Array.from(new Set(ACTIVITIES.filter((item) => orgLevel === "all" || item.orgLevel === orgLevel).map((item) => item.location))).sort(),
    [orgLevel],
  );
  const performers = useMemo(() => Array.from(new Set(ACTIVITIES.map((item) => item.actor))).sort(), []);
  const designations = useMemo(() => Array.from(new Set(ACTIVITIES.map((item) => item.designation))).sort(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = new Date("2026-12-10T11:00:00+05:30").getTime();
    return ACTIVITIES.filter((item) => {
      if (view === "my" && item.actor !== CURRENT_USER) return false;
      if (view === "team" && (item.actor === CURRENT_USER || item.module === "System")) return false;
      if (view === "system" && item.module !== "System") return false;
      if (q && ![item.title, item.relatedName, item.referenceId, item.actor, item.location].some((value) => value.toLowerCase().includes(q))) return false;
      if (modules.length && !modules.includes(item.module)) return false;
      if (actions.length && !actions.includes(item.action)) return false;
      if (orgLevel !== "all" && item.orgLevel !== orgLevel) return false;
      if (location !== "all" && item.location !== location) return false;
      if (performedBy !== "all" && item.actor !== performedBy) return false;
      if (designation !== "all" && item.designation !== designation) return false;
      const timestamp = new Date(item.timestamp).getTime();
      if (dateFilter === "today" && dateKey(item.timestamp) !== TODAY_KEY) return false;
      if (dateFilter === "yesterday" && dateKey(item.timestamp) !== YESTERDAY_KEY) return false;
      if (dateFilter === "7d" && timestamp < now - 7 * 86400000) return false;
      if (dateFilter === "30d" && timestamp < now - 30 * 86400000) return false;
      return true;
    }).sort((a, b) => {
      const delta = new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      return sortOrder === "newest" ? delta : -delta;
    });
  }, [view, query, modules, actions, orgLevel, location, performedBy, designation, dateFilter, sortOrder]);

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
    setPerformedBy("all");
    setDesignation("all");
    setDateFilter("all");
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

  const exportActivities = () => {
    try {
      const rows = [
        ["Reference", "Module", "Action", "Title", "Related Record", "Performed By", "Designation", "Location", "Timestamp"],
        ...filtered.map((item) => [
          item.referenceId,
          item.module,
          item.action,
          item.title,
          item.relatedName,
          item.actor,
          item.designation,
          item.location,
          item.timestamp,
        ]),
      ];
      const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `recent_activity_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${filtered.length} activity record(s).`);
    } catch {
      toast.error("Could not export activity records.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="sticky top-0 z-20 -mx-1 space-y-2.5 bg-background/95 px-1 py-1 backdrop-blur">
        <div>
          <h1 className="font-display text-[26px] font-bold leading-tight">Recent Activity</h1>
          <p className="mt-1 text-sm font-normal text-muted-foreground">Track important activities across your organisation.</p>
        </div>

        <div className="flex flex-col gap-2 border-b border-border/70 pb-2 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              ["all", "All Activities"],
              ["my", "My Activity"],
              ["team", "Team Activity"],
              ["system", "System Activity"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setView(key);
                  setVisibleCount(10);
                }}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[14px] font-medium transition-colors",
                  view === key ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 xl:ml-auto">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search activities..."
                className="h-9 w-52 rounded-lg border border-border bg-card pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
              />
            </div>
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  {dateFilter === "all" ? "Date Range" : dateFilter === "today" ? "Today" : dateFilter === "yesterday" ? "Yesterday" : dateFilter === "7d" ? "Last 7 days" : "Last 30 days"}
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-44 p-1.5">
                {([
                  ["all", "All Time"],
                  ["today", "Today"],
                  ["yesterday", "Yesterday"],
                  ["7d", "Last 7 Days"],
                  ["30d", "Last 30 Days"],
                ] as const).map(([value, label]) => (
                  <button key={value} type="button" onClick={() => { setDateFilter(value); setDateOpen(false); }} className={cn("w-full rounded-md px-2.5 py-2 text-left text-xs font-semibold", dateFilter === value ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted")}>
                    {label}
                  </button>
                ))}
              </PopoverContent>
            </Popover>
            <button type="button" onClick={() => setFilterOpen(true)} className={cn("inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-xs font-semibold hover:bg-muted", hasFilters ? "border-primary/40 text-primary" : "border-border text-foreground")}>
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter & Sorting
              {hasFilters && <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] text-primary-foreground">{modules.length + actions.length + Number(orgLevel !== "all") + Number(location !== "all") + Number(performedBy !== "all") + Number(designation !== "all") + Number(dateFilter !== "all") + Number(sortOrder !== "newest")}</span>}
            </button>
            <button type="button" onClick={exportActivities} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
              <Download className="h-3.5 w-3.5" />
              Export Activity
            </button>
          </div>
        </div>

        {hasFilters && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border/70 bg-muted/20 px-2.5 py-1.5">
            {modules.map((item) => (
              <span key={item} className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                {item}
                <button type="button" onClick={() => setModules((current) => current.filter((value) => value !== item))} aria-label={`Remove ${item}`}><X className="h-2.5 w-2.5" /></button>
              </span>
            ))}
            {actions.map((item) => (
              <span key={item} className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold text-foreground">
                {item}
                <button type="button" onClick={() => setActions((current) => current.filter((value) => value !== item))} aria-label={`Remove ${item}`}><X className="h-2.5 w-2.5" /></button>
              </span>
            ))}
            {dateFilter !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">Date: {dateFilter}</span>}
            {orgLevel !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">{orgLevel}</span>}
            {location !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">{location}</span>}
            {performedBy !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">{performedBy}</span>}
            {designation !== "all" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">{designation}</span>}
            {sortOrder !== "newest" && <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold">Oldest First</span>}
            <button type="button" onClick={clearFilters} className="ml-auto text-[10px] font-bold text-primary hover:underline">Clear All</button>
          </div>
        )}
      </div>

      <section className="rounded-xl border border-border bg-card p-3 shadow-2xs sm:p-4">
        {isLoading ? (
          <div className="space-y-3 py-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex animate-pulse items-start gap-3">
                <div className="h-3 w-20 rounded bg-muted" />
                <div className="h-9 w-9 rounded-full bg-muted" />
                <div className="flex-1 space-y-2"><div className="h-3 w-2/3 rounded bg-muted" /><div className="h-2.5 w-1/2 rounded bg-muted" /></div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground"><Activity className="h-5 w-5" /></div>
            <p className="mt-3 text-sm font-bold text-foreground">{query || hasFilters ? "No activity matches your search or filters." : "No recent activity available."}</p>
            <p className="mt-1 text-xs text-muted-foreground">Try adjusting the filters or clearing the search.</p>
            {(query || hasFilters) && <Button variant="outline" size="sm" className="mt-4" onClick={() => { setQuery(""); clearFilters(); }}>Clear filters</Button>}
          </div>
        ) : (
          <div className="space-y-4">
            {grouped.map(([key, items]) => (
              <div key={key}>
                <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-amber-50/70 px-3 py-2.5 dark:bg-slate-800/60">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-[15px] font-semibold text-foreground">{groupLabel(key)}</span>
                  <span className="text-xs font-medium text-muted-foreground">({items.length})</span>
                </div>
                <div className="relative">
                  <span className="absolute bottom-5 left-[116px] top-5 w-px bg-border/70" aria-hidden="true" />
                  <ul>
                    {items.map((item) => {
                      const style = resolveSphereStyle(item);
                      const Icon = style.icon;
                      const isExpanded = expandedBulk.includes(item.id);
                      const showAction = !item.title.toLowerCase().includes(item.action.toLowerCase());
                      return (
                        <li key={item.id} className="relative flex items-center gap-4 border-b border-border/60 px-3 py-3 transition-colors last:border-b-0 hover:bg-muted/40">
                          <span className="w-20 shrink-0 text-right text-xs font-medium text-muted-foreground">{timeLabel(item.timestamp)}</span>
                          <span
                            className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full"
                            style={{
                              background: style.gradient,
                              boxShadow: `0 6px 16px -9px ${style.glow}, inset 0 1px 2px rgba(255,255,255,0.42)`,
                            }}
                          >
                            <span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/35 via-transparent to-transparent" />
                            <span className="pointer-events-none absolute left-2 top-1 h-2 w-3.5 -rotate-12 rounded-full bg-white/35 blur-[1px]" />
                            <Icon className="relative h-[18px] w-[18px] text-white" strokeWidth={2.2} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex min-w-0 items-center gap-3">
                              <p className="min-w-0 truncate text-[15px] font-semibold leading-snug text-foreground" title={item.title}>{item.title}</p>
                              {(item.previousValue || item.updatedValue) && (
                                <div className="flex shrink-0 items-center gap-1.5">
                                  <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", statusPillClass(item.previousValue))}>{item.previousValue}</span>
                                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                                  <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", statusPillClass(item.updatedValue))}>{item.updatedValue}</span>
                                </div>
                              )}
                              <button type="button" onClick={() => setSelected(item)} className="ml-auto inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[13px] font-medium text-muted-foreground transition-colors hover:text-primary">
                                View Details
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="mt-1.5 flex min-w-0 items-center gap-2.5 overflow-hidden text-[13px] font-normal text-muted-foreground">
                              <span className="inline-flex min-w-0 shrink items-center gap-1 truncate"><User className="h-3 w-3 shrink-0" /><span className="truncate" title={item.relatedName}>{item.relatedName}</span></span>
                              <span className="h-3 w-px shrink-0 bg-border/70" />
                              <span className="inline-flex min-w-0 shrink items-center gap-1 truncate"><FileText className="h-3 w-3 shrink-0" /><span className="truncate">{item.referenceId}</span></span>
                              <span className="h-3 w-px shrink-0 bg-border/70" />
                              <span className="inline-flex min-w-0 shrink items-center gap-1 truncate"><UserCheck className="h-3 w-3 shrink-0" /><span className="truncate" title={item.actor}>{item.actor}</span></span>
                              <span className="h-3 w-px shrink-0 bg-border/70" />
                              <span className="min-w-0 shrink truncate" title={item.designation}>{item.designation}</span>
                              <span className="h-3 w-px shrink-0 bg-border/70" />
                              <span className="inline-flex min-w-0 shrink items-center gap-1 truncate"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate" title={item.location}>{item.location}</span></span>
                              {showAction && (
                                <>
                                  <span className="h-3 w-px shrink-0 bg-border/70" />
                                  <span className="inline-flex shrink-0 items-center gap-1"><Activity className="h-3 w-3" />{item.action}</span>
                                </>
                              )}
                            </div>
                            {item.affectedCount ? (
                              <div className="mt-1.5">
                                <button type="button" onClick={() => setExpandedBulk((current) => toggle(current, item.id))} className="text-xs font-medium text-primary hover:underline">
                                  {item.affectedCount.toLocaleString()} affected record(s) · {isExpanded ? "Hide details" : "Show details"}
                                </button>
                                {isExpanded && item.affectedRecords && (
                                  <div className="mt-1.5 flex flex-wrap gap-1">{item.affectedRecords.map((record) => <span key={record} className="rounded bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">{record}</span>)}</div>
                                )}
                              </div>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ))}
            {visible.length < filtered.length && (
              <div className="flex justify-center border-t border-border/60 pt-4">
                <Button variant="outline" size="sm" onClick={() => setVisibleCount((count) => count + 6)}>Load More</Button>
              </div>
            )}
            <p className="text-center text-[10px] text-muted-foreground">Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} activities</p>
          </div>
        )}
      </section>

      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent side="right" className="flex w-full flex-col bg-card p-0 sm:max-w-md">
          <SheetHeader className="border-b border-border p-5 text-left">
            <SheetTitle className="flex items-center gap-2"><Filter className="h-4 w-4 text-primary" />Filter & Sorting</SheetTitle>
            <SheetDescription>Refine the activity timeline by module, action, location and user.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            <FilterGroup title="Activity Module">
              <div className="flex flex-wrap gap-1.5">{MODULES.map((item) => <FilterChip key={item} active={modules.includes(item)} onClick={() => setModules((current) => toggle(current, item))}>{item}</FilterChip>)}</div>
            </FilterGroup>
            <FilterGroup title="Action Type">
              <div className="flex flex-wrap gap-1.5">{ACTIONS.map((item) => <FilterChip key={item} active={actions.includes(item)} onClick={() => setActions((current) => toggle(current, item))}>{item}</FilterChip>)}</div>
            </FilterGroup>
            <FilterGroup title="Organisation Level and Location">
              <select value={orgLevel} onChange={(event) => { setOrgLevel(event.target.value); setLocation("all"); }} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-xs font-semibold">
                <option value="all">All Organisation Levels</option>
                <option value="State">State</option>
                <option value="Region">Region</option>
                <option value="Organisation District">Organisation District</option>
                <option value="Mandalam">Mandalam</option>
              </select>
              <select value={location} onChange={(event) => setLocation(event.target.value)} className="mt-2 h-9 w-full rounded-lg border border-border bg-background px-2 text-xs font-semibold">
                <option value="all">All Locations</option>
                {locations.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </FilterGroup>
            <FilterGroup title="Performed By">
              <select value={performedBy} onChange={(event) => setPerformedBy(event.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-xs font-semibold">
                <option value="all">All Users</option>
                {performers.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </FilterGroup>
            <FilterGroup title="User Designation">
              <select value={designation} onChange={(event) => setDesignation(event.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-xs font-semibold">
                <option value="all">All Designations</option>
                {designations.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </FilterGroup>
            <FilterGroup title="Sorting">
              <div className="flex rounded-lg border border-border bg-slate-50 p-1 dark:bg-slate-800/70">
                {(["newest", "oldest"] as const).map((value) => (
                  <button key={value} type="button" onClick={() => setSortOrder(value)} className={cn("flex-1 rounded-md px-2 py-2 text-xs font-bold", sortOrder === value ? "bg-white text-primary shadow-sm dark:bg-slate-700" : "text-muted-foreground")}>
                    {value === "newest" ? "Newest First" : "Oldest First"}
                  </button>
                ))}
              </div>
            </FilterGroup>
          </div>
          <SheetFooter className="flex flex-row justify-end gap-2 border-t border-border p-4">
            <Button variant="outline" onClick={clearFilters}>Reset All</Button>
            <Button onClick={applyFilters}>Apply Filters</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <SheetContent side="right" className="flex w-full flex-col bg-card p-0 sm:max-w-md">
          {selected && (() => {
            const style = resolveSphereStyle(selected);
            const Icon = style.icon;
            const destination = recordDestination(selected);
            return (
              <>
                <SheetHeader className="border-b border-border p-5 text-left">
                  <SheetTitle className="flex items-center gap-2 text-base">
                    <span
                      className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full"
                      style={{ background: style.gradient, boxShadow: `0 6px 16px -9px ${style.glow}, inset 0 1px 2px rgba(255,255,255,0.42)` }}
                    >
                      <span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/35 via-transparent to-transparent" />
                      <Icon className="relative h-[18px] w-[18px] text-white" strokeWidth={2.2} />
                    </span>
                    Activity Details
                  </SheetTitle>
                  <SheetDescription>{selected.referenceId}</SheetDescription>
                </SheetHeader>
                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                  <div><p className="text-sm font-bold text-foreground">{selected.title}</p><p className="mt-1 text-[11px] font-semibold text-muted-foreground">{selected.module} · {selected.action}</p></div>
                  <Detail label="Related Record" value={`${selected.relatedName} (${selected.referenceId})`} />
                  <Detail label="Performed By" value={`${selected.actor} · ${selected.designation}`} />
                  <Detail label="Organisation" value={`${selected.orgLevel} · ${selected.location}`} />
                  <Detail label="Date & Time" value={`${groupLabel(dateKey(selected.timestamp))} · ${timeLabel(selected.timestamp)}`} />
                  <Detail label="Details" value={selected.details} />
                  {(selected.previousValue || selected.updatedValue) && (
                    <div><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Value Change</p><div className="flex items-center gap-2"><span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", statusPillClass(selected.previousValue))}>{selected.previousValue}</span><ArrowRight className="h-3.5 w-3.5 text-primary" /><span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", statusPillClass(selected.updatedValue))}>{selected.updatedValue}</span></div></div>
                  )}
                  {selected.affectedCount ? <Detail label="Affected Records" value={`${selected.affectedCount.toLocaleString()} record(s)`} /> : null}
                </div>
                <div className="border-t border-border p-4">
                  {destination ? (
                    <Button asChild className="w-full"><Link to={destination.to as any} params={(destination as any).params} search={(destination as any).search}>{destination.label}</Link></Button>
                  ) : (
                    <p className="text-center text-[10px] text-muted-foreground">No linked record is available for this system activity.</p>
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

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold transition-colors", active ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:bg-muted")}>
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
