import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  CircleAlert,
  Trash2,
  CheckCircle2,
  MapPin,
  Eye,
  FileText,
  SlidersHorizontal,
  Calendar,
  X,
  ChevronDown,
  Check,
  RotateCcw,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  FileWarning,
  Clock,
  CheckSquare,
  AlertCircle,
  MoreVertical,
  XCircle,
  UserPlus,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/needs-attention")({
  head: () => ({ meta: [{ title: "Needs Attention · Admin" }] }),
  component: NeedsAttentionPage,
});

export type AttentionType = "Delete Approvals" | "Follow Ups" | "Documents Missing" | "Other";
export type PriorityLevel = "High" | "Medium" | "Normal";

export interface AttentionItem {
  id: string;
  name: string;
  applicantName?: string;
  requestedBy?: string;
  scheme: string;
  department: string;
  category: string;
  attentionType: AttentionType;
  badgeLabel: string;
  badgeType: "missing_docs" | "approval_required" | "followup" | "verification" | "resolved" | "overdue";
  priority: PriorityLevel;
  missingDocsCount?: number;
  location: {
    state: string;
    district: string;
    mandalam: string;
    panchayat: string;
    booth: string;
  };
  designation: string;
  assignedUser: string;
  date: string; // ISO format or relative
  dueDate?: string;
  details?: string;
}

