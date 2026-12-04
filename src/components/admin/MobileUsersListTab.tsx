import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Users,
  Search,
  Filter,
  Landmark,
  Award,
  Sparkles,
  Phone,
  ChevronRight,
  ChevronLeft,
  Calendar,
  X,
  MessageCircle,
  Map,
  RotateCcw,
  UserCheck,
  MapPin,
  Activity,
  SlidersHorizontal,
  Check,
  ChevronDown,
  ArrowUpDown,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { mockUsers, userCategorySummary, AppUser, UserCategory, isBjpMemberUser } from "@/data/users";
import { districts } from "@/data/geo";
import { FilterChip } from "./MobileAppliedFiltersScope";
import { MobileFilterPicker } from "./MobileFilterPicker";
import { PartyFlagIcon } from "@/components/common/PartyFlagIcon";

function getUserApplicationStats(user: { id: string; name: string; mobile?: string }) {
  const seed = (user.id + (user.name || "") + (user.mobile || "")).split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const total = (seed % 15) + 4;
  const approved = Math.floor(total * 0.45) + (seed % 2);
  const rejected = Math.max(0, Math.floor(total * 0.15) - (seed % 2));
  const inReview = Math.floor(total * 0.25);
  const pending = Math.max(0, total - (approved + rejected + inReview));

  return {
    total,
    approved,
    rejected,
    inReview,
    pending,
  };
}

interface MobileUsersListTabProps {
  onSelectUser?: (user: AppUser) => void;
  periodText?: string;
  onOpenDatePicker?: () => void;
  onStepPeriod?: (direction: number) => void;
}

type TabCategory = "status" | "location" | "user" | "scheme" | "group_sort";