const ATTENTION_ITEMS: AttentionItem[] = [
  {
    id: "ATT-101",
    name: "Ananya Sharma",
    applicantName: "Ananya Sharma",
    scheme: "Subhadra Yojana",
    department: "Social Empowerment",
    category: "State Schemes",
    attentionType: "Documents Missing",
    badgeLabel: "2 documents missing",
    badgeType: "missing_docs",
    priority: "High",
    missingDocsCount: 2,
    location: { state: "Kerala", district: "Thiruvananthapuram", mandalam: "Kazhakkoottam", panchayat: "Kariavattom", booth: "Booth 12" },
    designation: "Assembly Leader",
    assignedUser: "Abhilash K.",
    date: "2026-12-12",
    dueDate: "2026-12-12",
    details: "Aadhaar Card copy and Income Certificate are pending upload for Subhadra Yojana application.",
  },
  {
    id: "ATT-102",
    name: "Application: K. Krishnan",
    applicantName: "K. Krishnan",
    requestedBy: "Abhilash K. Antony",
    scheme: "PM Kisan Samman Nidhi",
    department: "Agriculture",
    category: "Central Schemes",
    attentionType: "Delete Approvals",
    badgeLabel: "Approval Required",
    badgeType: "approval_required",
    priority: "High",
    location: { state: "Kerala", district: "Palakkad", mandalam: "Palakkad North", panchayat: "Pirayiri", booth: "Booth 04" },
    designation: "District Co-ordinator",
    assignedUser: "Abhilash K.",
    date: "2026-12-11",
    details: "Deletion requested by Abhilash K. due to duplicate submission ref #VK-APP-9021.",
  },
  {
    id: "ATT-103",
    name: "Arun Raj",
    applicantName: "Arun Raj",
    scheme: "Karunya Health Scheme",
    department: "Health & Welfare",
    category: "State Schemes",
    attentionType: "Other",
    badgeLabel: "Verification required",
    badgeType: "verification",
    priority: "Medium",
    location: { state: "Kerala", district: "Kollam", mandalam: "Kottarakkara", panchayat: "Ezhukone", booth: "Booth 08" },
    designation: "Panchayat Leader",
    assignedUser: "Jayasurya V",
    date: "2026-12-10",
    details: "Eligibility guidelines verification required for medical expense coverage extension.",
  },
  {
    id: "ATT-104",
    name: "Asha Menon",
    applicantName: "Asha Menon",
    scheme: "PM SVANidhi",
    department: "Social Empowerment",
    category: "Central Schemes",
    attentionType: "Follow Ups",
    badgeLabel: "Follow-up due today",
    badgeType: "followup",
    priority: "Medium",
    location: { state: "Kerala", district: "Malappuram", mandalam: "Tirur", panchayat: "Tirur Urban", booth: "Booth 02" },
    designation: "Booth Worker",
    assignedUser: "Soman P",
    date: "2026-12-12",
    dueDate: "2026-12-12",
    details: "Scheduled follow-up call to confirm bank account linking for micro-credit disbursement.",
  },
  {
    id: "ATT-105",
    name: "Beena Joseph",
    applicantName: "Beena Joseph",
    scheme: "PM Awas Yojana (Gramin)",
    department: "Housing & Energy",
    category: "Central Schemes",
    attentionType: "Follow Ups",
    badgeLabel: "Follow-up due today",
    badgeType: "followup",
    priority: "Normal",
    location: { state: "Kerala", district: "Kottayam", mandalam: "Kanjirappally", panchayat: "Mundakayam", booth: "Booth 15" },
    designation: "Panchayat Leader",
    assignedUser: "Kavya Warrier",
    date: "2026-12-12",
    dueDate: "2026-12-12",
    details: "Follow up on site inspection report verification with local body official.",
  },
  {
    id: "ATT-106",
    name: "Biju Nair",
    applicantName: "Biju Nair",
    scheme: "PM Vishwakarma",
    department: "Social Empowerment",
    category: "Central Schemes",
    attentionType: "Documents Missing",
    badgeLabel: "1 document missing",
    badgeType: "missing_docs",
    priority: "Medium",
    missingDocsCount: 1,
    location: { state: "Kerala", district: "Ernakulam", mandalam: "Tripunithura", panchayat: "Maradu", booth: "Booth 09" },
    designation: "Assembly Leader",
    assignedUser: "Abhilash K.",
    date: "2026-12-09",
    details: "Artisan Skill Certificate scan copy missing.",
  },
  {
    id: "ATT-107",
    name: "Chitra Das",
    applicantName: "Chitra Das",
    scheme: "Subhadra Yojana",
    department: "Social Empowerment",
    category: "State Schemes",
    attentionType: "Other",
    badgeLabel: "Verification required",
    badgeType: "verification",
    priority: "Normal",
    location: { state: "Kerala", district: "Thiruvananthapuram", mandalam: "Nemom", panchayat: "Kalliyoor", booth: "Booth 05" },
    designation: "Booth Worker",
    assignedUser: "Jayasurya V",
    date: "2026-12-08",
    details: "Physical verification of residence proof needed before approval.",
  },
  {
    id: "ATT-108",
    name: "Deepak Kumar",
    applicantName: "Deepak Kumar",
    scheme: "Karunya Health Scheme",
    department: "Health & Welfare",
    category: "State Schemes",
    attentionType: "Follow Ups",
    badgeLabel: "Follow-up due today",
    badgeType: "followup",
    priority: "Medium",
    location: { state: "Kerala", district: "Palakkad", mandalam: "Palakkad North", panchayat: "Akathethara", booth: "Booth 11" },
    designation: "State Admin",
    assignedUser: "Soman P",
    date: "2026-12-12",
    dueDate: "2026-12-12",
    details: "Follow up with hospital helpdesk regarding card activation.",
  },
  {
    id: "ATT-109",
    name: "Elsa Thomas",
    applicantName: "Elsa Thomas",
    scheme: "PM Surya Ghar: Muft Bijli Yojana",
    department: "Housing & Energy",
    category: "Central Schemes",
    attentionType: "Documents Missing",
    badgeLabel: "3 documents missing",
    badgeType: "missing_docs",
    priority: "High",
    missingDocsCount: 3,
    location: { state: "Kerala", district: "Wayanad", mandalam: "Mananthavady", panchayat: "Vellamunda", booth: "Booth 03" },
    designation: "Assembly Leader",
    assignedUser: "Kavya Warrier",
    date: "2026-12-07",
    details: "Electricity bill, Roof ownership proof, and Bank passbook missing.",
  },
  {
    id: "ATT-110",
    name: "Application: Firoz Khan",
    applicantName: "Firoz Khan",
    requestedBy: "Jayasurya V",
    scheme: "PM Matsya Sampada Yojana",
    department: "Fisheries & Maritime",
    category: "Central Schemes",
    attentionType: "Delete Approvals",
    badgeLabel: "Approval Required",
    badgeType: "approval_required",
    priority: "High",
    location: { state: "Kerala", district: "Kollam", mandalam: "Kollam Port", panchayat: "Chavara", booth: "Booth 01" },
    designation: "District Co-ordinator",
    assignedUser: "Abhilash K.",
    date: "2026-12-11",
    details: "Deletion requested due to applicant opting out of boat subsidy program.",
  },
  {
    id: "ATT-111",
    name: "Gayathri Poduval",
    applicantName: "Gayathri Poduval",
    scheme: "PM Garib Kalyan Anna Yojana",
    department: "Food Security",
    category: "Central Schemes",
    attentionType: "Other",
    badgeLabel: "Verification required",
    badgeType: "verification",
    priority: "Normal",
    location: { state: "Kerala", district: "Thiruvananthapuram", mandalam: "Vattiyoorkavu", panchayat: "Kudappanakkunnu", booth: "Booth 07" },
    designation: "Booth Worker",
    assignedUser: "Jayasurya V",
    date: "2026-12-06",
    details: "Ration card priority status verification pending.",
  },
  {
    id: "ATT-112",
    name: "Harish Nair",
    applicantName: "Harish Nair",
    scheme: "PM Kisan Samman Nidhi",
    department: "Agriculture",
    category: "Central Schemes",
    attentionType: "Follow Ups",
    badgeLabel: "Follow-up due today",
    badgeType: "followup",
    priority: "Normal",
    location: { state: "Kerala", district: "Kottayam", mandalam: "Kottayam East", panchayat: "Vijayapuram", booth: "Booth 14" },
    designation: "Panchayat Leader",
    assignedUser: "Soman P",
    date: "2026-12-12",
    dueDate: "2026-12-12",
    details: "Confirm eKYC status completion with agricultural officer.",
  },
  {
    id: "ATT-113",
    name: "Indira Pillai",
    applicantName: "Indira Pillai",
    scheme: "Ayushman Bharat PM-JAY",
    department: "Health & Welfare",
    category: "Central Schemes",
    attentionType: "Documents Missing",
    badgeLabel: "1 document missing",
    badgeType: "missing_docs",
    priority: "Medium",
    missingDocsCount: 1,
    location: { state: "Kerala", district: "Ernakulam", mandalam: "Kalamassery", panchayat: "Eloor", booth: "Booth 06" },
    designation: "Booth Worker",
    assignedUser: "Kavya Warrier",
    date: "2026-12-05",
    details: "Family ration card front page scan missing.",
  },
  {
    id: "ATT-114",
    name: "Jayasurya V",
    applicantName: "Jayasurya V",
    scheme: "Kishan Credit Card (KCC) Scheme",
    department: "Agriculture",
    category: "Loans & Credit",
    attentionType: "Other",
    badgeLabel: "Verification required",
    badgeType: "verification",
    priority: "Normal",
    location: { state: "Kerala", district: "Palakkad", mandalam: "Ottapalam", panchayat: "Ambalapara", booth: "Booth 10" },
    designation: "State Admin",
    assignedUser: "Abhilash K.",
    date: "2026-12-04",
    details: "Land tax receipt verification required for credit limit processing.",
  },
];

function getInitials(name: string) {
  const clean = name.replace(/^Application:\s*/i, "").trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function formatSingleDateDisplay(d: Date): string {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayName = days[d.getDay()];
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dayName}, ${dd}/${mm}/${yyyy}`;
}

const DATE_OPTIONS = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Due Today" },
  { value: "week", label: "Past Week" },
  { value: "month", label: "Past Month" },
];

function NeedsAttentionPage() {
  const navigate = useNavigate();
  const [itemsList, setItemsList] = useState<AttentionItem[]>(ATTENTION_ITEMS);
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedPreset, setSelectedPreset] = useState<string>("This month");
  const [dateSelectionMode, setDateSelectionMode] = useState<"single" | "range">("single");
  const [selectedSingleDate, setSelectedSingleDate] = useState<Date>(new Date(2026, 9, 8));
  const [selectedMonthDate, setSelectedMonthDate] = useState<Date>(new Date(2026, 9, 1));
  const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<AttentionItem | null>(null);

  // Re-assign sheet state
  const [assigningItem, setAssigningItem] = useState<AttentionItem | null>(null);
  const [newAssignedUser, setNewAssignedUser] = useState<string>("");
  const [newDesignation, setNewDesignation] = useState<string>("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter Modal Tab State
  const [activeTab, setActiveTab] = useState<"type" | "location" | "view" | "scheme" | "sort">("type");

  // Modal Filter Selections
  const [filterType, setFilterType] = useState<string>("All Types");
  const [filterLocationLevel, setFilterLocationLevel] = useState<string>("State");
  const [filterView, setFilterView] = useState<string>("Team View");
  const [filterDesignation, setFilterDesignation] = useState<string>("All Designations");
  const [filterTeamMember, setFilterTeamMember] = useState<string>("All Team Members");
  const [filterDepartment, setFilterDepartment] = useState<string>("All Departments");
  const [filterCategory, setFilterCategory] = useState<string>("All Categories");
  const [filterScheme, setFilterScheme] = useState<string>("All Schemes");
  const [filterGroupBy, setFilterGroupBy] = useState<string>("Type");
  const [filterSortBy, setFilterSortBy] = useState<string>("Name");
  const [filterSortOrder, setFilterSortOrder] = useState<"asc" | "desc">("asc");

  const resetFilters = () => {
    setFilterType("All Types");
    setFilterLocationLevel("State");
    setFilterView("Team View");
    setFilterDesignation("All Designations");
    setFilterTeamMember("All Team Members");
    setFilterDepartment("All Departments");
    setFilterCategory("All Categories");
    setFilterScheme("All Schemes");
    setFilterGroupBy("Type");
    setFilterSortBy("Name");
    setFilterSortOrder("asc");
    setDateFilter("all");
    setSelectedPreset("All time");
    setCurrentPage(1);
  };

  const handleSelectPreset = (preset: string) => {
    setSelectedPreset(preset);
    if (preset === "All time") setDateFilter("all");
    else if (preset === "Today") setDateFilter("today");
    else if (preset === "Yesterday") setDateFilter("yesterday");
    else if (preset === "This week") setDateFilter("week");
    else if (preset === "Last week") setDateFilter("last_week");
    else if (preset === "This month") setDateFilter("month");
    else if (preset === "Last month") setDateFilter("last_month");
    else if (preset === "This year") setDateFilter("this_year");
    else if (preset === "Last year") setDateFilter("last_year");
  };

  const handlePrevMonth = () => {
    setSelectedMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setSelectedMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleDeleteItem = (itemId: string) => {
    setItemsList((prev) => prev.filter((i) => i.id !== itemId));
    if (selectedItem?.id === itemId) setSelectedItem(null);
  };

  const handleViewNavigation = (item: AttentionItem) => {
    if (item.attentionType === "Delete Approvals" || item.attentionType === "Documents Missing") {
      navigate({
        to: "/admin/applications/$applicationId",
        params: { applicationId: `VK-APP-${item.id.replace("ATT-", "")}` },
      });
    } else if (item.badgeType === "verification") {
      navigate({
        to: "/admin/applicants/$applicantId",
        params: { applicantId: `APP-${item.id.replace("ATT-", "")}` },
      });
    } else if (item.attentionType === "Follow Ups") {
      navigate({
        to: "/admin/volunteers/$volunteerId",
        params: { volunteerId: `VOL-${item.id.replace("ATT-", "")}` },
      });
    } else {
      navigate({
        to: "/admin/applications/$applicationId",
        params: { applicationId: `VK-APP-${item.id.replace("ATT-", "")}` },
      });
    }
  };

  const handleConfirmReassign = () => {
    if (!assigningItem) return;
    setItemsList((prev) =>
      prev.map((i) =>
        i.id === assigningItem.id
          ? {
              ...i,
              assignedUser: newAssignedUser || i.assignedUser,
              designation: newDesignation || i.designation,
            }
          : i
      )
    );
    setAssigningItem(null);
  };

  const hasActiveFilters =
    filterType !== "All Types" ||
    filterLocationLevel !== "State" ||
    filterView !== "Team View" ||
    filterDesignation !== "All Designations" ||
    filterTeamMember !== "All Team Members" ||
    filterDepartment !== "All Departments" ||
    filterCategory !== "All Categories" ||
    filterScheme !== "All Schemes" ||
    filterGroupBy !== "Type" ||
    filterSortBy !== "Name" ||
    filterSortOrder !== "asc" ||
    dateFilter !== "all";

  const selectedDateLabel = useMemo(() => {
    if (dateFilter === "all") return "All Time";
    if (dateFilter === "today") return "Today";
    if (dateFilter === "yesterday") return "Yesterday";
    if (dateFilter === "week" || dateFilter === "this_week") return "This Week";
    if (dateFilter === "last_week") return "Last Week";
    if (dateFilter === "month" || dateFilter === "this_month") return "This Month";
    if (dateFilter === "last_month") return "Last Month";
    if (dateFilter === "single_date") return formatSingleDateDisplay(selectedSingleDate);
    return selectedPreset || "This Month";
  }, [dateFilter, selectedPreset, selectedSingleDate]);

  // KPI Dynamic Counts
  const kpiStats = useMemo(() => {
    const total = itemsList.length;
    const missingDocs = itemsList.filter((i) => i.badgeType === "missing_docs").length;
    const approvalReq = itemsList.filter((i) => i.badgeType === "approval_required").length;
    const followupDue = itemsList.filter((i) => i.badgeType === "followup").length;
    return { total, missingDocs, approvalReq, followupDue };
  }, [itemsList]);

  const filteredItems = useMemo(() => {
    let list = [...itemsList];

    // Attention Type Filter
    if (filterType !== "All Types") {
      list = list.filter((item) => item.attentionType === filterType);
    }

    // Designation Filter
    if (filterDesignation !== "All Designations") {
      list = list.filter((item) => item.designation === filterDesignation);
    }

    // Team Member Filter
    if (filterTeamMember !== "All Team Members") {
      list = list.filter((item) => item.assignedUser.toLowerCase().includes(filterTeamMember.toLowerCase()));
    }

    // Department Filter
    if (filterDepartment !== "All Departments") {
      list = list.filter((item) => item.department === filterDepartment);
    }

    // Category Filter
    if (filterCategory !== "All Categories") {
      list = list.filter((item) => item.category === filterCategory);
    }

    // Scheme Filter
    if (filterScheme !== "All Schemes") {
      list = list.filter((item) => item.scheme === filterScheme);
    }

    // Date Filter
    if (dateFilter === "today") {
      list = list.filter((item) => item.date === "2026-12-12" || item.dueDate === "2026-12-12");
    } else if (dateFilter === "week") {
      list = list.filter((item) => item.date >= "2026-12-06");
    } else if (dateFilter === "month") {
      list = list.filter((item) => item.date >= "2026-12-01");
    }

    // Sorting
    list.sort((a, b) => {
      let cmp = 0;
      if (filterSortBy === "Name") {
        cmp = a.name.localeCompare(b.name);
      } else if (filterSortBy === "Date") {
        cmp = a.date.localeCompare(b.date);
      } else if (filterSortBy === "Attention Type") {
        cmp = a.attentionType.localeCompare(b.attentionType);
      } else if (filterSortBy === "Scheme") {
        cmp = a.scheme.localeCompare(b.scheme);
      }
      return filterSortOrder === "asc" ? cmp : -cmp;
    });

    return list;
  }, [
    itemsList,
    filterType,
    filterDesignation,
    filterTeamMember,
    filterDepartment,
    filterCategory,
    filterScheme,
    dateFilter,
    filterSortBy,
    filterSortOrder,
  ]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(start, start + itemsPerPage);
  }, [filteredItems, currentPage, itemsPerPage]);

  return (
    <div className="space-y-2 px-1.5 sm:px-2 py-1 max-w-[1400px] mx-auto pb-4">
      {/* 1. Page Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-foreground">
            Needs Attention
          </h1>
        </div>

        {/* Header Controls: Date Filter & Filter Button */}
        <div className="flex items-center gap-2">
          {/* Date Filter Right-Sided Sheet Popup */}
          <Sheet open={isDatePopoverOpen} onOpenChange={setIsDatePopoverOpen}>
            <button
              type="button"
              onClick={() => setIsDatePopoverOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 text-xs font-semibold text-foreground shadow-2xs hover:border-border hover:bg-accent/30 transition-all cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span>{selectedDateLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            </button>
            <SheetContent
              side="right"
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
                      Date filter
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Choose a preset, single date, or date range.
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
                  Select date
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
                    Single Date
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
                    Date Range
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
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedPreset === "All time") setDateFilter("all");
                      else if (selectedPreset === "Today") setDateFilter("today");
                      else if (selectedPreset === "Yesterday") setDateFilter("yesterday");
                      else if (selectedPreset === "This week") setDateFilter("week");
                      else if (selectedPreset === "Last week") setDateFilter("last_week");
                      else if (selectedPreset === "This month") setDateFilter("month");
                      else if (selectedPreset === "Last month") setDateFilter("last_month");
                      else if (selectedPreset === "This year") setDateFilter("this_year");
                      else if (selectedPreset === "Last year") setDateFilter("last_year");
                      else setDateFilter("single_date");
                      setIsDatePopoverOpen(false);
                    }}
                    className="rounded-full bg-primary hover:opacity-90 px-5 py-1.5 text-xs font-bold text-primary-foreground shadow-xs transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          {/* Filter & Sort Button (Opens Right-Sided Side Sheet) */}
          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-all shadow-2xs cursor-pointer ${
              hasActiveFilters
                ? "border-primary/50 bg-primary/10 text-primary dark:bg-primary/20"
                : "border-border/80 bg-card text-foreground hover:border-border hover:bg-accent/30"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filter & Sort</span>
            {hasActiveFilters && (
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-black text-white">
                !
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 2. Summary KPI Cards (Horizontal single row - compact padding & height) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {/* KPI 1: Total Needs Attention */}
        <div className="rounded-xl border border-border/80 bg-card p-2.5 shadow-2xs flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Needs Attention
            </p>
            <p className="text-xl font-bold font-display text-orange-600 dark:text-orange-400">{kpiStats.total}</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
            <AlertCircle className="h-4 w-4" />
          </div>
        </div>

        {/* KPI 2: Missing Documents */}
        <div className="rounded-xl border border-border/80 bg-card p-2.5 shadow-2xs flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Missing Documents
            </p>
            <p className="text-xl font-bold font-display text-rose-600 dark:text-rose-400">{kpiStats.missingDocs}</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            <FileWarning className="h-4 w-4" />
          </div>
        </div>

        {/* KPI 3: Approval Required */}
        <div className="rounded-xl border border-border/80 bg-card p-2.5 shadow-2xs flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Approval Required
            </p>
            <p className="text-xl font-bold font-display text-amber-600 dark:text-amber-400">{kpiStats.approvalReq}</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
            <ShieldAlert className="h-4 w-4" />
          </div>
        </div>

        {/* KPI 4: Follow-up Due */}
        <div className="rounded-xl border border-border/80 bg-card p-2.5 shadow-2xs flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Follow-up Due
            </p>
            <p className="text-xl font-bold font-display text-blue-600 dark:text-blue-400">{kpiStats.followupDue}</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
            <Clock className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* 3. Structured Data Table Container */}
      <div className="rounded-xl border border-border/80 bg-card shadow-2xs overflow-hidden">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center">
            <CircleAlert className="mx-auto h-7 w-7 text-muted-foreground/60" />
            <p className="mt-2.5 text-xs font-semibold text-foreground">No attention items found</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Try clearing your filters.</p>
            <button
              onClick={resetFilters}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-3 py-1 text-xs font-semibold hover:bg-muted cursor-pointer transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              {/* Table Header (h-[36px] compact header) */}
              <thead className="bg-muted/30 border-b border-border/80 text-muted-foreground font-semibold uppercase tracking-wider text-[11px]">
                <tr className="h-[36px]">
                  <th className="px-3 py-1 font-bold min-w-[200px]">Name / Details</th>
                  <th className="px-3 py-1 font-bold min-w-[150px]">Attention Required</th>
                  <th className="px-3 py-1 font-bold min-w-[150px]">Assigned To</th>
                  <th className="px-3 py-1 font-bold min-w-[120px]">Date / Due</th>
                  <th className="px-3 py-1 font-bold text-right min-w-[50px]">Action</th>
                </tr>
              </thead>

              {/* Table Body (Row height reduced from 64px to 48px) */}
              <tbody className="divide-y divide-border/60">
                {paginatedItems.map((item) => {
                  const isDeleteApproval = item.badgeType === "approval_required";
                  const initials = getInitials(item.name);

                  return (
                    <tr
                      key={item.id}
                      className="h-[48px] hover:bg-muted/40 transition-colors cursor-pointer"
                      onClick={() => setSelectedItem(item)}
                    >
                      {/* Name / Details Column */}
                      <td className="px-3 py-1.5">
                        <div className="flex items-center gap-2.5">
                          {/* Compact Avatar / Icon */}
                          {isDeleteApproval ? (
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                              <Trash2 className="h-3.5 w-3.5" />
                            </div>
                          ) : (
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100/90 text-amber-900 font-bold text-[11px] dark:bg-amber-950/60 dark:text-amber-300">
                              {initials}
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="font-bold text-foreground truncate text-xs">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {isDeleteApproval && item.requestedBy
                                ? `Requested by: ${item.requestedBy}`
                                : item.scheme}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Attention Required Badge Column */}
                      <td className="px-3 py-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                            item.badgeType === "missing_docs" || item.badgeType === "overdue"
                              ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60"
                              : item.badgeType === "approval_required"
                              ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60"
                              : item.badgeType === "verification"
                              ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60"
                              : item.badgeType === "followup"
                              ? "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-900/60"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60"
                          }`}
                        >
                          {isDeleteApproval ? (
                            <Trash2 className="h-3 w-3 shrink-0" />
                          ) : item.badgeType === "missing_docs" ? (
                            <FileWarning className="h-3 w-3 shrink-0" />
                          ) : item.badgeType === "verification" ? (
                            <CheckSquare className="h-3 w-3 shrink-0" />
                          ) : (
                            <Clock className="h-3 w-3 shrink-0" />
                          )}
                          <span>{item.badgeLabel}</span>
                        </span>
                      </td>

                      {/* Assigned To Column */}
                      <td className="px-3 py-1.5">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate text-xs">{item.assignedUser}</p>
                          <p className="text-[11px] text-muted-foreground truncate">{item.designation}</p>
                        </div>
                      </td>

                      {/* Date / Due Date Column */}
                      <td className="px-3 py-1.5">
                        <div className="min-w-0">
                          <p className="font-medium text-foreground text-xs">{item.date}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {item.dueDate ? `Due: ${item.dueDate}` : "Logged"}
                          </p>
                        </div>
                      </td>

                      {/* Action 3-dot Dropdown Column */}
                      <td className="px-3 py-1 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            >
                              <MoreVertical className="h-3.5 w-3.5" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52 z-[100]">
                            {/* 1. View action -> redirects to User/Applications/Applicants details page */}
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewNavigation(item);
                              }}
                              className="cursor-pointer text-xs font-medium"
                            >
                              <Eye className="h-3.5 w-3.5 mr-2 text-primary" />
                              View Details
                            </DropdownMenuItem>

                            {/* 2. Assign to Another user action */}
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                setAssigningItem(item);
                                setNewAssignedUser(item.assignedUser);
                                setNewDesignation(item.designation);
                              }}
                              className="cursor-pointer text-xs font-medium"
                            >
                              <UserPlus className="h-3.5 w-3.5 mr-2 text-indigo-500" />
                              Assign to Another user
                            </DropdownMenuItem>

                            {/* 3. Contextual actions */}
                            {item.badgeType === "approval_required" && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedItem(item);
                                }}
                                className="cursor-pointer text-xs font-medium text-amber-600 dark:text-amber-400"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                                Approve Deletion
                              </DropdownMenuItem>
                            )}
                            {item.badgeType === "missing_docs" && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedItem(item);
                                }}
                                className="cursor-pointer text-xs font-medium text-rose-600 dark:text-rose-400"
                              >
                                <FileWarning className="h-3.5 w-3.5 mr-2" />
                                Review Documents
                              </DropdownMenuItem>
                            )}
                            {item.badgeType === "verification" && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedItem(item);
                                }}
                                className="cursor-pointer text-xs font-medium text-blue-600 dark:text-blue-400"
                              >
                                <CheckSquare className="h-3.5 w-3.5 mr-2" />
                                Verify Applicant
                              </DropdownMenuItem>
                            )}
                            {item.badgeType === "followup" && (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedItem(item);
                                }}
                                className="cursor-pointer text-xs font-medium text-orange-600 dark:text-orange-400"
                              >
                                <Clock className="h-3.5 w-3.5 mr-2" />
                                Follow Up
                              </DropdownMenuItem>
                            )}

                            {/* 4. Delete action */}
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteItem(item.id);
                              }}
                              className="cursor-pointer text-xs font-medium text-rose-600 dark:text-rose-400 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Delete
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
        )}

        {/* Desktop Table Pagination Footer */}
        {filteredItems.length > 0 && (
          <div className="flex items-center justify-between px-3 py-2 border-t border-border/80 bg-muted/20 text-xs text-muted-foreground">
            <div>
              Showing <span className="font-bold text-foreground">{(currentPage - 1) * itemsPerPage + 1}</span> to{" "}
              <span className="font-bold text-foreground">
                {Math.min(currentPage * itemsPerPage, filteredItems.length)}
              </span>{" "}
              of <span className="font-bold text-foreground">{filteredItems.length}</span> items
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-card px-2.5 py-1 text-xs font-semibold text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </button>
              <span className="font-semibold text-foreground px-2 text-[11px]">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-card px-2.5 py-1 text-xs font-semibold text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent cursor-pointer transition-colors"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter & Sort Right-Sided Side Sheet */}
      <Sheet open={isFilterModalOpen} onOpenChange={setIsFilterModalOpen}>
        <SheetContent side="right" className="w-full sm:max-w-[600px] p-0 flex flex-col h-full bg-card border-l border-border/80 shadow-2xl z-[110]">
          {/* Sheet Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border/80 bg-card">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-4.5 w-4.5 text-primary" />
              <SheetTitle className="font-display text-lg font-bold text-foreground">
                Filter & Sort Needs Attention
              </SheetTitle>
            </div>
          </div>

          {/* Sheet Body (Left Vertical Tabs Navigation + Right Options Content) */}
          <div className="grid grid-cols-12 flex-1 overflow-hidden min-h-[380px]">
            {/* Left Vertical Tab Navigation Bar */}
            <div className="col-span-4 border-r border-border/80 bg-muted/15 py-3 space-y-0.5">
              <button
                type="button"
                onClick={() => setActiveTab("type")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeTab === "type"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Type</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("location")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeTab === "location"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <MapPin className="h-4 w-4 shrink-0" />
                <span>Location</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("view")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeTab === "view"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <Eye className="h-4 w-4 shrink-0" />
                <span>View</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("scheme")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeTab === "scheme"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>Scheme</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("sort")}
                className={`w-full flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold border-l-3 transition-colors text-left cursor-pointer ${
                  activeTab === "sort"
                    ? "border-primary bg-primary/10 text-primary dark:bg-primary/20"
                    : "border-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <ArrowUpDown className="h-4 w-4 shrink-0" />
                <span>Sort</span>
              </button>
            </div>

            {/* Right Tab Content Panel */}
            <div className="col-span-8 p-6 flex flex-col justify-between overflow-y-auto bg-card">
              {/* TAB 1: TYPE */}
              {activeTab === "type" && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Attention Type
                  </h4>
                  <div className="space-y-2">
                    {["All Types", "Delete Approvals", "Follow Ups", "Documents Missing", "Other"].map((tOption) => {
                      const isSelected = filterType === tOption;
                      return (
                        <div
                          key={tOption}
                          onClick={() => setFilterType(tOption)}
                          className={`flex items-center justify-between rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                            isSelected
                              ? "border-primary/50 bg-primary/5 text-primary dark:bg-primary/10"
                              : "border-transparent hover:bg-accent/40 text-foreground"
                          }`}
                        >
                          <span>{tOption}</span>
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

              {/* TAB 2: LOCATION */}
              {activeTab === "location" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                      Select Location Level
                    </label>
                    <div className="relative">
                      <select
                        value={filterLocationLevel}
                        onChange={(e) => setFilterLocationLevel(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="State">State</option>
                        <option value="District">District</option>
                        <option value="Mandalam">Mandalam</option>
                        <option value="Panchayat">Panchayat</option>
                        <option value="Booth">Booth</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground/80 leading-relaxed pt-2">
                    Records without matching location details cannot be included in a specific location.
                  </p>
                </div>
              )}

              {/* TAB 3: VIEW */}
              {activeTab === "view" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Select View
                    </label>
                    <div className="relative">
                      <select
                        value={filterView}
                        onChange={(e) => setFilterView(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="Team View">Team View</option>
                        <option value="My View">My View</option>
                        <option value="All View">All View</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Select Designation
                    </label>
                    <div className="relative">
                      <select
                        value={filterDesignation}
                        onChange={(e) => setFilterDesignation(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-primary/50 bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="All Designations">All Designations</option>
                        <option value="State Admin">State Admin</option>
                        <option value="District Co-ordinator">District Co-ordinator</option>
                        <option value="Assembly Leader">Assembly Leader</option>
                        <option value="Panchayat Leader">Panchayat Leader</option>
                        <option value="Booth Worker">Booth Worker</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Select Team Member / User
                    </label>
                    <div className="relative">
                      <select
                        value={filterTeamMember}
                        onChange={(e) => setFilterTeamMember(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="All Team Members">All Team Members</option>
                        <option value="Abhilash K.">Abhilash K. Ant...</option>
                        <option value="Jayasurya V">Jayasurya V</option>
                        <option value="Soman P">Soman P</option>
                        <option value="Kavya Warrier">Kavya Warrier</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground/80 leading-relaxed pt-1">
                    Assignment details are unavailable for some records.
                  </p>
                </div>
              )}

              {/* TAB 4: SCHEME */}
              {activeTab === "scheme" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Scheme Department
                    </label>
                    <div className="relative">
                      <select
                        value={filterDepartment}
                        onChange={(e) => setFilterDepartment(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="All Departments">All Departments</option>
                        <option value="Housing & Energy">Housing & Energy</option>
                        <option value="Agriculture">Agriculture</option>
                        <option value="Food Security">Food Security</option>
                        <option value="Health & Welfare">Health & Welfare</option>
                        <option value="Social Empowerment">Social Empowerment</option>
                        <option value="Fisheries & Maritime">Fisheries & Maritime</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Scheme Category
                    </label>
                    <div className="relative">
                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="All Categories">All Categories</option>
                        <option value="Central Schemes">Central Schemes</option>
                        <option value="State Schemes">State Schemes</option>
                        <option value="Scholarships">Scholarships</option>
                        <option value="Pensions">Pensions</option>
                        <option value="Loans & Credit">Loans & Credit</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Scheme
                    </label>
                    <div className="relative">
                      <select
                        value={filterScheme}
                        onChange={(e) => setFilterScheme(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="All Schemes">All Schemes</option>
                        <option value="Subhadra Yojana">Subhadra Yojana</option>
                        <option value="Karunya Health Scheme">Karunya Health Scheme</option>
                        <option value="PM SVANidhi">PM SVANidhi</option>
                        <option value="PM Awas Yojana (Gramin)">PM Awas Yojana (Gramin)</option>
                        <option value="PM Vishwakarma">PM Vishwakarma</option>
                        <option value="PM Kisan Samman Nidhi">PM Kisan Samman Nidhi</option>
                        <option value="PM Garib Kalyan Anna Yojana">PM Garib Kalyan Anna Yojana</option>
                        <option value="PM Surya Ghar: Muft Bijli Yojana">PM Surya Ghar: Muft Bijli Yojana</option>
                        <option value="Ayushman Bharat PM-JAY">Ayushman Bharat PM-JAY</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: SORT */}
              {activeTab === "sort" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Group By
                    </label>
                    <div className="relative">
                      <select
                        value={filterGroupBy}
                        onChange={(e) => setFilterGroupBy(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="Type">Type</option>
                        <option value="Scheme">Scheme</option>
                        <option value="Location">Location</option>
                        <option value="Date">Date</option>
                        <option value="None">None</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      Sort By
                    </label>
                    <div className="relative">
                      <select
                        value={filterSortBy}
                        onChange={(e) => setFilterSortBy(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="Name">Name</option>
                        <option value="Date">Date</option>
                        <option value="Attention Type">Attention Type</option>
                        <option value="Scheme">Scheme</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                      Sort Order
                    </label>
                    <div className="space-y-2">
                      <div
                        onClick={() => setFilterSortOrder("asc")}
                        className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                          filterSortOrder === "asc"
                            ? "border-primary/50 bg-primary/5 text-primary font-semibold dark:bg-primary/10"
                            : "border-transparent hover:bg-accent/40 text-foreground"
                        }`}
                      >
                        <span>↑ A to Z</span>
                        <div
                          className={`h-4 w-4 rounded-full border flex items-center justify-center transition-colors ${
                            filterSortOrder === "asc"
                              ? "border-primary bg-primary text-white"
                              : "border-muted-foreground/40 bg-transparent"
                          }`}
                        >
                          {filterSortOrder === "asc" && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </div>

                      <div
                        onClick={() => setFilterSortOrder("desc")}
                        className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                          filterSortOrder === "desc"
                            ? "border-primary/50 bg-primary/5 text-primary font-semibold dark:bg-primary/10"
                            : "border-transparent hover:bg-accent/40 text-foreground"
                        }`}
                      >
                        <span>↓ Z to A</span>
                        <div
                          className={`h-4 w-4 rounded-full border flex items-center justify-center transition-colors ${
                            filterSortOrder === "desc"
                              ? "border-primary bg-primary text-white"
                              : "border-muted-foreground/40 bg-transparent"
                          }`}
                        >
                          {filterSortOrder === "desc" && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sheet Footer Action Buttons */}
          <div className="flex items-center justify-between border-t border-border/80 px-6 py-4 bg-muted/15 mt-auto">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(false)}
              className="rounded-lg bg-primary px-6 py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-primary/90 transition-all cursor-pointer"
            >
              Apply Filters
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Detail View Sheet / Drawer when an Attention Item is clicked */}
      {selectedItem && (
        <Sheet open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
          <SheetContent side="right" className="w-full sm:max-w-md p-6 space-y-5 overflow-y-auto border-l border-border bg-card">
            <SheetHeader className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider uppercase text-primary">
                  {selectedItem.attentionType}
                </span>
                <span className="text-xs font-medium text-muted-foreground">{selectedItem.id}</span>
              </div>
              <SheetTitle className="font-display text-xl font-bold text-foreground">
                {selectedItem.name}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                {selectedItem.scheme} · {selectedItem.department}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-4 pt-2">
              <div className="rounded-xl border border-border/80 bg-muted/20 p-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status Reason:</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400">
                    {selectedItem.badgeLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Priority:</span>
                  <span className="font-bold">{selectedItem.priority}</span>
                </div>
                {selectedItem.requestedBy && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Requested By:</span>
                    <span className="font-semibold">{selectedItem.requestedBy}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Assigned User:</span>
                  <span className="font-semibold">{selectedItem.assignedUser} ({selectedItem.designation})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Location:</span>
                  <span className="font-semibold">
                    {selectedItem.location.district}, {selectedItem.location.mandalam}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date Logged:</span>
                  <span className="font-semibold">{selectedItem.date}</span>
                </div>
              </div>

              {selectedItem.details && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Attention Details
                  </h4>
                  <p className="text-xs leading-relaxed text-muted-foreground bg-card border border-border/80 rounded-xl p-3.5">
                    {selectedItem.details}
                  </p>
                </div>
              )}

              <div className="pt-3 space-y-2">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="w-full rounded-lg bg-primary py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-primary/90 transition-all cursor-pointer"
                >
                  {selectedItem.badgeType === "approval_required"
                    ? "Review & Confirm Deletion Approval"
                    : selectedItem.badgeType === "missing_docs"
                    ? "Upload / Request Missing Documents"
                    : selectedItem.badgeType === "verification"
                    ? "Verify Eligibility & Record"
                    : "Complete Attention Task"}
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}

      {/* Reassign Sheet to Assign to Another User */}
      {assigningItem && (
        <Sheet open={!!assigningItem} onOpenChange={() => setAssigningItem(null)}>
          <SheetContent side="right" className="w-full sm:max-w-md p-6 space-y-5 overflow-y-auto border-l border-border bg-card">
            <SheetHeader className="space-y-1">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <UserPlus className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Reassign Attention Item</span>
              </div>
              <SheetTitle className="font-display text-lg font-bold text-foreground">
                Assign to Another User
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Reassign task for <span className="font-semibold text-foreground">{assigningItem.name}</span> ({assigningItem.scheme}) to another team member or designation.
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground block">Select Team Member / User</label>
                <select
                  value={newAssignedUser}
                  onChange={(e) => setNewAssignedUser(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="Abhilash K.">Abhilash K. Antony</option>
                  <option value="Jayasurya V">Jayasurya V</option>
                  <option value="Soman P">Soman P</option>
                  <option value="Kavya Warrier">Kavya Warrier</option>
                  <option value="K. Krishnan">K. Krishnan</option>
                  <option value="Anjali Nair">Anjali Nair</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground block">Select Designation</label>
                <select
                  value={newDesignation}
                  onChange={(e) => setNewDesignation(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="State Admin">State Admin</option>
                  <option value="District Co-ordinator">District Co-ordinator</option>
                  <option value="Assembly Leader">Assembly Leader</option>
                  <option value="Panchayat Leader">Panchayat Leader</option>
                  <option value="Booth Worker">Booth Worker</option>
                </select>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAssigningItem(null)}
                  className="rounded-lg border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-accent transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReassign}
                  className="rounded-lg bg-primary px-5 py-2 text-xs font-bold text-white shadow-2xs hover:bg-primary/90 transition-all cursor-pointer"
                >
                  Save & Assign
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