export function MobileUsersListTab({
  onSelectUser,
  periodText = "1 Oct - 7 Oct 2026",
  onOpenDatePicker,
  onStepPeriod,
}: MobileUsersListTabProps) {
  const { lang } = useLang();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | UserCategory>("all");
  const [selectedUserDetail, setSelectedUserDetail] = useState<AppUser | null>(null);

  // Applied Filter & Sort States
  const [appliedStatus, setAppliedStatus] = useState<string>("all");
  const [appliedLocationLevel, setAppliedLocationLevel] = useState<string>("state");
  const [appliedRegion, setAppliedRegion] = useState<string>("all");
  const [appliedOrgDistrict, setAppliedOrgDistrict] = useState<string>("all");
  const [appliedMandalam, setAppliedMandalam] = useState<string>("all");
  const [appliedArea, setAppliedArea] = useState<string>("all");
  const [appliedWard, setAppliedWard] = useState<string>("all");
  const [appliedDesignation, setAppliedDesignation] = useState<string>("all");
  const [appliedRole, setAppliedRole] = useState<string>("all");
  const [appliedUserStatus, setAppliedUserStatus] = useState<string>("all");
  const [appliedDepartment, setAppliedDepartment] = useState<string>("all");
  const [appliedSchemeCategory, setAppliedSchemeCategory] = useState<string>("all");
  const [appliedScheme, setAppliedScheme] = useState<string>("all");
  const [appliedGroupBy, setAppliedGroupBy] = useState<string>("none");
  const [appliedSortBy, setAppliedSortBy] = useState<string>("applications"); // 'applications' | 'beneficiaries' | 'pending' | 'in_review' | 'rejected' | 'user_name'
  const [appliedSortOrder, setAppliedSortOrder] = useState<"asc" | "desc">("asc");
  const [isUserSortManual, setIsUserSortManual] = useState<boolean>(false);

  // Bottom Sheet Controls & Draft States
  const [showFilterBottomSheet, setShowFilterBottomSheet] = useState(false);
  const [activeTab, setActiveTab] = useState<TabCategory>("status");

  const [draftStatus, setDraftStatus] = useState<string>("all");
  const [draftLocationLevel, setDraftLocationLevel] = useState<string>("state");
  const [draftRegion, setDraftRegion] = useState<string>("all");
  const [draftOrgDistrict, setDraftOrgDistrict] = useState<string>("all");
  const [draftMandalam, setDraftMandalam] = useState<string>("all");
  const [draftArea, setDraftArea] = useState<string>("all");
  const [draftWard, setDraftWard] = useState<string>("all");
  const [draftDesignation, setDraftDesignation] = useState<string>("all");
  const [draftRole, setDraftRole] = useState<string>("all");
  const [draftUserStatus, setDraftUserStatus] = useState<string>("all");
  const [draftDepartment, setDraftDepartment] = useState<string>("all");
  const [draftSchemeCategory, setDraftSchemeCategory] = useState<string>("all");
  const [draftScheme, setDraftScheme] = useState<string>("all");
  const [draftGroupBy, setDraftGroupBy] = useState<string>("none");
  const [draftSortBy, setDraftSortBy] = useState<string>("applications");
  const [draftSortOrder, setDraftSortOrder] = useState<"asc" | "desc">("asc");
  const [draftIsManualSort, setDraftIsManualSort] = useState<boolean>(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const toggleGroupExpand = (key: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const [internalPeriodIndex, setInternalPeriodIndex] = useState(2);
  const [internalPeriod, setInternalPeriod] = useState<string | null>(null);

  useEffect(() => {
    setInternalPeriod(null);
  }, [periodText]);

  const PERIOD_PRESETS = [
    "Today (ഇന്ന്)",
    "Yesterday (ഇന്നലെ)",
    periodText || "1 Oct - 7 Oct 2026",
    "This Month (ഈ മാസം)",
    "Sep 2026",
    "Aug 2026",
    "Jul 2026",
    "This Year (ഈ വർഷം)",
  ];

  const displayPeriodText = internalPeriod || periodText || "1 Oct - 7 Oct 2026";

  const handleStepPeriodInternal = (direction: number) => {
    if (onStepPeriod) {
      onStepPeriod(direction);
    }
    const nextIdx = (internalPeriodIndex + direction + PERIOD_PRESETS.length) % PERIOD_PRESETS.length;
    setInternalPeriodIndex(nextIdx);
    setInternalPeriod(PERIOD_PRESETS[nextIdx]);
  };

  // Sync draft states when opening bottom sheet
  const openBottomSheet = (initialTab: TabCategory = "status") => {
    setActiveTab(initialTab);
    setDraftStatus(appliedStatus);
    setDraftLocationLevel(appliedLocationLevel);
    setDraftRegion(appliedRegion);
    setDraftOrgDistrict(appliedOrgDistrict);
    setDraftMandalam(appliedMandalam);
    setDraftArea(appliedArea);
    setDraftWard(appliedWard);
    setDraftDesignation(appliedDesignation);
    setDraftRole(appliedRole);
    setDraftUserStatus(appliedUserStatus);
    setDraftDepartment(appliedDepartment);
    setDraftSchemeCategory(appliedSchemeCategory);
    setDraftScheme(appliedScheme);
    setDraftGroupBy(appliedGroupBy);
    setDraftSortBy(appliedSortBy);
    setDraftSortOrder(appliedSortOrder);
    setDraftIsManualSort(isUserSortManual);
    setShowFilterBottomSheet(true);
  };

  // Check if any filter is active
  const isFilterActive = useMemo(() => {
    return (
      appliedStatus !== "all" ||
      appliedLocationLevel !== "state" ||
      appliedRegion !== "all" ||
      appliedOrgDistrict !== "all" ||
      appliedMandalam !== "all" ||
      appliedArea !== "all" ||
      appliedWard !== "all" ||
      appliedDesignation !== "all" ||
      appliedRole !== "all" ||
      appliedUserStatus !== "all" ||
      appliedDepartment !== "all" ||
      appliedSchemeCategory !== "all" ||
      appliedScheme !== "all" ||
      selectedCategory !== "all"
    );
  }, [
    appliedStatus,
    appliedLocationLevel,
    appliedRegion,
    appliedOrgDistrict,
    appliedMandalam,
    appliedArea,
    appliedWard,
    appliedDesignation,
    appliedRole,
    appliedUserStatus,
    appliedDepartment,
    appliedSchemeCategory,
    appliedScheme,
    selectedCategory,
  ]);

  // Handle Apply Filter Action
  const handleApplyFilter = () => {
    setAppliedStatus(draftStatus);
    setAppliedLocationLevel(draftLocationLevel);
    setAppliedRegion(draftRegion);
    setAppliedOrgDistrict(draftOrgDistrict);
    setAppliedMandalam(draftMandalam);
    setAppliedArea(draftArea);
    setAppliedWard(draftWard);
    setAppliedDesignation(draftDesignation);
    setAppliedRole(draftRole);
    setAppliedUserStatus(draftUserStatus);
    setAppliedDepartment(draftDepartment);
    setAppliedSchemeCategory(draftSchemeCategory);
    setAppliedScheme(draftScheme);
    setAppliedGroupBy(draftGroupBy);
    setAppliedSortBy(draftSortBy);
    setIsUserSortManual(draftIsManualSort);

    // Dynamic sorting order logic:
    // If user manually chose a sort order, preserve it.
    // Else if any filter is active in draft, switch numeric sorting to 'desc' (High to Low).
    // Otherwise reset to 'asc' (Low to High).
    const willHaveActiveFilter =
      draftStatus !== "all" ||
      draftLocationLevel !== "state" ||
      draftRegion !== "all" ||
      draftOrgDistrict !== "all" ||
      draftMandalam !== "all" ||
      draftArea !== "all" ||
      draftWard !== "all" ||
      draftDesignation !== "all" ||
      draftRole !== "all" ||
      draftUserStatus !== "all" ||
      draftDepartment !== "all" ||
      draftSchemeCategory !== "all" ||
      draftScheme !== "all" ||
      selectedCategory !== "all";

    if (draftIsManualSort) {
      setAppliedSortOrder(draftSortOrder);
    } else if (willHaveActiveFilter && draftSortBy !== "user_name") {
      setAppliedSortOrder("desc");
    } else {
      setAppliedSortOrder(draftSortOrder);
    }

    setShowFilterBottomSheet(false);
  };

  // Handle Reset All Action
  const handleResetAll = () => {
    setDraftStatus("all");
    setDraftLocationLevel("state");
    setDraftRegion("all");
    setDraftOrgDistrict("all");
    setDraftMandalam("all");
    setDraftArea("all");
    setDraftWard("all");
    setDraftDesignation("all");
    setDraftRole("all");
    setDraftUserStatus("all");
    setDraftDepartment("all");
    setDraftSchemeCategory("all");
    setDraftScheme("all");
    setDraftGroupBy("none");
    setDraftSortBy("applications");
    setDraftSortOrder("asc");
    setDraftIsManualSort(false);
  };

  const handleClearAllFilters = () => {
    setAppliedStatus("all");
    setAppliedLocationLevel("state");
    setAppliedRegion("all");
    setAppliedOrgDistrict("all");
    setAppliedMandalam("all");
    setAppliedArea("all");
    setAppliedWard("all");
    setAppliedDesignation("all");
    setAppliedRole("all");
    setAppliedUserStatus("all");
    setAppliedDepartment("all");
    setAppliedSchemeCategory("all");
    setAppliedScheme("all");
    setSelectedCategory("all");
    setSearchQuery("");
    setAppliedGroupBy("none");
    setAppliedSortBy("applications");
    setAppliedSortOrder("asc");
    setIsUserSortManual(false);
  };

  // Filter & Sort users
  const filteredUsers = useMemo(() => {
    const list = mockUsers.filter((user) => {
      const stats = getUserApplicationStats(user);

      // Status Filter
      if (appliedStatus !== "all") {
        if (appliedStatus === "total" && stats.total === 0) return false;
        if (appliedStatus === "pending" && stats.pending === 0) return false;
        if (appliedStatus === "in_review" && stats.inReview === 0) return false;
        if (appliedStatus === "approved" && stats.approved === 0) return false;
        if (appliedStatus === "rejected" && stats.rejected === 0) return false;
      }

      // Location Level Filters
      if (appliedLocationLevel === "region" && appliedRegion !== "all") {
        const isMatch = user.districtNameEn.toLowerCase().includes(appliedRegion.toLowerCase());
        if (!isMatch) return false;
      }
      if (
        (appliedLocationLevel === "district" ||
          appliedLocationLevel === "mandalam" ||
          appliedLocationLevel === "area" ||
          appliedLocationLevel === "ward") &&
        appliedOrgDistrict !== "all"
      ) {
        if (user.districtId !== appliedOrgDistrict) return false;
      }

      // User Designation Filter
      if (appliedDesignation !== "all") {
        const query = appliedDesignation.toLowerCase();
        const matchesDesig =
          user.designationEn.toLowerCase().includes(query) ||
          user.designationMl.toLowerCase().includes(query);
        if (!matchesDesig) return false;
      }

      // Category filter
      if (selectedCategory !== "all") {
        if (selectedCategory === "bjp_member") {
          if (!isBjpMemberUser(user)) return false;
        } else if (selectedCategory === "peoples_representative") {
          const isRep =
            user.category === "peoples_representative" ||
            user.designationEn.toLowerCase().includes("mp") ||
            user.designationEn.toLowerCase().includes("mla") ||
            user.designationEn.toLowerCase().includes("minister") ||
            user.designationEn.toLowerCase().includes("councilor") ||
            user.designationEn.toLowerCase().includes("panchayat") ||
            user.designationEn.toLowerCase().includes("representative");
          if (!isRep) return false;
        } else if (selectedCategory === "politician") {
          const isPol =
            user.category === "politician" ||
            user.category === "bjp_member" ||
            user.category === "other_party_member";
          if (!isPol) return false;
        } else if (user.category !== selectedCategory) {
          return false;
        }
      }

      // Search term filter
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        const matchesName =
          user.name.toLowerCase().includes(query) || user.nameMl.toLowerCase().includes(query);
        const matchesDesignation =
          user.designationEn.toLowerCase().includes(query) ||
          user.designationMl.toLowerCase().includes(query);
        const matchesLocation =
          user.constituencyEn.toLowerCase().includes(query) ||
          user.constituencyMl.toLowerCase().includes(query) ||
          user.districtNameEn.toLowerCase().includes(query) ||
          user.districtNameMl.toLowerCase().includes(query);
        const matchesMobile = user.mobile.includes(query);

        return matchesName || matchesDesignation || matchesLocation || matchesMobile;
      }

      return true;
    });

    // Sorting Logic
    list.sort((a, b) => {
      const statsA = getUserApplicationStats(a);
      const statsB = getUserApplicationStats(b);

      let valA: number | string = 0;
      let valB: number | string = 0;

      switch (appliedSortBy) {
        case "beneficiaries":
          valA = statsA.approved;
          valB = statsB.approved;
          break;
        case "pending":
          valA = statsA.pending;
          valB = statsB.pending;
          break;
        case "in_review":
          valA = statsA.inReview;
          valB = statsB.inReview;
          break;
        case "rejected":
          valA = statsA.rejected;
          valB = statsB.rejected;
          break;
        case "user_name":
          valA = a.name.toLowerCase();
          valB = b.name.toLowerCase();
          break;
        case "applications":
        default:
          valA = statsA.total;
          valB = statsB.total;
          break;
      }

      if (typeof valA === "number" && typeof valB === "number") {
        if (valA !== valB) {
          return appliedSortOrder === "asc" ? valA - valB : valB - valA;
        }
        // Tie-breaker: Name alphabetical
        return a.name.localeCompare(b.name);
      } else {
        const cmp = String(valA).localeCompare(String(valB));
        return appliedSortOrder === "asc" ? cmp : -cmp;
      }
    });

    return list;
  }, [
    appliedStatus,
    appliedLocationLevel,
    appliedRegion,
    appliedOrgDistrict,
    appliedDesignation,
    selectedCategory,
    searchQuery,
    appliedSortBy,
    appliedSortOrder,
  ]);

  // Helper for rendering application status badges consistently
  const renderStatusBadges = (
    stats: { total: number; approved: number; rejected: number; inReview: number; pending: number },
    currentStatusFilter: string
  ) => {
    if (currentStatusFilter === "all") {
      return (
        <div className="flex items-center gap-1 shrink-0">
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#1b255a] bg-[#1b255a] text-white shadow-2xs" title={lang === "ml" ? `ആകെ: ${stats.total}` : `Total: ${stats.total}`}>
            {stats.total}
          </span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#00875A] bg-[#00875A] text-white shadow-2xs" title={lang === "ml" ? `അംഗീകരിച്ചു: ${stats.approved}` : `Beneficiaries: ${stats.approved}`}>
            {stats.approved}
          </span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#FF2C2C] bg-[#FF2C2C] text-white shadow-2xs" title={lang === "ml" ? `നിരസിച്ചു: ${stats.rejected}` : `Rejected: ${stats.rejected}`}>
            {stats.rejected}
          </span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#3b82f6] bg-[#3b82f6] text-white shadow-2xs" title={lang === "ml" ? `പരിശോധനയിൽ: ${stats.inReview}` : `In Review: ${stats.inReview}`}>
            {stats.inReview}
          </span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#ff5500] bg-[#ff5500] text-white shadow-2xs" title={lang === "ml" ? `പെൻഡിംഗ്: ${stats.pending}` : `Pending: ${stats.pending}`}>
            {stats.pending}
          </span>
        </div>
      );
    }

    if (currentStatusFilter === "total") {
      return (
        <div className="flex items-center gap-1 shrink-0">
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#1b255a] bg-[#1b255a] text-white shadow-2xs" title={lang === "ml" ? `ആകെ: ${stats.total}` : `Total: ${stats.total}`}>
            {stats.total}
          </span>
        </div>
      );
    }

    if (currentStatusFilter === "approved") {
      return (
        <div className="flex items-center gap-1 shrink-0">
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#1b255a] bg-[#1b255a] text-white shadow-2xs" title={lang === "ml" ? `ആകെ: ${stats.total}` : `Total: ${stats.total}`}>
            {stats.total}
          </span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#00875A] bg-[#00875A] text-white shadow-2xs" title={lang === "ml" ? `അംഗീകരിച്ചു: ${stats.approved}` : `Beneficiaries: ${stats.approved}`}>
            {stats.approved}
          </span>
        </div>
      );
    }

    if (currentStatusFilter === "rejected") {
      return (
        <div className="flex items-center gap-1 shrink-0">
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#1b255a] bg-[#1b255a] text-white shadow-2xs" title={lang === "ml" ? `ആകെ: ${stats.total}` : `Total: ${stats.total}`}>
            {stats.total}
          </span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#FF2C2C] bg-[#FF2C2C] text-white shadow-2xs" title={lang === "ml" ? `നിരസിച്ചു: ${stats.rejected}` : `Rejected: ${stats.rejected}`}>
            {stats.rejected}
          </span>
        </div>
      );
    }

    if (currentStatusFilter === "in_review") {
      return (
        <div className="flex items-center gap-1 shrink-0">
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#1b255a] bg-[#1b255a] text-white shadow-2xs" title={lang === "ml" ? `ആകെ: ${stats.total}` : `Total: ${stats.total}`}>
            {stats.total}
          </span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#3b82f6] bg-[#3b82f6] text-white shadow-2xs" title={lang === "ml" ? `പരിശോധനയിൽ: ${stats.inReview}` : `In Review: ${stats.inReview}`}>
            {stats.inReview}
          </span>
        </div>
      );
    }

    if (currentStatusFilter === "pending") {
      return (
        <div className="flex items-center gap-1 shrink-0">
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#1b255a] bg-[#1b255a] text-white shadow-2xs" title={lang === "ml" ? `ആകെ: ${stats.total}` : `Total: ${stats.total}`}>
            {stats.total}
          </span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#ff5500] bg-[#ff5500] text-white shadow-2xs" title={lang === "ml" ? `പെൻഡിംഗ്: ${stats.pending}` : `Pending: ${stats.pending}`}>
            {stats.pending}
          </span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1 shrink-0">
        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black leading-none border border-[#1b255a] bg-[#1b255a] text-white shadow-2xs">
          {stats.total}
        </span>
      </div>
    );
  };

  // Grouping logic for when appliedGroupBy !== 'none'
  const groupedUsers = useMemo(() => {
    if (appliedGroupBy === "none") return null;

    const groups: Record<
      string,
      {
        key: string;
        nameEn: string;
        nameMl: string;
        users: AppUser[];
        stats: { total: number; approved: number; rejected: number; inReview: number; pending: number };
      }
    > = {};

    filteredUsers.forEach((user) => {
      let groupKey = "Other";
      let nameEn = "Other";
      let nameMl = "മറ്റുള്ളവ";

      if (appliedGroupBy === "region") {
        const dName = user.districtNameEn.toLowerCase();
        if (dName.includes("kannur") || dName.includes("kasaragod") || dName.includes("kozhikode") || dName.includes("wayanad")) {
          groupKey = "North Kerala";
          nameEn = "North Kerala";
          nameMl = "വടക്കൻ കേരളം";
        } else if (dName.includes("ernakulam") || dName.includes("thrissur") || dName.includes("palakkad") || dName.includes("malappuram") || dName.includes("kottayam") || dName.includes("idukki")) {
          groupKey = "Central Kerala";
          nameEn = "Central Kerala";
          nameMl = "മധ്യ കേരളം";
        } else {
          groupKey = "South Kerala";
          nameEn = "South Kerala";
          nameMl = "തെക്കൻ കേരളം";
        }
      } else if (appliedGroupBy === "district") {
        groupKey = user.districtId || user.districtNameEn;
        nameEn = user.districtNameEn;
        nameMl = user.districtNameMl;
      } else if (appliedGroupBy === "mandalam") {
        groupKey = user.constituencyEn;
        nameEn = user.constituencyEn;
        nameMl = user.constituencyMl;
      } else if (appliedGroupBy === "area") {
        groupKey = user.constituencyEn + " Area";
        nameEn = user.constituencyEn + " Area";
        nameMl = user.constituencyMl + " ഏരിയ";
      } else if (appliedGroupBy === "ward") {
        groupKey = user.constituencyEn + " Ward 1";
        nameEn = user.constituencyEn + " Ward 1";
        nameMl = user.constituencyMl + " വാർഡ് 1";
      } else if (appliedGroupBy === "level") {
        groupKey = user.category;
        nameEn = user.categoryLabelEn;
        nameMl = user.categoryLabelMl;
      }

      if (!groups[groupKey]) {
        groups[groupKey] = {
          key: groupKey,
          nameEn,
          nameMl,
          users: [],
          stats: { total: 0, approved: 0, rejected: 0, inReview: 0, pending: 0 },
        };
      }

      const uStats = getUserApplicationStats(user);
      groups[groupKey].users.push(user);
      groups[groupKey].stats.total += uStats.total;
      groups[groupKey].stats.approved += uStats.approved;
      groups[groupKey].stats.rejected += uStats.rejected;
      groups[groupKey].stats.inReview += uStats.inReview;
      groups[groupKey].stats.pending += uStats.pending;
    });

    return Object.values(groups);
  }, [filteredUsers, appliedGroupBy]);

  // Dynamic KPI counts calculation
  const categoryCounts = useMemo(() => {
    let multiplier = 1.0;
    const p = displayPeriodText.toLowerCase();
    if (p.includes("today") || p.includes("ഇന്ന്")) multiplier = 0.04;
    else if (p.includes("yesterday") || p.includes("ഇന്നലെ")) multiplier = 0.035;
    else if (p.includes("7 days") || p.includes("7 ദിവസം") || p.includes("1 oct")) multiplier = 0.22;
    else if (p.includes("this month") || p.includes("ഈ മാസം") || p.includes("month")) multiplier = 0.65;
    else if (p.includes("sep")) multiplier = 0.94;
    else if (p.includes("aug")) multiplier = 0.88;
    else if (p.includes("jul")) multiplier = 0.82;
    else if (p.includes("this year") || p.includes("ഈ വർഷം") || p.includes("year")) multiplier = 1.0;
    else {
      let hash = 0;
      for (let i = 0; i < displayPeriodText.length; i++) {
        hash = (hash << 5) - hash + displayPeriodText.charCodeAt(i);
      }
      multiplier = 0.1 + (Math.abs(hash) % 80) / 100;
    }

    return {
      total: Math.round(userCategorySummary.total * multiplier),
      public: Math.round(userCategorySummary.public * multiplier),
      politicians: Math.round(userCategorySummary.politicians * multiplier),
      peoples_representative: Math.round(userCategorySummary.peoples_representative * multiplier),
      bjp_member: Math.round(userCategorySummary.bjp_member * multiplier),
      other_party_member: Math.round(userCategorySummary.other_party_member * multiplier),
    };
  }, [displayPeriodText]);

  // Construct Filter Chips for the Applied Filters UI
  const appliedFilterChips = useMemo(() => {
    const chips: FilterChip[] = [];

    if (appliedStatus !== "all") {
      const statusLabels: Record<string, { en: string; ml: string }> = {
        total: { en: "Total Applications", ml: "ആകെ അപേക്ഷകൾ" },
        pending: { en: "Pending", ml: "പരിശോധനയിൽ" },
        in_review: { en: "In Review", ml: "പരിശോധനയിൽ" },
        approved: { en: "Beneficiaries", ml: "ഗുണഭോക്താക്കൾ" },
        rejected: { en: "Rejected", ml: "നിരസിച്ചു" },
      };
      const labelText = statusLabels[appliedStatus]
        ? lang === "ml"
          ? statusLabels[appliedStatus].ml
          : statusLabels[appliedStatus].en
        : appliedStatus;
      chips.push({
        id: "status",
        label: `Status: ${labelText}`,
        onRemove: () => setAppliedStatus("all"),
      });
    }

    if (appliedLocationLevel !== "state") {
      let locText = appliedLocationLevel;
      if (appliedLocationLevel === "region" && appliedRegion !== "all") {
        locText = `Region: ${appliedRegion}`;
      } else if (appliedOrgDistrict !== "all") {
        const dObj = districts.find((d) => d.id === appliedOrgDistrict);
        locText = `District: ${dObj ? (lang === "ml" ? dObj.ml : dObj.en) : appliedOrgDistrict}`;
      }
      chips.push({
        id: "location",
        label: locText,
        onRemove: () => {
          setAppliedLocationLevel("state");
          setAppliedRegion("all");
          setAppliedOrgDistrict("all");
          setAppliedMandalam("all");
          setAppliedArea("all");
          setAppliedWard("all");
        },
      });
    }

    if (appliedDesignation !== "all") {
      chips.push({
        id: "designation",
        label: `User: ${appliedDesignation}`,
        onRemove: () => setAppliedDesignation("all"),
      });
    }

    if (appliedDepartment !== "all") {
      chips.push({
        id: "department",
        label: `Department: ${appliedDepartment}`,
        onRemove: () => setAppliedDepartment("all"),
      });
    }

    if (appliedSchemeCategory !== "all") {
      chips.push({
        id: "schemeCategory",
        label: `Category: ${appliedSchemeCategory}`,
        onRemove: () => setAppliedSchemeCategory("all"),
      });
    }

    if (appliedScheme !== "all") {
      chips.push({
        id: "scheme",
        label: `Scheme: ${appliedScheme}`,
        onRemove: () => setAppliedScheme("all"),
      });
    }

    if (selectedCategory !== "all") {
      const categoryLabels: Record<UserCategory, { en: string; ml: string }> = {
        politician: { en: "Politicians", ml: "രാഷ്ട്രീയ നേതാക്കൾ" },
        peoples_representative: { en: "People's Rep.", ml: "ജനപ്രതിനിധികൾ" },
        bjp_member: { en: "BJP Members", ml: "ബി.ജെ.പി അംഗങ്ങൾ" },
        public: { en: "Public Citizens", ml: "പൊതുജനങ്ങൾ" },
        other_party_member: { en: "Other Party Members", ml: "മറ്റ് പാർട്ടി അംഗങ്ങൾ" },
      };
      chips.push({
        id: "category",
        label: `Category: ${lang === "ml" ? categoryLabels[selectedCategory].ml : categoryLabels[selectedCategory].en}`,
        onRemove: () => setSelectedCategory("all"),
      });
    }

    if (searchQuery.trim() !== "") {
      chips.push({
        id: "search",
        label: `Search: "${searchQuery.trim()}"`,
        onRemove: () => setSearchQuery(""),
      });
    }

    return chips;
  }, [
    appliedStatus,
    appliedLocationLevel,
    appliedRegion,
    appliedOrgDistrict,
    appliedDesignation,
    appliedScheme,
    selectedCategory,
    searchQuery,
    lang,
  ]);

  const getUserBadge = (user: AppUser) => {
    if (user.badgeEn) {
      if (user.badgeEn === "Party Member") {
        return null;
      }
      const label = lang === "ml" && user.badgeMl ? user.badgeMl : user.badgeEn;
      let bg = "bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-200 border-orange-300 dark:border-orange-800";
      let dot = "bg-orange-500";

      if (user.badgeEn === "People's Rep" || user.badgeEn === "Peoples Rep") {
        bg = "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
        dot = "bg-emerald-500";
      } else if (user.badgeEn === "Former MLA") {
        bg = "bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800";
        dot = "bg-purple-500";
      } else if (user.badgeEn === "MP") {
        bg = "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
        dot = "bg-emerald-500";
      } else if (user.badgeEn === "MLA") {
        bg = "bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800";
        dot = "bg-blue-500";
      }

      return { label, bg, dot };
    }

    switch (user.category) {
      case "politician":
        return {
          label: lang === "ml" ? "രാഷ്ട്രീയ നേതാവ്" : "Politician",
          bg: "bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800",
          dot: "bg-purple-500",
        };
      case "peoples_representative":
        return {
          label: lang === "ml" ? "ജനപ്രതിനിധി" : "People's Rep",
          bg: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
          dot: "bg-emerald-500",
        };
      case "bjp_member":
        return null;
      case "other_party_member":
        return {
          label: lang === "ml" ? "മറ്റ് പാർട്ടി അംഗം" : "Other Party Member",
          bg: "bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800",
          dot: "bg-amber-500",
        };
      case "public":
      default:
        return {
          label: lang === "ml" ? "പൊതുജനം" : "Public",
          bg: "bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800",
          dot: "bg-blue-500",
        };
    }
  };

  const renderUserCard = (user: AppUser) => {
    const badge = getUserBadge(user);
    const stats = getUserApplicationStats(user);
    return (
      <div
        key={user.id}
        onClick={() => {
          setSelectedUserDetail(user);
          if (onSelectUser) onSelectUser(user);
        }}
        className="group relative rounded-lg border border-border bg-card p-2.5 shadow-2xs hover:border-orange-500/60 transition-all cursor-pointer space-y-1.5"
      >
        {/* Card Top Row: Avatar, Name & Category Badge / Status Badges */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 font-extrabold text-xs border border-orange-500/20 shadow-xs overflow-hidden">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-full w-full object-cover rounded-lg"
                />
              ) : (
                user.name.charAt(0)
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h3 className="text-xs font-extrabold text-foreground truncate group-hover:text-orange-600 transition-colors">
                  {lang === "ml" ? user.nameMl : user.name}
                </h3>
                {isBjpMemberUser(user) && (
                  <PartyFlagIcon className="h-3.5 w-5 rounded-[2px]" />
                )}
              </div>
              <p className="text-[10px] font-semibold text-muted-foreground leading-tight truncate">
                {lang === "ml" ? user.designationMl : user.designationEn}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {badge && (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold border shrink-0 ${badge.bg}`}
              >
                <span>{badge.label}</span>
              </span>
            )}
            {renderStatusBadges(stats, appliedStatus)}
          </div>
        </div>

        {/* Location & Contact Info Row */}
        <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-border/40 text-[9.5px]">
          <div className="flex items-center gap-1 text-muted-foreground truncate">
            <span className="truncate font-medium">
              {lang === "ml" ? user.constituencyMl : user.constituencyEn},{" "}
              {lang === "ml" ? user.districtNameMl : user.districtNameEn}
            </span>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground truncate justify-end">
            <Phone className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold text-foreground">{user.mobile}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-1.5 animate-in fade-in duration-200">
      {/* Top Header matching Dashboard layout: Date Title (Left) + Stepper & Controls (Right) */}
      <div className="flex items-center justify-between gap-2 py-1 my-0.5">
        {/* Left Side: Bold Date/Period Title */}
        <button
          type="button"
          onClick={onOpenDatePicker}
          className="font-display text-[10px] sm:text-[11px] font-semibold text-[#0a0f1d] dark:text-white tracking-tight leading-none text-left hover:text-[#ff5500] transition-colors cursor-pointer whitespace-nowrap truncate min-w-0"
          title="Click to Open Date Picker"
        >
          {displayPeriodText}
        </button>

        {/* Right Side: Circular Action Buttons (Previous, Next, Calendar, Unified Filter & Sort) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Left Arrow (Previous Period) */}
          <button
            type="button"
            onClick={() => handleStepPeriodInternal(-1)}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-orange-100 dark:border-slate-800 bg-orange-50/50 dark:bg-slate-900 text-orange-600 hover:bg-orange-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shadow-2xs"
            title="Previous Period"
          >
            <ChevronLeft className="h-3 w-3 stroke-[2.5]" />
          </button>

          {/* Right Arrow (Next Period) */}
          <button
            type="button"
            onClick={() => handleStepPeriodInternal(1)}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-orange-100 dark:border-slate-800 bg-orange-50/50 dark:bg-slate-900 text-orange-600 hover:bg-orange-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shadow-2xs"
            title="Next Period"
          >
            <ChevronRight className="h-3 w-3 stroke-[2.5]" />
          </button>

          {/* Calendar Icon Button */}
          <button
            type="button"
            onClick={onOpenDatePicker}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-orange-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-[#ff5500] hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-colors cursor-pointer shadow-2xs"
            title="Open Date Picker"
          >
            <Calendar className="h-3.5 w-3.5 stroke-[2.2]" />
          </button>

          {/* Single Unified Filter & Sort Toolbar Button */}
          <button
            type="button"
            onClick={() => openBottomSheet("status")}
            className={`relative flex h-6 w-6 items-center justify-center rounded-full border transition-all shadow-2xs cursor-pointer ${
              showFilterBottomSheet || isFilterActive
                ? "border-[#ff5500] bg-[#ff5500] text-white ring-2 ring-orange-500/30"
                : "border-orange-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-[#ff5500] hover:bg-orange-50"
            }`}
            title="Filter & Sort"
          >
            <SlidersHorizontal className={`h-3.5 w-3.5 stroke-[2.2] ${isFilterActive || showFilterBottomSheet ? "text-white" : "text-[#ff5500]"}`} />

            {appliedFilterChips.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#ff5500] text-[9px] font-black text-white ring-2 ring-white dark:ring-slate-900">
                {appliedFilterChips.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Applied Filter Chips Bar */}
      {(appliedFilterChips.length > 0 || appliedGroupBy !== "none" || isUserSortManual || appliedSortBy !== "user_name") && (
        <div className="flex items-center justify-between gap-1.5 py-1 px-1.5 rounded-xl bg-orange-50/60 dark:bg-slate-900/60 border border-orange-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1 min-w-0 flex-1">
            {appliedFilterChips.map((chip) => (
              <span
                key={chip.id}
                onClick={() => {
                  if (chip.id === "status") openBottomSheet("status");
                  else if (chip.id === "location") openBottomSheet("location");
                  else if (chip.id === "designation") openBottomSheet("user");
                  else if (chip.id === "scheme" || chip.id === "department" || chip.id === "schemeCategory") openBottomSheet("scheme");
                  else openBottomSheet("group_sort");
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-orange-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-orange-900 dark:text-orange-200 shadow-2xs cursor-pointer hover:border-orange-400 transition-colors capitalize"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    chip.onRemove();
                  }}
                  className="rounded-full p-0.5 hover:bg-orange-100 dark:hover:bg-slate-700 text-orange-600 dark:text-orange-400"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pl-1 border-l border-orange-200/60 dark:border-slate-700">
            <button
              type="button"
              onClick={() => openBottomSheet("group_sort")}
              className={`flex h-5.5 w-5.5 items-center justify-center rounded-full border transition-all shadow-2xs cursor-pointer ${
                appliedSortBy !== "user_name" || appliedSortOrder !== "asc" || appliedGroupBy !== "none" || isUserSortManual
                  ? "border-[#ff5500] bg-white dark:bg-slate-800 text-[#ff5500] ring-1 ring-orange-500/30 font-bold"
                  : "border-orange-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#ff5500] hover:bg-orange-50"
              }`}
              title={lang === "ml" ? "ക്രമീകരിക്കുക" : "Sort & Group"}
            >
              <ArrowUpDown className="h-3 w-3 stroke-[2.2]" />
            </button>
            <button
              type="button"
              onClick={handleClearAllFilters}
              className="text-[10px] font-extrabold text-[#ff5500] hover:underline shrink-0 px-1 cursor-pointer whitespace-nowrap"
            >
              {lang === "ml" ? "വ്യക്തമാക്കുക" : "Clear All"}
            </button>
          </div>
        </div>
      )}

      {/* 6 Category KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
        {/* 1. Total Users KPI Card */}
        <div className="p-2 rounded-lg border border-border bg-card text-left shadow-2xs flex flex-col justify-between min-h-[58px]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[10.5px] font-bold text-muted-foreground truncate">
              {lang === "ml" ? "ഉപയോക്താക്കൾ" : "Total Users"}
            </span>
            <div className="h-4.5 w-4.5 rounded-md bg-gradient-to-br from-orange-500 to-[#ff5500] flex items-center justify-center text-white shrink-0 shadow-2xs">
              <Users className="h-2.5 w-2.5 stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="text-xs sm:text-[13px] font-extrabold text-foreground leading-tight mt-0.5">
              {categoryCounts.total.toLocaleString()}
            </div>
            <p className="text-[8.5px] sm:text-[9px] font-semibold text-orange-700 dark:text-orange-300 truncate mt-[1px]">
              {lang === "ml" ? "എല്ലാ രജിസ്റ്റർ ചെയ്തവരും" : "All Registered Users"}
            </p>
          </div>
        </div>

        {/* 2. Public Citizens KPI Card */}
        <div className="p-2 rounded-lg border border-border bg-card text-left shadow-2xs flex flex-col justify-between min-h-[58px]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[10.5px] font-bold text-muted-foreground truncate">
              {lang === "ml" ? "പൊതുജനനങ്ങൾ" : "Public Citizens"}
            </span>
            <div className="h-4.5 w-4.5 rounded-md bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white shrink-0 shadow-2xs">
              <Users className="h-2.5 w-2.5 stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="text-xs sm:text-[13px] font-extrabold text-foreground leading-tight mt-0.5">
              {categoryCounts.public.toLocaleString()}
            </div>
            <p className="text-[8.5px] sm:text-[9px] font-semibold text-blue-700 dark:text-blue-300 truncate mt-[1px]">
              {lang === "ml" ? "പൗരന്മാരും അപേക്ഷകരും" : "Citizens & Applicants"}
            </p>
          </div>
        </div>

        {/* 3. Politicians KPI Card */}
        <div className="p-2 rounded-lg border border-border bg-card text-left shadow-2xs flex flex-col justify-between min-h-[58px]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[10.5px] font-bold text-muted-foreground truncate">
              {lang === "ml" ? "രാഷ്ട്രീയ നേതാക്കൾ" : "Politicians"}
            </span>
            <div className="h-4.5 w-4.5 rounded-md bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-2xs">
              <Landmark className="h-2.5 w-2.5 stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="text-xs sm:text-[13px] font-extrabold text-foreground leading-tight mt-0.5">
              {categoryCounts.politicians.toLocaleString()}
            </div>
            <p className="text-[8.5px] sm:text-[9px] font-semibold text-purple-700 dark:text-purple-300 truncate mt-[1px]">
              {lang === "ml" ? "നേതാക്കളും ഭാരവാഹികളും" : "Party Leaders & Office Bearers"}
            </p>
          </div>
        </div>

        {/* 4. People’s Representatives KPI Card */}
        <div className="p-2 rounded-lg border border-border bg-card text-left shadow-2xs flex flex-col justify-between min-h-[58px]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[10.5px] font-bold text-muted-foreground truncate">
              {lang === "ml" ? "ജനപ്രതിനിധികൾ" : "People's Representatives"}
            </span>
            <div className="h-4.5 w-4.5 rounded-md bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shrink-0 shadow-2xs">
              <Award className="h-2.5 w-2.5 stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="text-xs sm:text-[13px] font-extrabold text-foreground leading-tight mt-0.5">
              {categoryCounts.peoples_representative.toLocaleString()}
            </div>
            <p className="text-[8.5px] sm:text-[9px] font-semibold text-emerald-700 dark:text-emerald-300 truncate mt-[1px]">
              {lang === "ml" ? "പഞ്ചായത്ത്, MLA, MP & ലോക്കൽ റപ്സ്" : "Panchayat, MLA, MP & Local Reps"}
            </p>
          </div>
        </div>

        {/* 5. BJP Members KPI Card */}
        <div className="p-2 rounded-lg border border-border bg-card text-left shadow-2xs flex flex-col justify-between min-h-[58px]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[10.5px] font-bold text-muted-foreground truncate">
              {lang === "ml" ? "ബി.ജെ.പി അംഗങ്ങൾ" : "BJP Members"}
            </span>
            <div className="h-4.5 w-4.5 rounded-md bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 flex items-center justify-center text-white shrink-0 shadow-2xs">
              <Sparkles className="h-2.5 w-2.5 stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="text-xs sm:text-[13px] font-extrabold text-foreground leading-tight mt-0.5">
              {categoryCounts.bjp_member.toLocaleString()}
            </div>
            <p className="text-[8.5px] sm:text-[9px] font-semibold text-orange-700 dark:text-orange-300 truncate mt-[1px]">
              {lang === "ml" ? "സജീവ പാർട്ടി അംഗങ്ങൾ" : "Active Party Members"}
            </p>
          </div>
        </div>

        {/* 6. Other Party Members KPI Card */}
        <div className="p-2 rounded-lg border border-border bg-card text-left shadow-2xs flex flex-col justify-between min-h-[58px]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[10.5px] font-bold text-muted-foreground truncate">
              {lang === "ml" ? "മറ്റ് പാർട്ടി അംഗങ്ങൾ" : "Other Party Members"}
            </span>
            <div className="h-4.5 w-4.5 rounded-md bg-gradient-to-br from-amber-600 to-rose-600 flex items-center justify-center text-white shrink-0 shadow-2xs">
              <UserCheck className="h-2.5 w-2.5 stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="text-xs sm:text-[13px] font-extrabold text-foreground leading-tight mt-0.5">
              {categoryCounts.other_party_member.toLocaleString()}
            </div>
            <p className="text-[8.5px] sm:text-[9px] font-semibold text-amber-800 dark:text-amber-300 truncate mt-[1px]">
              {lang === "ml" ? "മറ്റ് ഘടകകക്ഷികൾ / മുന്നണി" : "Other Parties / Allies"}
            </p>
          </div>
        </div>
      </div>

      {/* Clean Search Input + Category Dropdown on Right Side Container */}
      <div className="rounded-2xl border border-border bg-card p-2 shadow-2xs flex items-center gap-2">
        {/* Full-width Search Input Bar */}
        <div className="relative flex-1 flex items-center">
          <Search className="absolute left-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === "ml"
                ? "പേര്, മണ്ഡലം, ഫോൺ നൽകി തിരയുക..."
                : "Search name, constituency, phone..."
            }
            className="w-full rounded-xl border border-border bg-muted/30 pl-8 pr-7 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 text-muted-foreground hover:text-foreground p-0.5"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Category Select Dropdown on Right Side */}
        <div className="flex items-center shrink-0 max-w-[130px] sm:max-w-[160px]">
          <MobileFilterPicker
            label={lang === "ml" ? "വിഭാഗം" : "Category"}
            value={selectedCategory}
            options={[
              { value: "all", label: lang === "ml" ? "എല്ലാം (All Users)" : "All Users" },
              { value: "public", label: lang === "ml" ? "പൊതുജനനങ്ങൾ" : "Public" },
              { value: "politician", label: lang === "ml" ? "നേതാക്കൾ" : "Politicians" },
              { value: "peoples_representative", label: lang === "ml" ? "ജനപ്രതിനിധികൾ" : "People's Reps" },
              { value: "bjp_member", label: lang === "ml" ? "ബി.ജെ.പി അംഗങ്ങൾ" : "BJP Members" },
              { value: "other_party_member", label: lang === "ml" ? "മറ്റ് പാർട്ടികൾ" : "Other Parties" },
            ]}
            onChange={(value) => setSelectedCategory(value as "all" | UserCategory)}
            searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
          />
        </div>
      </div>

      {/* Users List Cards Section */}
      <div className="space-y-2">
        {filteredUsers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center space-y-2">
            <Users className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
            <p className="text-xs font-bold text-foreground">
              {lang === "ml" ? "ഉപയോക്താക്കൾ ആരും കണ്ടില്ല" : "No Users Found"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {lang === "ml"
                ? "തിരയൽ വാക്കോ ഫിൽട്ടറോ മാറ്റി ശ്രമിക്കുക."
                : "Try adjusting your search query or selected filter."}
            </p>
            <button
              onClick={handleClearAllFilters}
              className="text-[10px] font-bold text-orange-600 dark:text-orange-400 underline cursor-pointer"
            >
              {lang === "ml" ? "ഫിൽട്ടറുകൾ റീസെറ്റ് ചെയ്യുക" : "Reset All Filters"}
            </button>
          </div>
        ) : groupedUsers ? (
          groupedUsers.map((group) => {
            const isExpanded = expandedGroups[group.key] !== false;
            return (
              <div
                key={group.key}
                className="rounded-xl border border-border bg-card overflow-hidden shadow-2xs"
              >
                {/* Group Card Header */}
                <button
                  type="button"
                  onClick={() => toggleGroupExpand(group.key)}
                  className="w-full flex items-center justify-between p-2.5 bg-muted/20 hover:bg-muted/40 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <div className="h-7 w-7 rounded-lg bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold text-xs shrink-0">
                      <Users className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-extrabold text-foreground truncate">
                        {lang === "ml" ? group.nameMl : group.nameEn} ({group.users.length})
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {renderStatusBadges(group.stats, appliedStatus)}
                    <ChevronDown
                      className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                {/* Expanded Group Content */}
                {isExpanded && (
                  <div className="p-2 space-y-2 border-t border-border/60 bg-muted/10">
                    {group.users.map((user) => renderUserCard(user))}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          filteredUsers.map((user) => renderUserCard(user))
        )}
      </div>

      {/* User Detailed Information Modal */}
      {selectedUserDetail && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-2 animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-2xl bg-card border border-border p-3.5 shadow-2xl space-y-3 animate-in slide-in-from-bottom duration-200 max-h-[85vh] overflow-y-auto">
            {/* Sheet Header */}
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 font-black text-base border border-orange-500/20 overflow-hidden">
                  {selectedUserDetail.avatarUrl ? (
                    <img
                      src={selectedUserDetail.avatarUrl}
                      alt={selectedUserDetail.name}
                      className="h-full w-full object-cover rounded-xl"
                    />
                  ) : (
                    selectedUserDetail.name.charAt(0)
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold text-foreground">
                      {lang === "ml" ? selectedUserDetail.nameMl : selectedUserDetail.name}
                    </h3>
                    {isBjpMemberUser(selectedUserDetail) && (
                      <PartyFlagIcon className="h-4 w-5 rounded-[2px]" />
                    )}
                  </div>
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    ID: {selectedUserDetail.id}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedUserDetail(null)}
                className="rounded-xl border border-border bg-muted p-1.5 text-foreground hover:bg-muted/80 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Profile Info Fields */}
            <div className="space-y-2 text-xs">
              <div className="rounded-xl border border-border bg-muted/30 p-2.5 space-y-1.5">
                <div className="flex justify-between items-center py-0.5 border-b border-border/40">
                  <span className="text-muted-foreground font-medium">
                    {lang === "ml" ? "ഫോൺ നമ്പർ" : "Mobile"}
                  </span>
                  <span className="font-bold text-foreground font-mono text-[11px]">
                    +91 {selectedUserDetail.mobile}
                  </span>
                </div>

                <div className="flex justify-between items-center py-0.5 border-b border-border/40">
                  <span className="text-muted-foreground font-medium">
                    {lang === "ml" ? "വിഭാഗം" : "Category"}
                  </span>
                  <span className="font-bold text-orange-600 dark:text-orange-400">
                    {lang === "ml"
                      ? selectedUserDetail.categoryLabelMl
                      : selectedUserDetail.categoryLabelEn}
                  </span>
                </div>

                <div className="flex justify-between items-center py-0.5 border-b border-border/40">
                  <span className="text-muted-foreground font-medium">
                    {lang === "ml" ? "പദവി / റോൾ" : "Designation"}
                  </span>
                  <span className="font-bold text-foreground text-right max-w-[180px]">
                    {lang === "ml"
                      ? selectedUserDetail.designationMl
                      : selectedUserDetail.designationEn}
                  </span>
                </div>

                <div className="flex justify-between items-center py-0.5 border-b border-border/40">
                  <span className="text-muted-foreground font-medium">
                    {lang === "ml" ? "മണ്ഡലം / സ്ഥലം" : "Constituency"}
                  </span>
                  <span className="font-bold text-foreground">
                    {lang === "ml"
                      ? selectedUserDetail.constituencyMl
                      : selectedUserDetail.constituencyEn}
                  </span>
                </div>

                <div className="flex justify-between items-center py-0.5 border-b border-border/40">
                  <span className="text-muted-foreground font-medium">
                    {lang === "ml" ? "ജില്ല" : "District"}
                  </span>
                  <span className="font-bold text-foreground">
                    {lang === "ml"
                      ? selectedUserDetail.districtNameMl
                      : selectedUserDetail.districtNameEn}
                  </span>
                </div>

                <div className="flex justify-between items-center py-0.5">
                  <span className="text-muted-foreground font-medium">
                    {lang === "ml" ? "രജിസ്ട്രേഷൻ തീയതി" : "Joined Date"}
                  </span>
                  <span className="font-semibold text-foreground">
                    {selectedUserDetail.joinedDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`tel:${selectedUserDetail.mobile}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 py-2.5 font-bold text-emerald-700 dark:text-emerald-400 text-xs hover:bg-emerald-500/25 active:scale-95 transition-all text-center shadow-xs"
              >
                <Phone className="h-4 w-4" />
                {lang === "ml" ? "വിളിക്കുക (Call)" : "Call Now"}
              </a>

              <a
                href={`https://wa.me/91${selectedUserDetail.mobile}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-green-600/30 bg-green-600/15 py-2.5 font-bold text-green-700 dark:text-green-400 text-xs hover:bg-green-600/25 active:scale-95 transition-all text-center shadow-xs"
              >
                <MessageCircle className="h-4 w-4" />
                {lang === "ml" ? "സന്ദേശം (Message)" : "Message"}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* UNIFIED FILTER & SORT BOTTOM SHEET PORTAL */}
      {showFilterBottomSheet &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="absolute inset-0 z-[120] flex items-end bg-slate-950/60 animate-in fade-in duration-200"
            onClick={() => setShowFilterBottomSheet(false)}
          >
            <div
              className="w-full h-[75%] sm:h-[80%] max-h-[90vh] rounded-t-3xl border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-250"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Handle bar */}
              <div className="pt-2.5 pb-1 flex justify-center">
                <div className="h-1 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>

              {/* Bottom Sheet Header */}
              <div className="flex items-center justify-between px-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-[#ff5500]" />
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                    {lang === "ml" ? "ഫിൽട്ടർ & സോർട്ട് (Filter & Sort)" : "Filter & Sort Users"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilterBottomSheet(false)}
                  className="rounded-full bg-slate-100 dark:bg-slate-800 p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Main 2-Column Content: Left Nav (~33%) & Right Content (~67%) */}
              <div className="flex-1 flex min-h-0 overflow-hidden">
                {/* Left Side: Category Navigation (~33%) */}
                <div className="w-[33%] border-r border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 overflow-y-auto py-1">
                  {/* 1. Status Category Tab */}
                  <button
                    type="button"
                    onClick={() => setActiveTab("status")}
                    className={`w-full text-left px-3 py-3 border-l-4 transition-all cursor-pointer flex items-center gap-2 ${
                      activeTab === "status"
                        ? "border-[#ff5500] bg-white dark:bg-slate-900 text-[#ff5500] font-extrabold shadow-2xs"
                        : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <Activity className={`h-3.5 w-3.5 shrink-0 ${activeTab === "status" ? "text-[#ff5500]" : "text-slate-400"}`} />
                    <span className="text-xs truncate">{lang === "ml" ? "സ്റ്റാറ്റസ്" : "Status"}</span>
                  </button>

                  {/* 2. Location Category Tab */}
                  <button
                    type="button"
                    onClick={() => setActiveTab("location")}
                    className={`w-full text-left px-3 py-3 border-l-4 transition-all cursor-pointer flex items-center gap-2 ${
                      activeTab === "location"
                        ? "border-[#ff5500] bg-white dark:bg-slate-900 text-[#ff5500] font-extrabold shadow-2xs"
                        : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <MapPin className={`h-3.5 w-3.5 shrink-0 ${activeTab === "location" ? "text-[#ff5500]" : "text-slate-400"}`} />
                    <span className="text-xs truncate">{lang === "ml" ? "സ്ഥലം" : "Location"}</span>
                  </button>

                  {/* 3. User Category Tab */}
                  <button
                    type="button"
                    onClick={() => setActiveTab("user")}
                    className={`w-full text-left px-3 py-3 border-l-4 transition-all cursor-pointer flex items-center gap-2 ${
                      activeTab === "user"
                        ? "border-[#ff5500] bg-white dark:bg-slate-900 text-[#ff5500] font-extrabold shadow-2xs"
                        : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <UserCheck className={`h-3.5 w-3.5 shrink-0 ${activeTab === "user" ? "text-[#ff5500]" : "text-slate-400"}`} />
                    <span className="text-xs truncate">{lang === "ml" ? "ഉപയോക്താവ്" : "User"}</span>
                  </button>

                  {/* 4. Scheme Category Tab */}
                  <button
                    type="button"
                    onClick={() => setActiveTab("scheme")}
                    className={`w-full text-left px-3 py-3 border-l-4 transition-all cursor-pointer flex items-center gap-2 ${
                      activeTab === "scheme"
                        ? "border-[#ff5500] bg-white dark:bg-slate-900 text-[#ff5500] font-extrabold shadow-2xs"
                        : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <Landmark className={`h-3.5 w-3.5 shrink-0 ${activeTab === "scheme" ? "text-[#ff5500]" : "text-slate-400"}`} />
                    <span className="text-xs truncate">{lang === "ml" ? "പദ്ധതി" : "Scheme"}</span>
                  </button>

                  {/* 5. Sort Category Tab */}
                  <button
                    type="button"
                    onClick={() => setActiveTab("group_sort")}
                    className={`w-full text-left px-3 py-3 border-l-4 transition-all cursor-pointer flex items-center gap-2 ${
                      activeTab === "group_sort"
                        ? "border-[#ff5500] bg-white dark:bg-slate-900 text-[#ff5500] font-extrabold shadow-2xs"
                        : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <ArrowUpDown className={`h-3.5 w-3.5 shrink-0 ${activeTab === "group_sort" ? "text-[#ff5500]" : "text-slate-400"}`} />
                    <span className="text-xs truncate">{lang === "ml" ? "സോർട്ട്" : "Sort"}</span>
                  </button>
                </div>

                {/* Right Side: Dynamic Configuration Panel (~67%) */}
                <div className="w-[67%] overflow-y-auto p-4 space-y-4">
                  {/* Category Panel 1: Status */}
                  {activeTab === "status" && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        {lang === "ml" ? "അപേക്ഷയുടെ സ്റ്റാറ്റസ്" : "Application Status"}
                      </h3>

                      <div className="space-y-1.5">
                        {[
                          { id: "all", labelEn: "All Statuses", labelMl: "എല്ലാ സ്റ്റാറ്റസും", colorDot: null },
                          { id: "total", labelEn: "Total Applications", labelMl: "ആകെ അപേക്ഷകൾ", colorDot: "bg-[#1b255a]" },
                          { id: "approved", labelEn: "Beneficiaries", labelMl: "ഗുണഭോക്താക്കൾ", colorDot: "bg-[#00875A]" },
                          { id: "rejected", labelEn: "Rejected", labelMl: "നിരസിച്ചു", colorDot: "bg-[#FF2C2C]" },
                          { id: "in_review", labelEn: "In Review", labelMl: "പരിശോധനയിൽ", colorDot: "bg-[#3b82f6]" },
                          { id: "pending", labelEn: "Pending", labelMl: "പെൻഡിംഗ്", colorDot: "bg-[#ff5500]" },
                        ].map((opt) => {
                          const isSelected = draftStatus === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setDraftStatus(opt.id)}
                              className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer ${
                                isSelected
                                  ? "border-orange-200 dark:border-orange-900/50 bg-orange-50/60 dark:bg-orange-950/20 text-[#ff5500] font-bold"
                                  : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {opt.colorDot ? (
                                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${opt.colorDot}`} />
                                ) : (
                                  <span className="h-2.5 w-2.5 rounded-full shrink-0 bg-slate-700 dark:bg-slate-300" />
                                )}
                                <span className="text-[11px] sm:text-[11.5px] font-bold truncate">
                                  {lang === "ml" ? opt.labelMl : opt.labelEn}
                                </span>
                              </div>

                              <div
                                className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? "border-[#ff5500] bg-[#ff5500] text-white"
                                    : "border-slate-300 dark:border-slate-700"
                                }`}
                              >
                                {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Category Panel 2: Location */}
                  {activeTab === "location" && (
                    <div className="space-y-3.5">
                      <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        {lang === "ml" ? "സ്ഥല വിവരങ്ങൾ" : "Location Settings"}
                      </h3>

                      {/* Location Level Dropdown */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {lang === "ml" ? "സ്ഥല തലം (Location Level)" : "Location Level"}
                        </label>
                        <MobileFilterPicker
                          label={lang === "ml" ? "തലം" : "Level"}
                          value={draftLocationLevel}
                          options={[
                            { value: "state", label: lang === "ml" ? "സംസ്ഥാന തലം (State)" : "State" },
                            { value: "region", label: lang === "ml" ? "മേഖല (Region)" : "Region" },
                            { value: "district", label: lang === "ml" ? "സംഘടനാ ജില്ല (Organisational District)" : "Organisational District" },
                            { value: "mandalam", label: lang === "ml" ? "അസംബ്ലി മണ്ഡലം (Assembly Mandalam)" : "Assembly Mandalam" },
                            { value: "area", label: lang === "ml" ? "ഏരിയ (Area)" : "Area" },
                            { value: "ward", label: lang === "ml" ? "വാർഡ് (Ward)" : "Ward" },
                          ]}
                          onChange={(val) => {
                            setDraftLocationLevel(val);
                            if (val !== "region") setDraftRegion("all");
                            if (val === "state" || val === "region") {
                              setDraftOrgDistrict("all");
                              setDraftMandalam("all");
                              setDraftArea("all");
                              setDraftWard("all");
                            }
                          }}
                          searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                        />
                      </div>

                      {/* Region Dropdown - Displayed ONLY when Location Level is Region */}
                      {draftLocationLevel === "region" && (
                        <div className="space-y-1 animate-in fade-in duration-150">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            {lang === "ml" ? "മേഖല (Region)" : "Region"}
                          </label>
                          <MobileFilterPicker
                            label={lang === "ml" ? "മേഖല" : "Region"}
                            value={draftRegion}
                            options={[
                              { value: "all", label: lang === "ml" ? "എല്ലാ മേഖലകളും" : "All Regions" },
                              { value: "North Kerala", label: lang === "ml" ? "വടക്കൻ കേരളം (North Kerala)" : "North Kerala" },
                              { value: "Central Kerala", label: lang === "ml" ? "മധ്യ കേരളം (Central Kerala)" : "Central Kerala" },
                              { value: "South Kerala", label: lang === "ml" ? "തെക്കൻ കേരളം (South Kerala)" : "South Kerala" },
                            ]}
                            onChange={setDraftRegion}
                            searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                          />
                        </div>
                      )}

                      {/* Organisational District - Displayed for District, Mandalam, Area, Ward levels */}
                      {(draftLocationLevel === "district" ||
                        draftLocationLevel === "mandalam" ||
                        draftLocationLevel === "area" ||
                        draftLocationLevel === "ward") && (
                        <div className="space-y-1 animate-in fade-in duration-150">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            {lang === "ml" ? "സംഘടനാ ജില്ല" : "Organisational District"}
                          </label>
                          <MobileFilterPicker
                            label={lang === "ml" ? "ജില്ല" : "District"}
                            value={draftOrgDistrict}
                            options={[
                              { value: "all", label: lang === "ml" ? "എല്ലാ ജില്ലകളും" : "All Districts" },
                              ...districts.map((d) => ({ value: d.id, label: lang === "ml" ? d.ml : d.en })),
                            ]}
                            onChange={setDraftOrgDistrict}
                            searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                          />
                        </div>
                      )}

                      {/* Assembly Mandalam - Displayed for Mandalam, Area, Ward levels */}
                      {(draftLocationLevel === "mandalam" ||
                        draftLocationLevel === "area" ||
                        draftLocationLevel === "ward") && (
                        <div className="space-y-1 animate-in fade-in duration-150">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            {lang === "ml" ? "അസംബ്ലി മണ്ഡലം" : "Assembly Mandalam"}
                          </label>
                          <MobileFilterPicker
                            label={lang === "ml" ? "മണ്ഡലം" : "Mandalam"}
                            value={draftMandalam}
                            options={[
                              { value: "all", label: lang === "ml" ? "എല്ലാ മണ്ഡലങ്ങളും" : "All Mandalam" },
                              { value: "tvm_central", label: lang === "ml" ? "തിരുവനന്തപുരം സെൻട്രൽ" : "Thiruvananthapuram Central" },
                              { value: "kazhakoottam", label: lang === "ml" ? "കഴക്കൂട്ടം" : "Kazhakoottam" },
                              { value: "nemom", label: lang === "ml" ? "നേമം" : "Nemom" },
                              { value: "vattiyoorkavu", label: lang === "ml" ? "വട്ടിയൂർക്കാവ്" : "Vattiyoorkavu" },
                            ]}
                            onChange={setDraftMandalam}
                            searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                          />
                        </div>
                      )}

                      {/* Area - Displayed for Area, Ward levels */}
                      {(draftLocationLevel === "area" || draftLocationLevel === "ward") && (
                        <div className="space-y-1 animate-in fade-in duration-150">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            {lang === "ml" ? "ഏരിയ" : "Area"}
                          </label>
                          <MobileFilterPicker
                            label={lang === "ml" ? "ഏരിയ" : "Area"}
                            value={draftArea}
                            options={[
                              { value: "all", label: lang === "ml" ? "എല്ലാ ഏരിയകളും" : "All Areas" },
                              { value: "area_1", label: lang === "ml" ? "ഏരിയ 1" : "Area 1" },
                              { value: "area_2", label: lang === "ml" ? "ഏരിയ 2" : "Area 2" },
                            ]}
                            onChange={setDraftArea}
                            searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                          />
                        </div>
                      )}

                      {/* Ward - Displayed for Ward level */}
                      {draftLocationLevel === "ward" && (
                        <div className="space-y-1 animate-in fade-in duration-150">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            {lang === "ml" ? "വാർഡ്" : "Ward"}
                          </label>
                          <MobileFilterPicker
                            label={lang === "ml" ? "വാർഡ്" : "Ward"}
                            value={draftWard}
                            options={[
                              { value: "all", label: lang === "ml" ? "എല്ലാ വാർഡുകളും" : "All Wards" },
                              { value: "ward_1", label: lang === "ml" ? "വാർഡ് 1" : "Ward 1" },
                              { value: "ward_2", label: lang === "ml" ? "വാർഡ് 2" : "Ward 2" },
                            ]}
                            onChange={setDraftWard}
                            searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Category Panel 3: User */}
                  {activeTab === "user" && (
                    <div className="space-y-3.5">
                      <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        {lang === "ml" ? "ഉപയോക്തൃ വിവരങ്ങൾ" : "User Preferences"}
                      </h3>

                      {/* Designation */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {lang === "ml" ? "ഉപയോക്തൃ പദവി (User Designation)" : "User Designation"}
                        </label>
                        <MobileFilterPicker
                          label={lang === "ml" ? "പദവി" : "Designation"}
                          value={draftDesignation}
                          options={[
                            { value: "all", label: lang === "ml" ? "എല്ലാ പദവികളും (All Designations)" : "All Designations" },
                            { value: "MP", label: "MP (Member of Parliament)" },
                            { value: "MLA", label: "MLA (Member of Legislative Assembly)" },
                            { value: "Panchayat", label: lang === "ml" ? "പഞ്ചായത്ത് പ്രതിനിധി" : "Panchayat Member" },
                            { value: "District President", label: lang === "ml" ? "ജില്ലാ പ്രസിഡന്റ്" : "District President" },
                            { value: "State Committee", label: lang === "ml" ? "സംസ്ഥാന കമ്മിറ്റി അംഗം" : "State Committee Member" },
                          ]}
                          onChange={setDraftDesignation}
                          searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                        />
                      </div>

                      {/* Roles */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {lang === "ml" ? "റോൾ (Roles)" : "Roles"}
                        </label>
                        <MobileFilterPicker
                          label={lang === "ml" ? "റോൾ" : "Role"}
                          value={draftRole}
                          options={[
                            { value: "all", label: lang === "ml" ? "എല്ലാ റോളുകളും (All Roles)" : "All Roles" },
                            { value: "admin", label: "Admin" },
                            { value: "coordinator", label: "Coordinator" },
                            { value: "member", label: "Member" },
                          ]}
                          onChange={setDraftRole}
                          searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                        />
                      </div>

                      {/* User Status */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {lang === "ml" ? "ഉപയോക്തൃ സ്റ്റാറ്റസ് (User Status)" : "User Status"}
                        </label>
                        <MobileFilterPicker
                          label={lang === "ml" ? "സ്റ്റാറ്റസ്" : "Status"}
                          value={draftUserStatus}
                          options={[
                            { value: "all", label: lang === "ml" ? "എല്ലാം (All)" : "All" },
                            { value: "active", label: lang === "ml" ? "സജീവം (Active)" : "Active" },
                            { value: "inactive", label: lang === "ml" ? "നിഷ്ക്രിയം (Inactive)" : "Inactive" },
                          ]}
                          onChange={setDraftUserStatus}
                          searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                        />
                      </div>
                    </div>
                  )}

                  {/* Category Panel 4: Scheme */}
                  {activeTab === "scheme" && (
                    <div className="space-y-3.5">
                      <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        {lang === "ml" ? "പദ്ധതി ഫിൽട്ടർ" : "Scheme Filter"}
                      </h3>

                      {/* Department Dropdown */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {lang === "ml" ? "വകുപ്പ് (Department)" : "Department"}
                        </label>
                        <MobileFilterPicker
                          label={lang === "ml" ? "വകുപ്പ്" : "Department"}
                          value={draftDepartment}
                          options={[
                            { value: "all", label: lang === "ml" ? "എല്ലാ വകുപ്പുകളും (All Departments)" : "All Departments" },
                            { value: "Social Justice", label: lang === "ml" ? "സാമൂഹിക നീതി വകുപ്പ്" : "Social Justice Department" },
                            { value: "Agriculture", label: lang === "ml" ? "കൃഷി വകുപ്പ്" : "Agriculture Department" },
                            { value: "Health", label: lang === "ml" ? "ആരോഗ്യ വകുപ്പ്" : "Health & Family Welfare" },
                            { value: "Housing", label: lang === "ml" ? "ഭവന നിർമ്മാണ വകുപ്പ്" : "Housing Department" },
                            { value: "Revenue", label: lang === "ml" ? "റവന്യൂ വകുപ്പ്" : "Revenue Department" },
                          ]}
                          onChange={setDraftDepartment}
                          searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                        />
                      </div>

                      {/* Scheme Category Dropdown */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {lang === "ml" ? "പദ്ധതി വിഭാഗം (Scheme Category)" : "Scheme Category"}
                        </label>
                        <MobileFilterPicker
                          label={lang === "ml" ? "വിഭാഗം" : "Category"}
                          value={draftSchemeCategory}
                          options={[
                            { value: "all", label: lang === "ml" ? "എല്ലാ വിഭാഗങ്ങളും (All Categories)" : "All Categories" },
                            { value: "Financial Assistance", label: lang === "ml" ? "സാമ്പത്തിക സഹായം" : "Financial Assistance" },
                            { value: "Health & Welfare", label: lang === "ml" ? "ആരോഗ്യം & ക്ഷേമം" : "Health & Medical" },
                            { value: "Housing", label: lang === "ml" ? "ഭവനം" : "Housing & Infrastructure" },
                            { value: "Agriculture", label: lang === "ml" ? "കൃഷി" : "Agriculture & Farmer Support" },
                            { value: "Education", label: lang === "ml" ? "വിദ്യാഭ്യാസം" : "Education & Scholarship" },
                          ]}
                          onChange={setDraftSchemeCategory}
                          searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                        />
                      </div>

                      {/* Select Scheme Dropdown */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {lang === "ml" ? "പദ്ധതി (Scheme)" : "Select Scheme"}
                        </label>
                        <MobileFilterPicker
                          label={lang === "ml" ? "പദ്ധതി" : "Scheme"}
                          value={draftScheme}
                          options={[
                            { value: "all", label: lang === "ml" ? "എല്ലാ പദ്ധതികളും (All Schemes)" : "All Schemes" },
                            { value: "PM-Kisan", label: "PM-Kisan Samman Nidhi" },
                            { value: "Karunya", label: "Karunya Benevolent Scheme" },
                            { value: "Life Mission", label: "Life Mission Housing" },
                            { value: "Ayushman Bharat", label: "Ayushman Bharat PM-JAY" },
                            { value: "Vayoshreshtha", label: "Vayoshreshtha Samman" },
                          ]}
                          onChange={setDraftScheme}
                          searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                        />
                      </div>
                    </div>
                  )}

                  {/* Category Panel 5: Group & Sort */}
                  {activeTab === "group_sort" && (
                    <div className="space-y-4">
                      {/* Group By Section */}
                      <div className="space-y-2">
                        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          {lang === "ml" ? "ഗ്രൂപ്പ് ചെയ്യുക" : "Group By"}
                        </h3>
                        <MobileFilterPicker
                          label={lang === "ml" ? "ഗ്രൂപ്പിംഗ്" : "Grouping"}
                          value={draftGroupBy}
                          options={[
                            { value: "none", label: lang === "ml" ? "ഗ്രൂപ്പിംഗ് ഇല്ല (No Grouping)" : "No Grouping" },
                            { value: "region", label: lang === "ml" ? "മേഖല (Region)" : "Region" },
                            { value: "district", label: lang === "ml" ? "സംഘടനാ ജില്ല (Organisational District)" : "Organisational District" },
                            { value: "mandalam", label: lang === "ml" ? "അസംബ്ലി മണ്ഡലം (Assembly Mandalam)" : "Assembly Mandalam" },
                            { value: "area", label: lang === "ml" ? "ഏരിയ (Area)" : "Area" },
                            { value: "ward", label: lang === "ml" ? "വാർഡ് (Ward)" : "Ward" },
                            { value: "level", label: lang === "ml" ? "തലം (Level)" : "Level" },
                          ]}
                          onChange={setDraftGroupBy}
                          searchLabel={lang === "ml" ? "തിരയുക..." : "Search..."}
                        />
                      </div>

                      {/* Sort By Section */}
                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          {lang === "ml" ? "വർഗ്ഗീകരിക്കുക (Sort By)" : "Sort By"}
                        </h3>
                        <div className="space-y-1.5">
                          {[
                            { id: "applications", labelEn: "Applications", labelMl: "അപേക്ഷകൾ" },
                            { id: "beneficiaries", labelEn: "Beneficiaries", labelMl: "ഗുണഭോക്താക്കൾ" },
                            { id: "pending", labelEn: "Pending", labelMl: "പരിശോധനയിൽ (Pending)" },
                            { id: "in_review", labelEn: "In Review", labelMl: "പരിശോധനയിൽ (In Review)" },
                            { id: "rejected", labelEn: "Rejected", labelMl: "നിരസിച്ചു (Rejected)" },
                            { id: "user_name", labelEn: "User Name", labelMl: "ഉപയോക്താവിന്റെ പേര്" },
                          ].map((opt) => {
                            const isSelected = draftSortBy === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setDraftSortBy(opt.id)}
                                className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer ${
                                  isSelected
                                    ? "border-orange-200 dark:border-orange-900/50 bg-orange-50/60 dark:bg-orange-950/20 text-[#ff5500] font-bold"
                                    : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                }`}
                              >
                                <span className="text-xs">{lang === "ml" ? opt.labelMl : opt.labelEn}</span>
                                <div
                                  className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${
                                    isSelected
                                      ? "border-[#ff5500] bg-[#ff5500] text-white"
                                      : "border-slate-300 dark:border-slate-700"
                                  }`}
                                >
                                  {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Sort Order Section */}
                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          {lang === "ml" ? "ക്രമം (Sort Order)" : "Sort Order"}
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDraftSortOrder("desc");
                              setDraftIsManualSort(true);
                            }}
                            className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border transition-all text-xs cursor-pointer ${
                              draftSortOrder === "desc"
                                ? "border-orange-200 dark:border-orange-900/50 bg-orange-50/60 dark:bg-orange-950/20 text-[#ff5500] font-bold"
                                : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <span>
                              {draftSortBy === "user_name"
                                ? "Z to A"
                                : lang === "ml"
                                ? "ഉയർന്നത് മുതൽ താഴ്ന്നത് വരെ"
                                : "High to Low"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDraftSortOrder("asc");
                              setDraftIsManualSort(true);
                            }}
                            className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border transition-all text-xs cursor-pointer ${
                              draftSortOrder === "asc"
                                ? "border-orange-200 dark:border-orange-900/50 bg-orange-50/60 dark:bg-orange-950/20 text-[#ff5500] font-bold"
                                : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <span>
                              {draftSortBy === "user_name"
                                ? "A to Z"
                                : lang === "ml"
                                ? "താഴ്ന്നത് മുതൽ ഉയർന്നത് വരെ"
                                : "Low to High"}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Sheet Footer: Reset All & Apply Filter Buttons */}
              <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-orange-200 dark:border-orange-900/50 bg-white dark:bg-slate-900 text-[#ff5500] font-bold text-xs hover:bg-orange-50 cursor-pointer transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{lang === "ml" ? "റീസെറ്റ് ചെയ്യുക" : "Reset All"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleApplyFilter}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#ff5500] hover:bg-orange-600 text-white font-bold text-xs shadow-md cursor-pointer transition-colors"
                >
                  <span>{lang === "ml" ? "ഫിൽട്ടർ ബാധകമാക്കുക" : "Apply Filter"}</span>
                </button>
              </div>
            </div>
          </div>,
          document.querySelector("[data-mobile-preview-shell]") || document.body
        )}
    </div>
  );
}
