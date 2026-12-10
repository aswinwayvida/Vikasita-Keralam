import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Pencil,
  Phone,
  Calendar,
  MapPin,
  Award,
  Building2,
  MoreVertical,
  Power,
  Trash2,
  ExternalLink,
  Eye,
  ArrowUpDown,
  Columns3,
  Filter,
  SlidersHorizontal,
  X,
  ChevronDown,
  Check,
  Search,
  Link2,
  RefreshCw,
  UserCheck,
  MessageCircle,
  Clock,
  FileCheck,
  FileText,
  Send,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Download,
  Upload,
  GripVertical,
  Network,
  Globe,
  Map,
  Building,
  Landmark,
  Layers,
  Flag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import {
  loadManagedDesktopUsers,
  userListDesignation,
  getUserAvatarUrl,
  type ManagedUser,
} from "@/components/admin/RoleAccessSettings";
import {
  getUserRegion,
  getUserOrgDistrict,
  getUserMandalam,
  getUserArea,
  getUserBooth,
  mockUsers,
} from "@/data/users";
import { adminApplications } from "@/data/admin-applications";
import { schemes } from "@/data/schemes";
import {
  getDesktopCreatorAvatar,
  getDesktopCreatorDesignation,
  getDesktopCreatorUserId,
} from "@/data/desktop-applicant-creators";
import { districts, getDistrictName, panchayats, constituencies, getWardsForLocalBody } from "@/data/geo";
import { StagePill, applicationStatuses, getApplicantName, getApplicantInitials, getApplicantAvatarStyle } from "./admin.applications";
import { useLang } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/settings_/user-details")({
  validateSearch: (search: Record<string, unknown>) => ({
    userId: typeof search.userId === "string" ? search.userId : undefined,
  }),
  head: () => ({
    meta: [{ title: "User Details · Admin · Vikasita Keralam" }],
  }),
  component: UserDetailsPage,
});

function getUserDesignationWithLocation(
  user: ManagedUser,
  lang: "en" | "ml",
  fallbackRegion: string,
  fallbackDistrict: string,
  fallbackMandalam: string,
  fallbackArea: string,
  fallbackBooth: string
): string {
  const baseDesig = userListDesignation(user, lang);
  const baseDesigEn = userListDesignation(user, "en");
  const lowerDesig = baseDesigEn.toLowerCase();

  let locationName = "";

  if (lowerDesig.includes("ward")) {
    const ward = lang === "ml"
      ? (user.wardMl || user.wardName || user.wardEn || (user.wardNumber ? `വാർഡ് ${user.wardNumber}` : "") || user.districtNameMl || user.districtNameEn)
      : (user.wardEn || user.wardName || user.wardMl || (user.wardNumber ? `Ward ${user.wardNumber}` : "") || user.districtNameEn);
    locationName = ward || (lang === "ml" ? "തിരുവനന്തപുരം" : "Thiruvananthapuram");
  } else if (lowerDesig.includes("booth")) {
    locationName = lang === "ml" ? (user.boothMl || user.boothEn || fallbackBooth) : (user.boothEn || fallbackBooth);
  } else if (lowerDesig.includes("area")) {
    locationName = lang === "ml" ? (user.areaMl || user.areaEn || fallbackArea) : (user.areaEn || fallbackArea);
  } else if (lowerDesig.includes("mandalam")) {
    locationName = lang === "ml" ? (user.mandalamMl || user.mandalamEn || fallbackMandalam) : (user.mandalamEn || fallbackMandalam);
  } else if (lowerDesig.includes("district")) {
    const dist = lang === "ml"
      ? (user.districtNameMl || user.districtNameEn || user.orgDistrictMl || user.orgDistrictEn || fallbackDistrict)
      : (user.districtNameEn || user.districtNameMl || user.orgDistrictEn || user.orgDistrictMl || fallbackDistrict);
    locationName = dist;
  } else if (lowerDesig.includes("region") || lowerDesig.includes("state")) {
    locationName = lang === "ml" ? (user.regionMl || user.regionEn || fallbackRegion) : (user.regionEn || fallbackRegion);
  } else {
    const dist = lang === "ml"
      ? (user.districtNameMl || user.districtNameEn || user.constituencyMl || fallbackDistrict)
      : (user.districtNameEn || user.constituencyEn || fallbackDistrict);
    locationName = dist;
  }

  if (locationName) {
    return `${baseDesig} (${locationName})`;
  }
  return baseDesig;
}

function buildDesktopCreatorUser(name: string): ManagedUser {
  const designation = getDesktopCreatorDesignation(name);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "");
  return {
    id: getDesktopCreatorUserId(name),
    name,
    nameMl: name,
    category: "bjp_member",
    categoryLabelEn: "BJP Member",
    categoryLabelMl: "ബി.ജെ.പി അംഗം",
    designationEn: designation,
    designationMl: designation,
    mobile: "9847012345",
    email: `${slug}@bjpkerala.org`,
    districtId: "tvm",
    districtNameEn: "Thiruvananthapuram",
    districtNameMl: "തിരുവനന്തപുരം",
    constituencyEn: "Thiruvananthapuram",
    constituencyMl: "തിരുവനന്തപുരം",
    status: "Active",
    joinedDate: "2023-01-01",
    assignedRole: designation,
    avatarUrl: getDesktopCreatorAvatar(name),
    regionEn: "Southern Region",
    regionMl: "തെക്കൻ മേഖല",
    orgLevel: "Booth",
    orgDistrictEn: "Thiruvananthapuram City",
    orgDistrictMl: "തിരുവനന്തപുരം സിറ്റി",
  };
}

function UserDetailsPage() {
  const { lang } = useLang();
  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);
  const navigate = useNavigate();
  const { userId } = Route.useSearch();

  // Load user data
  const users = useMemo(() => loadManagedDesktopUsers(), []);
  const targetUser: ManagedUser | undefined = useMemo(() => {
    if (userId) {
      const found = users.find((u) => u.id === userId);
      if (found) return found;
      if (userId.startsWith("desk-user:")) {
        const creatorName = decodeURIComponent(userId.slice("desk-user:".length));
        if (creatorName) return buildDesktopCreatorUser(creatorName);
      }
    }
    return users[0]; // fallback to first user
  }, [users, userId]);

  const [status, setStatus] = useState<"Active" | "Inactive">(
    targetUser?.status === "Active" || targetUser?.status === "Verified" ? "Active" : "Inactive"
  );
  const [assignedRole, setAssignedRole] = useState<string>(
    targetUser?.assignedRole || "Unassigned"
  );
  const [assignRoleDialogOpen, setAssignRoleDialogOpen] = useState<boolean>(false);
  const [selectedRoleToAssign, setSelectedRoleToAssign] = useState<string>(
    targetUser?.assignedRole || "Unassigned"
  );

  const handleToggleStatus = () => {
    const nextStatus = status === "Active" ? "Inactive" : "Active";
    setStatus(nextStatus);
    toast.success(
      nextStatus === "Active"
        ? tr("User activated successfully", "ഉപയോക്താവിനെ സജീവമാക്കി")
        : tr("User deactivated successfully", "ഉപയോക്താവിനെ നിർജ്ജീവമാക്കി")
    );
  };

  if (!targetUser) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        <p>{tr("User not found.", "ഉപയോക്താവിനെ കണ്ടെത്തിയില്ല.")}</p>
        <Button
          onClick={() => void navigate({ to: "/admin/volunteers" })}
          className="mt-4"
        >
          {tr("Back to Users", "ഉപയോക്താക്കളിലേക്ക് തിരികെ പോകുക")}
        </Button>
      </div>
    );
  }

  const region = getUserRegion(targetUser as any);
  const orgDistrict = getUserOrgDistrict(targetUser as any);
  const mandalam = getUserMandalam(targetUser as any);
  const area = getUserArea(targetUser as any);
  const booth = getUserBooth(targetUser as any);
  const headerRegion = (lang === "ml" ? targetUser.regionMl || targetUser.regionEn : targetUser.regionEn) || (targetUser.districtNameEn ? region : "");
  const joinedDate = targetUser.joinedDate && /^\d{4}-\d{2}-\d{2}/.test(targetUser.joinedDate)
    ? targetUser.joinedDate.slice(0, 10).split("-").reverse().join("/") : "—";

  const handleDeleteUser = () => {
    if (window.confirm(tr("Are you sure you want to delete this user?", "ഈ ഉപയോക്താവിനെ നീക്കം ചെയ്യാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?"))) {
      toast.success(tr("User deleted successfully", "ഉപയോക്താവിനെ നീക്കം ചെയ്തു"));
      void navigate({ to: "/admin/volunteers" });
    }
  };

  return (
    <div className="w-full pb-10 text-foreground md:pb-28">
      {/* Top Header without Edit User button */}
      <section className="sm:-mx-6 sm:-mt-6 sm:border-b sm:border-border/70 sm:bg-card sm:px-6 sm:py-2.5 mb-6">
        <div className="flex items-center justify-between gap-3 pb-1 sm:pb-0">
          <div className="flex items-center gap-3 sm:gap-2.5">
            <button
              type="button"
              onClick={() => void navigate({ to: "/admin/volunteers" })}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs transition-all hover:bg-muted hover:text-primary group cursor-pointer sm:h-8 sm:w-8"
              title={tr("Back to Users", "ഉപയോക്താക്കളിലേക്ക് തിരികെ പോകുക")}
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 sm:h-3.5 sm:w-3.5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-foreground">
                {tr("User Details", "ഉപയോക്തൃ വിവരങ്ങൾ")}
              </h1>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-6">
        {/* Merged User Details and Organisation Details Section */}
        <section className="rounded-xl border border-border/80 bg-card p-5 shadow-none space-y-4">
          {/* User Profile Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={getUserAvatarUrl(targetUser)}
                alt={targetUser.name}
                className="h-14 w-14 rounded-full object-cover border-2 border-primary/20 shrink-0"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">
                    {lang === "ml" ? targetUser.nameMl || targetUser.name : targetUser.name}
                  </h2>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-bold shadow-none",
                      status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200",
                    )}
                  >
                    {status === "Active" ? tr("Active", "സജീവം") : tr("Inactive", "നിർജ്ജീവമം")}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 pt-0.5 text-xs text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <Award className="h-3.5 w-3.5 text-primary" />
                    {getUserDesignationWithLocation(targetUser, lang, region, orgDistrict, mandalam, area, booth)}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    {targetUser.mobile || "—"}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <Calendar className="h-3.5 w-3.5 text-primary" />
                    {tr("Joined", "ചേർന്ന തീയതി")}: {joinedDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions & Role section on right side of profile card */}
            <div className="flex flex-col items-start md:items-end gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-border">
              <div className="flex items-center gap-2.5">
                <div className="text-xs">
                  <span className="text-muted-foreground">{tr("Assigned Role", "നൽകിയിട്ടുള്ള റോൾ")}: </span>
                  <span className="font-bold text-amber-600 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-md shadow-none">
                    {assignedRole}
                  </span>
                </div>

                {/* 3-Dot More Actions Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 rounded-full border-border text-slate-600 hover:text-foreground cursor-pointer shadow-none"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52 shadow-md">
                    <DropdownMenuItem
                      onClick={() =>
                        void navigate({
                          to: "/admin/settings/new-user",
                          search: { editUserId: targetUser.id },
                        })
                      }
                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                    >
                      <Pencil className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                      {tr("Edit User", "ഉപയോക്താവിനെ തിരുത്തുക")}
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedRoleToAssign(assignedRole);
                        setAssignRoleDialogOpen(true);
                      }}
                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                    >
                      <UserCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      {tr("Assign Role", "റോൾ നൽകുക")}
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => {
                        const cleanMobile = targetUser.mobile ? targetUser.mobile.replace(/[^0-9]/g, "").slice(-10) : "";
                        void navigate({ to: "/admin/whatsapp", search: cleanMobile ? { phone: cleanMobile } : undefined });
                      }}
                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      {tr("Message", "സന്ദേശം")}
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => {
                        const rawDigits = targetUser.mobile?.replace(/[^0-9]/g, "") || "9447012345";
                        const formattedPhone = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
                        window.open(`https://wa.me/${formattedPhone}`, "_blank");
                      }}
                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      {tr("WhatsApp", "വാട്ട്സ്ആപ്പ്")}
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={handleToggleStatus}
                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                    >
                      <Power className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      {status === "Active"
                        ? tr("Deactivate user", "ഉപയോക്താവിനെ നിർജ്ജീവമാക്കുക")
                        : tr("Activate user", "ഉപയോക്താവിനെ സജീവമാക്കുക")}
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={handleDeleteUser}
                      className="cursor-pointer gap-2.5 text-xs font-semibold text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {tr("Delete User", "ഉപയോക്താവിനെ നീക്കം ചെയ്യാൻ")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-border/60" />

          {/* Organisation Details Sub-section */}
          {(() => {
            const orgLevel = (targetUser.orgLevel || "").toLowerCase();
            const desigLower = (targetUser.designationName || targetUser.designationEn || targetUser.roleName || "").toLowerCase();

            const isState = orgLevel === "state" || desigLower.includes("state");
            const isRegion = orgLevel === "region" || desigLower.includes("region") || desigLower.includes("regional");
            const isDistrict = orgLevel === "district" || orgLevel === "organisational district" || desigLower.includes("district");
            const isMandalam = orgLevel === "mandalam" || desigLower.includes("mandalam");
            const isArea = orgLevel === "area" || desigLower.includes("area");
            const isWard = orgLevel === "ward" || desigLower.includes("ward");
            const isBooth = orgLevel === "booth" || desigLower.includes("booth");

            const localBodyVal = lang === "ml"
              ? (targetUser.localBodyMl || targetUser.localBodyEn || targetUser.localBodyName)
              : (targetUser.localBodyEn || targetUser.localBodyMl || targetUser.localBodyName);

            const wardVal = lang === "ml"
              ? (targetUser.wardMl || targetUser.wardName || targetUser.wardEn || (targetUser.wardNumber ? `വാർഡ് ${targetUser.wardNumber}` : ""))
              : (targetUser.wardEn || targetUser.wardName || targetUser.wardMl || (targetUser.wardNumber ? `Ward ${targetUser.wardNumber}` : ""));

            const applicableFields: { label: string; value: string; icon: any }[] = [];

            if (isState) {
              applicableFields.push({
                label: tr("State", "സംസ്ഥാനം"),
                value: tr("Kerala State", "കേരള സംസ്ഥാനം"),
                icon: Globe,
              });
            }

            if (isRegion || isDistrict || isMandalam || isArea || isWard || isBooth || targetUser.regionEn) {
              const val = (lang === "ml" ? targetUser.regionMl || targetUser.regionEn : targetUser.regionEn) || region;
              if (val && val !== "—") {
                applicableFields.push({
                  label: tr("Region", "മേഖല"),
                  value: val,
                  icon: Map,
                });
              }
            }

            if (isDistrict || isMandalam || isArea || isWard || isBooth || targetUser.orgDistrictEn) {
              const val = (lang === "ml" ? targetUser.orgDistrictMl || targetUser.orgDistrictEn : targetUser.orgDistrictEn) || orgDistrict;
              if (val && val !== "—") {
                applicableFields.push({
                  label: tr("Organisational District", "സംഘടനാ ജില്ല"),
                  value: val,
                  icon: Building,
                });
              }
            }

            if (isMandalam || isArea || isWard || isBooth || targetUser.mandalamEn) {
              const val = (lang === "ml" ? targetUser.mandalamMl || targetUser.mandalamEn : targetUser.mandalamEn) || mandalam;
              if (val && val !== "—") {
                applicableFields.push({
                  label: tr("Mandalam", "മണ്ഡലം"),
                  value: val,
                  icon: Landmark,
                });
              }
            }

            if (isArea || isWard || isBooth || targetUser.areaEn) {
              const val = (lang === "ml" ? targetUser.areaMl || targetUser.areaEn : targetUser.areaEn) || area;
              if (val && val !== "—") {
                applicableFields.push({
                  label: tr("Area", "ഏരിയ"),
                  value: val,
                  icon: Layers,
                });
              }
            }

            if (localBodyVal && localBodyVal !== "—") {
              applicableFields.push({
                label: tr("Local Body", "തദ്ദേശ സ്ഥാപനം"),
                value: localBodyVal,
                icon: Building2,
              });
            }

            if (wardVal && wardVal !== "—") {
              applicableFields.push({
                label: tr("Ward", "വാർഡ്"),
                value: wardVal,
                icon: MapPin,
              });
            }

            if (isBooth || (targetUser.boothEn && targetUser.boothEn !== "—")) {
              const val = (lang === "ml" ? targetUser.boothMl || targetUser.boothEn : targetUser.boothEn) || booth;
              if (val && val !== "—") {
                applicableFields.push({
                  label: tr("Booth", "ബൂത്ത്"),
                  value: val,
                  icon: Flag,
                });
              }
            }

            if (applicableFields.length === 0) {
              applicableFields.push({
                label: tr("State", "സംസ്ഥാനം"),
                value: tr("Kerala State", "കേരള സംസ്ഥാനം"),
                icon: Globe,
              });
            }

            return (
              <div className="flex items-center gap-2.5 overflow-x-auto py-0.5 scrollbar-none text-xs whitespace-nowrap">
                {/* Heading on left side of single compact row */}
                <div className="flex items-center gap-1.5 shrink-0 font-bold text-foreground pr-2.5 border-r border-border/60">
                  <Network className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{tr("Organisation Details", "സംഘടനാ വിവരങ്ങൾ")}</span>
                </div>

                {/* Location Trail Items */}
                <div className="flex items-center gap-2 shrink-0 text-slate-700 dark:text-slate-200">
                  {applicableFields.map((field, idx) => {
                    const IconComp = field.icon;
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        {idx > 0 && (
                          <ChevronRight className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                        )}
                        <div
                          className="inline-flex items-center gap-1.5 font-medium text-xs hover:text-foreground transition-colors cursor-default"
                          title={`${field.label}: ${field.value}`}
                        >
                          <IconComp className="h-3.5 w-3.5 text-primary shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-100">{field.value}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </section>
        <AssistedApplications userId={targetUser.id} lang={lang} />
      </div>

      {/* Assign Role Dialog */}
      <Dialog open={assignRoleDialogOpen} onOpenChange={setAssignRoleDialogOpen}>
        <DialogContent className="sm:max-w-md font-sans bg-white dark:bg-slate-900">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-primary" />
              {tr("Assign Role", "റോൾ നൽകുക")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-xs text-muted-foreground">
              {tr(
                "Select a role to assign to this user profile.",
                "ഈ ഉപയോക്താവിന് നൽകാനുള്ള ഒരു റോൾ തിരഞ്ഞെടുക്കുക."
              )}
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {tr("Select Role", "റോൾ തിരഞ്ഞെടുക്കുക")}
              </label>
              <select
                value={selectedRoleToAssign}
                onChange={(e) => setSelectedRoleToAssign(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="Admin">Admin</option>
                <option value="Sub Admin">Sub Admin</option>
                <option value="State Coordinator">State Coordinator</option>
                <option value="District Coordinator">District Coordinator</option>
                <option value="Mandalam Coordinator">Mandalam Coordinator</option>
                <option value="Ward Coordinator">Ward Coordinator</option>
                <option value="Booth Member">Booth Member</option>
                <option value="Unassigned">Unassigned</option>
              </select>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAssignRoleDialogOpen(false)}
            >
              {tr("Cancel", "റദ്ദാക്കുക")}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setAssignedRole(selectedRoleToAssign);
                setAssignRoleDialogOpen(false);
                toast.success(
                  tr("Role assigned successfully", "റോൾ വിജയകരമായി നൽകി")
                );
              }}
            >
              {tr("Save Role", "റോൾ സൂക്ഷിക്കുക")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type AssistedColumn = "date" | "applicant" | "trackingId" | "scheme" | "district" | "mandalam" | "localBodyWard" | "creator" | "status" | "apply" | "actions" | "localBody" | "ward";
type AssistedSortKey = "date" | "name" | "scheme" | "category" | "district" | "mandalam" | "localBody" | "ward" | "creator" | "status" | "updated";

const assistedSortOptions: { value: AssistedSortKey; en: string; ml: string }[] = [
  { value: "date", en: "Application Date", ml: "അപേക്ഷാ തീയതി" },
  { value: "name", en: "Applicant Name", ml: "അപേക്ഷകന്റെ പേര്" },
  { value: "scheme", en: "Scheme Name", ml: "പദ്ധതിയുടെ പേര്" },
  { value: "category", en: "Scheme Category", ml: "പദ്ധതി വിഭാഗം" },
  { value: "district", en: "District", ml: "ജില്ല" },
  { value: "mandalam", en: "Mandalam", ml: "മണ്ഡലം" },
  { value: "localBody", en: "Local Body", ml: "തദ്ദേശ സ്ഥാപനം" },
  { value: "ward", en: "Ward Number", ml: "വാർഡ് നമ്പർ" },
  { value: "creator", en: "Created By", ml: "സൃഷ്ടിച്ചത്" },
  { value: "status", en: "Application Status", ml: "അപേക്ഷാ സ്ഥിതി" },
  { value: "updated", en: "Last Updated", ml: "അവസാനം പുതുക്കിയത്" },
];

const assistedColumns: { id: AssistedColumn; en: string; ml: string }[] = [
  { id: "date", en: "Date", ml: "തീയതി" },
  { id: "applicant", en: "Applicant", ml: "അപേക്ഷകൻ" },
  { id: "trackingId", en: "Tracking ID", ml: "ട്രാക്കിംഗ് ഐഡി" },
  { id: "scheme", en: "Scheme & Category", ml: "പദ്ധതിയും വിഭാഗവും" },
  { id: "district", en: "District", ml: "ജില്ല" },
  { id: "mandalam", en: "Mandalam", ml: "മണ്ഡലം" },
  { id: "localBodyWard", en: "Local Body & Ward", ml: "തദ്ദേശ സ്ഥാപനവും വാർഡും" },
  { id: "creator", en: "Created By", ml: "സൃഷ്ടിച്ചത്" },
  { id: "status", en: "Status", ml: "സ്ഥിതി" },
  { id: "apply", en: "Apply Link", ml: "അപേക്ഷാ ലിങ്ക്" },
  { id: "actions", en: "Actions", ml: "നടപടികൾ" },
];

function CircularCheckbox({
  checked,
  onChange,
  ariaLabel,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={cn(
        "flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 transition-all cursor-pointer shrink-0 focus:outline-none focus:ring-2 focus:ring-amber-500/30",
        checked
          ? "border-amber-500 bg-amber-500 text-white shadow-2xs"
          : "border-amber-500/80 bg-white hover:border-amber-600 dark:bg-slate-900",
        className
      )}
    >
      {checked && <Check className="h-3 w-3 stroke-[3]" />}
    </button>
  );
}

function AssistedStagePill({ stage }: { stage: string }) {
  switch (stage) {
    case "Received":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-600 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-400">
          <Clock className="h-3 w-3" />
          Received
        </span>
      );
    case "Document Verified":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[11px] font-bold text-purple-600 dark:border-purple-800/60 dark:bg-purple-950/40 dark:text-purple-400">
          <FileCheck className="h-3 w-3" />
          Document Verified
        </span>
      );
    case "Applied":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-400">
          <Send className="h-3 w-3" />
          Submitted
        </span>
      );
    case "Submitted":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-600 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-400">
          <Send className="h-3 w-3" />
          Submitted
        </span>
      );
    case "In Review":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-600 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-400">
          <Clock className="h-3 w-3" />
          In Review
        </span>
      );
    case "Approved":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-400">
          <CheckCircle2 className="h-3 w-3" />
          Approved
        </span>
      );
    case "Rejected":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-400">
          <XCircle className="h-3 w-3" />
          Rejected
        </span>
      );
    case "Follow Up Required":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-400">
          <AlertCircle className="h-3 w-3" />
          Follow Up Required
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
          <Clock className="h-3 w-3" />
          {stage}
        </span>
      );
  }
}

function AssistedFilterPicker({ label, placeholder, options, selected, onChange, lang }: { label: string; placeholder: string; options: { value: string; label: string }[]; selected: string[]; onChange: (values: string[]) => void; lang: "en" | "ml" }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = options.filter(option => option.label.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  const caption = selected.length === 0 ? placeholder : selected.length === 1 ? options.find(option => option.value === selected[0])?.label || placeholder : `${selected.length} ${lang === "ml" ? "തിരഞ്ഞെടുത്തു" : "Selected"}`;
  return <div className="space-y-1"><label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</label><Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><button type="button" className={cn("flex h-9 w-full items-center justify-between rounded-lg border px-3 text-left text-xs font-semibold shadow-2xs", selected.length ? "border-primary bg-primary/10 text-primary" : "border-border bg-white text-foreground hover:border-primary/40 dark:bg-slate-800")}><span className="truncate">{caption}</span><ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" /></button></PopoverTrigger><PopoverContent align="start" className="z-[100] w-64 space-y-2 rounded-xl border border-primary/20 bg-white p-2 text-xs shadow-xl dark:bg-slate-900">{options.length > 4 && <div className="relative"><Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder={lang === "ml" ? "തിരയുക..." : "Search..."} className="h-8 w-full rounded-md border border-border bg-slate-50 pl-8 pr-2 text-xs dark:bg-slate-800" /></div>}<div className="flex items-center justify-between border-b border-border px-1.5 py-1 text-[11px] font-bold text-muted-foreground"><span>{selected.length ? `${selected.length} ${lang === "ml" ? "തിരഞ്ഞെടുത്തു" : "selected"}` : (lang === "ml" ? "എല്ലാം" : "All")}</span>{selected.length > 0 && <button type="button" className="text-primary hover:underline" onClick={() => onChange([])}>{lang === "ml" ? "നീക്കം ചെയ്യുക" : "Clear"}</button>}</div><div className="max-h-60 space-y-0.5 overflow-y-auto">{filtered.map(option => { const checked = selected.includes(option.value); return <button type="button" key={option.value} onClick={() => onChange(checked ? selected.filter(value => value !== option.value) : [...selected, option.value])} className={cn("flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left", checked ? "bg-primary/10 font-bold text-primary" : "text-foreground hover:bg-muted")}><span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded border", checked ? "border-primary bg-primary text-white" : "border-slate-300")} >{checked && <Check className="h-3 w-3" />}</span><span className="truncate">{option.label}</span></button>; })}</div></PopoverContent></Popover></div>;
}

function getFullLocalBodyName(body: { en: string; ml: string; type: string } | null | undefined, lang: "en" | "ml"): string {
  if (!body) return "—";
  if (body.type === "corporation") {
    return lang === "ml"
      ? (body.ml.includes("കോർപ്പറേഷൻ") ? body.ml : `${body.ml} കോർപ്പറേഷൻ`)
      : (body.en.includes("Corporation") ? body.en : `${body.en} Corporation`);
  }
  if (body.type === "municipality") {
    return lang === "ml"
      ? (body.ml.includes("മുനിസിപ്പാലിറ്റി") ? body.ml : `${body.ml} മുനിസിപ്പാലിറ്റി`)
      : (body.en.includes("Municipality") ? body.en : `${body.en} Municipality`);
  }
  return lang === "ml"
    ? (body.ml.includes("ഗ്രാമപഞ്ചായത്ത്") ? body.ml : `${body.ml} ഗ്രാമപഞ്ചായത്ത്`)
    : (body.en.includes("Grama Panchayat") ? body.en : `${body.en} Grama Panchayat`);
}

function getWardDisplayName(ward: { number: number; nameEn: string; nameMl: string } | null | undefined, lang: "en" | "ml"): string {
  if (!ward) return "—";
  const wardName = lang === "ml" ? (ward.nameMl || ward.nameEn) : (ward.nameEn || ward.nameMl);
  return lang === "ml"
    ? `വാർഡ് ${ward.number} — ${wardName}`
    : `Ward ${ward.number} — ${wardName}`;
}

function AssistedApplications({ userId, lang }: { userId: string; lang: "en" | "ml" }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: AssistedSortKey; order: "asc" | "desc" }>({ key: "date", order: "desc" });
  const [stage, setStage] = useState<string[]>([]);
  const [draftStage, setDraftStage] = useState<string[]>([]);
  const [sortOpen, setSortOpen] = useState(false);
  const [draftSort, setDraftSort] = useState<typeof sort>({ key: "date", order: "desc" });
  const [filters, setFilters] = useState<{
    date: string;
    department?: string[];
    mandalam?: string[];
    scheme: string[];
    category: string[];
    district: string[];
    localBody: string[];
    ward: string[];
    area: string[];
    creator: string[];
  }>({
    date: "all",
    department: [],
    mandalam: [],
    scheme: [],
    category: [],
    district: [],
    localBody: [],
    ward: [],
    area: [],
    creator: [],
  });
  const [draftFilters, setDraftFilters] = useState(filters);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [combinedFilterOpen, setCombinedFilterOpen] = useState(false);
  const [combinedFilterTab, setCombinedFilterTab] = useState<"status" | "location" | "scheme" | "sort">("status");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [columnOrder, setColumnOrder] = useState<AssistedColumn[]>(() => assistedColumns.map(column => column.id));
  const [dragColumn, setDragColumn] = useState<AssistedColumn | null>(null);
  const [removed, setRemoved] = useState<Set<string>>(() => new Set());
  const [statusOverrides, setStatusOverrides] = useState<Record<string, string>>({});
  const [assignmentOverrides, setAssignmentOverrides] = useState<Record<string, string>>({});
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [assignmentIds, setAssignmentIds] = useState<string[]>([]);
  const [assignmentUser, setAssignmentUser] = useState("");
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importDuplicateMode, setImportDuplicateMode] = useState<"skip" | "update">("skip");
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"csv" | "xlsx" | "pdf">("csv");
  const [exportScope, setExportScope] = useState<"filtered" | "all" | "selected">("filtered");
  const [exportColumnsMode, setExportColumnsMode] = useState<"visible" | "all">("visible");
  const orderedColumns = columnOrder.map(id => assistedColumns.find(column => column.id === id)!).filter(Boolean);
  const moveColumn = (id: AssistedColumn, target: AssistedColumn) => setColumnOrder(previous => { const next = [...previous]; const from = next.indexOf(id), to = next.indexOf(target); if (from < 0 || to < 0 || from === to) return previous; next.splice(from, 1); next.splice(to, 0, id); return next; });
  const [savedProgress, setSavedProgress] = useState<Record<string, { assistingId?: string; status?: string }>>({});
  const defaultVisible: AssistedColumn[] = ["date", "applicant", "scheme", "localBodyWard", "status", "apply", "actions"];
  const [visible, setVisible] = useState<Set<AssistedColumn>>(() => new Set(defaultVisible));
  const tr = (en: string, ml: string) => lang === "ml" ? ml : en;

  const monthNamesEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthNamesMl = ["ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ", "മേയ്", "ജൂൺ", "ജൂലൈ", "ഓഗസ്റ്റ്", "സെപ്റ്റംബർ", "ഒക്ടോബർ", "നവംബർ", "ഡിസംബർ"];

  const [dateFilterOpen, setDateFilterOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string>("This month");
  const [dateMode, setDateMode] = useState<"single" | "range">("single");
  const [calMonth, setCalMonth] = useState<number>(9); // 0-indexed, 9 = October
  const [calYear, setCalYear] = useState<number>(2026);
  const [selectedDay, setSelectedDay] = useState<number>(8);

  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const dateObj = new Date(calYear, calMonth, selectedDay);
  const weekdayName = dateObj.toLocaleDateString("en-US", { weekday: "long" });
  const dayStr = String(selectedDay).padStart(2, "0");
  const monthStr = String(calMonth + 1).padStart(2, "0");
  const formattedSelectedDateText = `${weekdayName}, ${dayStr}/${monthStr}/${calYear}`;

  useEffect(() => {
    const saved: Record<string, { assistingId?: string; status?: string }> = {};
    for (const application of adminApplications) {
      try { const value = window.localStorage.getItem(`vikasita_desktop_mock_progress_v1:${application.id}`); if (value) saved[application.id] = JSON.parse(value); } catch { /* Ignore invalid mock records. */ }
    }
    setSavedProgress(saved);
    setPage(1);
  }, [userId]);

  const allRows = useMemo(() => {
    const ids = mockUsers.filter(user => !["USR-BJP-007", "USR-POL-002", "USR-BJP-008"].includes(user.id)).map(user => user.id);
    const currentUser = loadManagedDesktopUsers().find(u => u.id === userId) || mockUsers.find(u => u.id === userId);

    const mockStatuses = [
      "Received",
      "Document Verified",
      "Applied",
      "Submitted",
      "In Review",
      "Approved",
      "Rejected",
      "Follow Up Required",
    ];

    const targetGeoDistrictId = ((): string => {
      if (!currentUser) return "tsr";
      const id = (currentUser.districtId || "").toLowerCase();
      if (districts.some(d => d.id === id)) return id;
      const name = (currentUser.districtNameEn || currentUser.orgDistrictEn || currentUser.districtNameMl || "").toLowerCase();
      const found = districts.find(d => name.includes(d.en.toLowerCase()) || d.en.toLowerCase().includes(name));
      if (found) return found.id;
      if (name.includes("thiruvananthapuram") || name.includes("trivandrum")) return "tvm";
      if (name.includes("kollam")) return "klm";
      if (name.includes("pathanamthitta")) return "ptm";
      if (name.includes("alappuzha")) return "alp";
      if (name.includes("kottayam")) return "ktm";
      if (name.includes("idukki")) return "idk";
      if (name.includes("ernakulam") || name.includes("kochi")) return "ekm";
      if (name.includes("thrissur")) return "tsr";
      if (name.includes("palakkad")) return "pkd";
      if (name.includes("malappuram")) return "mlp";
      if (name.includes("kozhikode")) return "kkd";
      if (name.includes("wayanad")) return "wyd";
      if (name.includes("kannur")) return "knr";
      if (name.includes("kasaragod")) return "ksd";
      return "tsr";
    })();

    const effectiveDistrictId = targetGeoDistrictId;
    const districtBodies = panchayats.filter(item => item.districtId === effectiveDistrictId);

    const userLbNameEn = currentUser?.localBodyEn || currentUser?.localBodyName || "";
    const userLbNameMl = currentUser?.localBodyMl || userLbNameEn;

    let userMatchedBody = districtBodies.find(item =>
      userLbNameEn && (item.en.toLowerCase().includes(userLbNameEn.toLowerCase()) || userLbNameEn.toLowerCase().includes(item.en.toLowerCase()))
    );

    if (!userMatchedBody && userLbNameEn) {
      userMatchedBody = {
        id: `${effectiveDistrictId}-lb-user`,
        districtId: effectiveDistrictId,
        constituencyId: `${effectiveDistrictId}-c1`,
        ml: userLbNameMl,
        en: userLbNameEn,
        type: userLbNameEn.toLowerCase().includes("corporation")
          ? "corporation"
          : userLbNameEn.toLowerCase().includes("municipality")
          ? "municipality"
          : "panchayat",
      };
    }

    const userWardNameEn = currentUser?.wardEn || currentUser?.wardName || "";
    const userWardNameMl = currentUser?.wardMl || userWardNameEn;
    const userWardNum = Number(currentUser?.wardNumber) || 8;

    const userPrimaryWard: WardItem = {
      id: `${userMatchedBody?.id || "lb"}-ward-${userWardNum}`,
      number: userWardNum,
      nameEn: userWardNameEn || "Ayyanthole",
      nameMl: userWardNameMl || "അയ്യന്തോൾ",
      displayEn: userWardNameEn ? `Ward ${userWardNum} — ${userWardNameEn}` : `Ward ${userWardNum} — Ayyanthole`,
      displayMl: userWardNameMl ? `വാർഡ് ${userWardNum} — ${userWardNameMl}` : `വാർഡ് ${userWardNum} — അയ്യന്തോൾ`,
    };

    return adminApplications.flatMap((application, index) => {
      let assistingId = ids[(index + 1) % ids.length];
      let status: string = mockStatuses[index % mockStatuses.length];
      const progress = savedProgress[application.id];
      if (progress) { assistingId = progress.assistingId || assistingId; status = progress.status || status; }
      assistingId = assignmentOverrides[application.id] || assistingId;
      status = statusOverrides[application.id] || status;
      if (removed.has(application.id)) return [];

      // Ensure target user profile has a rich list of assisted applications
      if (assistingId !== userId && (index % 3 !== 0)) return [];

      const scheme = schemes.find(item => item.id === application.schemeId);
      const updatedApp = { ...application, districtId: effectiveDistrictId };

      const body = userMatchedBody || (districtBodies.length > 0 ? districtBodies[index % districtBodies.length] : undefined);

      let ward: WardItem | undefined = undefined;
      if (userWardNameEn && index % 3 !== 0) {
        ward = userPrimaryWard;
      } else {
        const bodyWards = body ? getWardsForLocalBody(body.id) : [];
        if (userWardNameEn && bodyWards.length > 0) {
          const w = bodyWards[index % bodyWards.length];
          ward = {
            ...w,
            displayEn: `Ward ${w.number} — ${w.nameEn}`,
            displayMl: `വാർഡ് ${w.number} — ${w.nameMl}`,
          };
        } else {
          ward = bodyWards.length > 0 ? bodyWards[index % bodyWards.length] : userPrimaryWard;
        }
      }

      const districtMandalams = constituencies.filter(item => item.districtId === effectiveDistrictId);
      const mandalam = (ward?.constituencyId ? constituencies.find(item => item.id === ward.constituencyId) : undefined) || districtMandalams[index % districtMandalams.length];
      const area = currentUser?.areaEn || ["Thiruvananthapuram Urban", "Kollam East", "Alappuzha North", "Kottayam West", "Idukki Central", "Ernakulam Metro", "Thrissur North", "Palakkad Rural"][index % 8];
      const updated = new Date(Date.parse(application.submittedAt || application.createdAt) + ((index * 3) % 48) * 3600000).toISOString();

      const localBodyDisplay = {
        en: getFullLocalBodyName(body, "en"),
        ml: getFullLocalBodyName(body, "ml"),
      };
      const wardDisplay = {
        en: getWardDisplayName(ward, "en"),
        ml: getWardDisplayName(ward, "ml"),
      };

      return [{ application: updatedApp, scheme, status, body, ward, mandalam, area, updated, localBodyDisplay, wardDisplay }];
    });
  }, [userId, savedProgress, removed, statusOverrides, assignmentOverrides]);

  const statusCounts = useMemo(() => {
    let applications = allRows.length;
    let approved = 0;
    let rejected = 0;
    let inReview = 0;
    let pending = 0;

    for (const row of allRows) {
      if (row.status === "Approved" || row.status === "Submitted") {
        approved++;
      } else if (row.status === "Rejected") {
        rejected++;
      } else if (row.status === "In Review") {
        inReview++;
      } else {
        pending++;
      }
    }

    return { applications, approved, rejected, inReview, pending };
  }, [allRows]);

  const activeStageValues = useMemo(
    () => stage.flatMap(value => value === "Beneficiaries" ? ["Approved", "Submitted"] : [value]),
    [stage],
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    const collator = new Intl.Collator(lang, { sensitivity: "base" });
    const value = (row: typeof allRows[number]): string | number => sort.key === "date" ? row.application.createdAt : sort.key === "updated" ? row.updated : sort.key === "name" ? getApplicantName(row.application.applicant, lang) : sort.key === "scheme" ? row.scheme?.[lang] || "" : sort.key === "category" ? row.scheme?.category || "" : sort.key === "district" ? getDistrictName(row.application.districtId, lang) : sort.key === "mandalam" ? row.mandalam?.[lang] || "" : sort.key === "localBody" ? row.localBodyDisplay[lang] : sort.key === "ward" ? row.ward?.number ?? -1 : sort.key === "creator" ? row.application.reviewer : applicationStatuses.indexOf(row.status as typeof applicationStatuses[number]);
    return allRows.filter(row =>
      (!activeStageValues.length || activeStageValues.includes(row.status)) &&
      (!(filters.department || []).length || (filters.department || []).includes(row.scheme?.ministry?.[lang] || "")) &&
      (!(filters.mandalam || []).length || (filters.mandalam || []).includes(row.mandalam?.[lang] || "")) &&
      (!filters.scheme.length || filters.scheme.includes(row.application.schemeId)) &&
      (!filters.category.length || filters.category.includes(row.scheme?.category || "")) &&
      (!filters.district.length || filters.district.includes(row.application.districtId)) &&
      (!filters.localBody.length || filters.localBody.includes(row.localBodyDisplay.en) || filters.localBody.includes(row.localBodyDisplay.ml)) &&
      (!filters.ward.length || filters.ward.includes(row.wardDisplay.en) || filters.ward.includes(row.wardDisplay.ml)) &&
      (!filters.area.length || filters.area.includes(row.area)) &&
      (!filters.creator.length || filters.creator.includes(row.application.reviewer)) &&
      (filters.date === "all" || (filters.date === "today" ? new Date(row.application.createdAt).toDateString() === new Date().toDateString() : Date.parse(row.application.createdAt) >= Date.now() - Number(filters.date) * 86400000)) &&
      (!search || [row.application.applicant, getApplicantName(row.application.applicant, lang), row.scheme?.en, row.scheme?.ml, row.application.reference, getDistrictName(row.application.districtId, lang), row.localBodyDisplay.en, row.localBodyDisplay.ml, row.wardDisplay.en, row.wardDisplay.ml].some(item => item?.toLocaleLowerCase().includes(search)))
    ).sort((a, b) => { const av = value(a), bv = value(b); if (av === "" || av === -1 || bv === "" || bv === -1) return av === bv ? 0 : av === "" || av === -1 ? 1 : -1; return (sort.order === "asc" ? 1 : -1) * (typeof av === "number" && typeof bv === "number" ? av - bv : collator.compare(String(av), String(bv))); });
  }, [allRows, query, stage, activeStageValues, sort, filters, lang]);

  const pages = Math.max(1, Math.ceil(filtered.length / 10));
  const shown = filtered.slice((page - 1) * 10, page * 10);
  const statuses = [...new Set(allRows.map(row => row.status))].sort();

  const assistedFilterFieldOptions = (
    key: "scheme" | "category" | "department" | "mandalam" | "district" | "localBody" | "ward" | "area" | "creator",
  ) => {
    const values = Array.from(new Set(allRows.map(row =>
      key === "scheme" ? row.application.schemeId
        : key === "category" ? row.scheme?.category || ""
        : key === "department" ? row.scheme?.ministry?.[lang] || ""
        : key === "mandalam" ? row.mandalam?.[lang] || ""
        : key === "district" ? row.application.districtId
        : key === "localBody" ? row.localBodyDisplay[lang]
        : key === "ward" ? row.wardDisplay[lang]
        : key === "creator" ? row.application.reviewer
        : row.area
    ).filter(value => value && value !== "—")));
    return values
      .map(value => ({
        value,
        label: key === "scheme"
          ? schemes.find(item => item.id === value)?.[lang] || value
          : key === "district"
            ? getDistrictName(value, lang)
            : value,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, lang));
  };
  const combinedFilterActive =
    stage.length > 0 ||
    filters.date !== "all" ||
    [filters.department || [], filters.mandalam || [], filters.scheme, filters.category, filters.district, filters.localBody, filters.ward, filters.area, filters.creator].some(
      (value) => value.length > 0,
    ) ||
    sort.key !== "date" ||
    sort.order !== "desc";
  const profileUser = useMemo(
    () => loadManagedDesktopUsers().find(user => user.id === userId) || mockUsers.find(user => user.id === userId),
    [userId],
  );
  const profileRoleText = `${(profileUser as any)?.assignedRole || ""} ${(profileUser as any)?.designationEn || ""}`.toLowerCase();
  const isWardScopeUser = profileRoleText.includes("ward");
  const isAreaScopeUser = !isWardScopeUser && profileRoleText.includes("area");
  const locationTabAvailable = !isWardScopeUser;
  const profileAreaLabel =
    (profileUser as any)?.areaEn ||
    (profileUser as any)?.areaMl ||
    (profileUser as any)?.localBodyEn ||
    "—";
  const profileOrgDistrictLabel =
    (profileUser as any)?.orgDistrictEn ||
    (profileUser as any)?.districtNameEn ||
    "—";
  const selectedMandalamValues = draftFilters.mandalam || [];
  const selectedAreaValues = draftFilters.area || [];
  const selectedDepartmentValues = draftFilters.department || [];
  const selectedCategoryValues = draftFilters.category || [];
  const locationMandalamOptions = assistedFilterFieldOptions("mandalam");
  const locationAreaOptions = assistedFilterFieldOptions("area").filter(option =>
    !selectedMandalamValues.length ||
    allRows.some(row =>
      selectedMandalamValues.includes(row.mandalam?.[lang] || "") && row.area === option.value
    )
  );
  const locationWardOptions = assistedFilterFieldOptions("ward").filter(option =>
    !selectedAreaValues.length ||
    allRows.some(row =>
      selectedAreaValues.includes(row.area) && row.wardDisplay[lang] === option.value
    )
  );
  const areaScopedWardOptions = assistedFilterFieldOptions("ward").filter(option =>
    profileAreaLabel === "—" ||
    allRows.some(row => row.area === profileAreaLabel && row.wardDisplay[lang] === option.value)
  );
  const schemeDepartmentOptions = assistedFilterFieldOptions("department");
  const schemeCategoryOptions = assistedFilterFieldOptions("category").filter(option =>
    !selectedDepartmentValues.length ||
    allRows.some(row =>
      selectedDepartmentValues.includes(row.scheme?.ministry?.[lang] || "") &&
      (row.scheme?.category || "") === option.value
    )
  );
  const schemeOptions = assistedFilterFieldOptions("scheme").filter(option => {
    const row = allRows.find(item => item.application.schemeId === option.value);
    if (!row) return false;
    if (selectedDepartmentValues.length && !selectedDepartmentValues.includes(row.scheme?.ministry?.[lang] || "")) return false;
    if (selectedCategoryValues.length && !selectedCategoryValues.includes(row.scheme?.category || "")) return false;
    return true;
  });
  const assistedStatusOptions: { label: string; values: string[]; color: string }[] = [
    { label: tr("All Statuses", "എല്ലാ സ്ഥിതികളും"), values: [], color: "#ff6900" },
    { label: tr("Received", "ലഭിച്ചു"), values: ["Received"], color: "#0ea5e9" },
    { label: tr("Documents Verified", "രേഖകൾ പരിശോധിച്ചു"), values: ["Document Verified"], color: "#8b5cf6" },
    { label: tr("Submitted", "അപേക്ഷിച്ചു"), values: ["Applied"], color: "#3b82f6" },
    { label: tr("In Review", "പരിശോധനയിൽ"), values: ["In Review"], color: "#f59e0b" },
    { label: tr("Rejected", "നിരസിച്ചു"), values: ["Rejected"], color: "#ef4444" },
    { label: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"), values: ["Approved", "Submitted"], color: "#10b981" },
  ];

  const getPageNumbers = () => {
    const maxButtons = 7;
    if (pages <= maxButtons) {
      return Array.from({ length: pages }, (_, i) => i + 1);
    }
    let start = Math.max(1, page - 3);
    let end = Math.min(pages, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  const deleteMock = (ids: string[]) => {
    if (!window.confirm(tr("Remove selected mock applications from this profile?", "തിരഞ്ഞെടുത്ത മോക്ക് അപേക്ഷകൾ നീക്കണോ?"))) return;
    setRemoved(previous => new Set([...previous, ...ids]));
    setSelected(new Set());
    setPage(1);
    toast.success(tr("Application(s) deleted successfully", "അപേക്ഷ വിജയകരമായി നീക്കം ചെയ്തു"));
  };

  const exportSelected = () => {
    const rows = allRows.filter(row => selected.has(row.application.id));
    const csv = [["Application", "Applicant", "Scheme", "Status"], ...rows.map(row => [row.application.reference, row.application.applicant, row.scheme?.en || row.application.schemeId, row.status])].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "assisted-applications.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_4px_14px_rgba(15,23,42,0.1)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.25)]">
    <div className="flex flex-wrap items-center justify-between gap-3 bg-card px-5 py-3.5 border-b border-border/60">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-sm font-bold text-foreground">{tr("Assisted Applications", "സഹായിച്ച അപേക്ഷകൾ")} ({allRows.length})</h2>
        
        {/* Status Metric Card */}
        <div className="inline-flex items-center overflow-hidden rounded-md border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          <button
            type="button"
            onClick={() => { setStage([]); setPage(1); }}
            title={tr("Show all applications", "എല്ലാ അപേക്ഷകളും കാണിക്കുക")}
            className={cn(
              "flex flex-col items-center justify-center px-2.5 py-0.5 sm:px-3 sm:py-0.5 transition-colors cursor-pointer border-r border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60",
              stage.length === 0 && "bg-slate-100 dark:bg-slate-800 font-bold"
            )}
          >
            <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 leading-tight">
              {statusCounts.applications}
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              {tr("Applications", "അപേക്ഷകൾ")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const isApprovedActive = stage.includes("Approved") && stage.length <= 2;
              setStage(isApprovedActive ? [] : ["Approved", "Submitted"]);
              setPage(1);
            }}
            title={tr("Filter by Approved", "അംഗീകരിച്ചവ വഴി ഫിൽട്ടർ ചെയ്യുക")}
            className={cn(
              "flex flex-col items-center justify-center px-2.5 py-0.5 sm:px-3 sm:py-0.5 transition-colors cursor-pointer border-r border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60",
              stage.includes("Approved") && stage.length <= 2 && "bg-emerald-50 dark:bg-emerald-950/40 font-bold"
            )}
          >
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 leading-tight">
              {statusCounts.approved}
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              {tr("Approved", "അംഗീകരിച്ചത്")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const isRejectedActive = stage.length === 1 && stage[0] === "Rejected";
              setStage(isRejectedActive ? [] : ["Rejected"]);
              setPage(1);
            }}
            title={tr("Filter by Rejected", "നിരസിച്ചവ വഴി ഫിൽട്ടർ ചെയ്യുക")}
            className={cn(
              "flex flex-col items-center justify-center px-2.5 py-0.5 sm:px-3 sm:py-0.5 transition-colors cursor-pointer border-r border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60",
              stage.length === 1 && stage[0] === "Rejected" && "bg-rose-50 dark:bg-rose-950/40 font-bold"
            )}
          >
            <span className="text-xs font-extrabold text-rose-600 dark:text-rose-400 leading-tight">
              {statusCounts.rejected}
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              {tr("Rejected", "നിരസിച്ചത്")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const isInReviewActive = stage.length === 1 && stage[0] === "In Review";
              setStage(isInReviewActive ? [] : ["In Review"]);
              setPage(1);
            }}
            title={tr("Filter by In Review", "പരിശോധനയിലുള്ളവ വഴി ഫിൽട്ടർ ചെയ്യുക")}
            className={cn(
              "flex flex-col items-center justify-center px-2.5 py-0.5 sm:px-3 sm:py-0.5 transition-colors cursor-pointer border-r border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60",
              stage.length === 1 && stage[0] === "In Review" && "bg-blue-50 dark:bg-blue-950/40 font-bold"
            )}
          >
            <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 leading-tight">
              {statusCounts.inReview}
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              {tr("In Review", "പരിശോധനയിൽ")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const isPendingActive = stage.includes("Received") || stage.includes("Pending");
              setStage(isPendingActive ? [] : ["Received", "Document Verified", "Applied", "Follow Up Required", "Pending"]);
              setPage(1);
            }}
            title={tr("Filter by Pending", "തീർപ്പുകൽപ്പിക്കാത്തവ വഴി ഫിൽട്ടർ ചെയ്യുക")}
            className={cn(
              "flex flex-col items-center justify-center px-2.5 py-0.5 sm:px-3 sm:py-0.5 transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60",
              (stage.includes("Received") || stage.includes("Pending")) && "bg-amber-50 dark:bg-amber-950/40 font-bold"
            )}
          >
            <span className="text-xs font-extrabold text-amber-600 dark:text-amber-500 leading-tight">
              {statusCounts.pending}
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              {tr("Pending", "തീർപ്പുകൽപ്പിക്കാത്തത്")}
            </span>
          </button>
        </div>

        {selected.size > 0 && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white p-1 text-xs shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <span className="px-2 font-extrabold text-slate-900 dark:text-slate-100">
              {selected.size}/{filtered.length} {tr("selected", "തിരഞ്ഞെടുത്തു")}
            </span>
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />
            <button
              type="button"
              onClick={() => { setAssignmentIds([...selected]); setAssignmentUser(""); setAssignmentOpen(true); }}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-slate-50 transition-colors shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-slate-800 dark:text-slate-200" />
              {tr("Assign To User", "ഉപയോക്താവിന് നൽകുക")}
            </button>
            <button
              type="button"
              onClick={exportSelected}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-slate-50 transition-colors shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-slate-800 dark:text-slate-200" />
              {tr("Export", "എക്സ്പോർട്ട്")}
            </button>
            <button
              type="button"
              onClick={() => deleteMock([...selected])}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-3 py-1 text-xs font-bold text-rose-600 hover:bg-rose-100 transition-colors shadow-2xs dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
              {tr("Delete", "നീക്കം ചെയ്യുക")}
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {/* 1. Date Filter Action */}
        <div className="inline-flex h-8 items-center rounded-md border border-slate-200/90 bg-white px-1 text-xs font-bold text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
          <button
            type="button"
            onClick={() => {
              if (calMonth === 0) {
                setCalMonth(11);
                setCalYear((prev) => prev - 1);
              } else {
                setCalMonth((prev) => prev - 1);
              }
            }}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={tr("Previous month", "മുമ്പത്തെ മാസം")}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDateFilterOpen(true)}
            className="flex items-center gap-1.5 px-2 py-0.5 hover:text-orange-600 cursor-pointer transition-colors font-bold text-slate-900 dark:text-slate-100 text-xs"
          >
            <Calendar className="h-3.5 w-3.5 text-orange-500 shrink-0" />
            <span>{monthNamesEn[calMonth]} {calYear}</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (calMonth === 11) {
                setCalMonth(0);
                setCalYear((prev) => prev + 1);
              } else {
                setCalMonth((prev) => prev + 1);
              }
            }}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={tr("Next month", "അടുത്ത മാസം")}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 2. Manage Columns Action */}
        <button
          type="button"
          aria-label={tr("Manage columns", "കോളങ്ങൾ ക്രമീകരിക്കുക")}
          onClick={() => setColumnsOpen(true)}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Columns3 className="h-4 w-4" />
        </button>

        {/* 3. Sort Action */}
        <Popover
          open={false}
          onOpenChange={(open) => {
            if (!open) return;
            setDraftStage(stage);
            setDraftFilters(filters);
            setDraftSort(sort);
            setCombinedFilterTab("status");
            setCombinedFilterOpen(true);
          }}
        >
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md border px-3.5 text-xs font-bold transition-colors shadow-2xs cursor-pointer",
                combinedFilterActive
                  ? "border-orange-300 bg-white text-slate-900 dark:border-orange-800 dark:bg-slate-900 dark:text-white"
                  : "border-slate-200/90 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-orange-500" />
              {tr("Filter", "ഫിൽട്ടർ")}
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72 space-y-3.5 rounded-xl border border-border bg-white p-4 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
              <span className="flex items-center gap-2 text-xs font-bold">
                <ArrowUpDown className="h-4 w-4 text-primary" />
                {tr("Sort Applications", "അപേക്ഷകൾ ക്രമീകരിക്കുക")}
              </span>
              <button aria-label={tr("Close", "അടയ്ക്കുക")} onClick={() => setSortOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="block text-xs font-semibold">
              {tr("Sort By", "ക്രമീകരിക്കേണ്ട ഫീൽഡ്")}
              <select value={draftSort.key} onChange={event => { const key = event.target.value as AssistedSortKey; setDraftSort({ key, order: key === "date" || key === "updated" ? "desc" : "asc" }); }} className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-2">
                {assistedSortOptions.map(option => <option key={option.value} value={option.value}>{option[lang]}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold">
              {tr("Sort Order", "ക്രമം")}
              <select value={draftSort.order} onChange={event => setDraftSort({ ...draftSort, order: event.target.value as "asc" | "desc" })} className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-2">
                <option value="asc">{draftSort.key === "date" || draftSort.key === "updated" ? tr("Oldest first", "പഴയവ ആദ്യം") : draftSort.key === "ward" ? tr("Low to High", "കുറഞ്ഞതിൽ നിന്ന് കൂടിയത്") : draftSort.key === "status" ? tr("Workflow Order", "വർക്ക്ഫ്ലോ ക്രമം") : "A–Z"}</option>
                <option value="desc">{draftSort.key === "date" || draftSort.key === "updated" ? tr("Newest first", "പുതിയവ ആദ്യം") : draftSort.key === "ward" ? tr("High to Low", "കൂടുതലിൽ നിന്ന് കുറവ്") : draftSort.key === "status" ? tr("Reverse Workflow Order", "വിപരീത വർക്ക്ഫ്ലോ ക്രമം") : "Z–A"}</option>
              </select>
            </label>
            <div className="flex justify-between border-t border-border/60 pt-2">
              <Button variant="outline" size="sm" onClick={() => { setSort({ key: "date", order: "desc" }); setPage(1); setSortOpen(false); }}>
                {tr("Reset", "റീസെറ്റ്")}
              </Button>
              <Button size="sm" onClick={() => { setSort(draftSort); setPage(1); setSortOpen(false); }}>
                {tr("Apply Sorting", "ക്രമീകരണം പ്രയോഗിക്കുക")}
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {/* 5. 3-Dot More Actions (Import / Export) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              title={tr("More options", "കൂടുതൽ ഓപ്ഷനുകൾ")}
            >
              <MoreVertical className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 p-1 space-y-0.5 shadow-xl border-border bg-white dark:bg-slate-900">
            <DropdownMenuItem
              onClick={() => {
                setImportFile(null);
                setImportDialogOpen(true);
              }}
              className="cursor-pointer text-xs font-semibold"
            >
              <Upload className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
              {tr("Import Applications", "ഇംപോർട്ട് അപേക്ഷകൾ")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setExportDialogOpen(true);
              }}
              className="cursor-pointer text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
              {tr("Export Applications", "എക്സ്പോർട്ട് അപേക്ഷകൾ")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
        <Sheet open={columnsOpen} onOpenChange={setColumnsOpen}>
          <SheetContent side="right" className="flex w-full flex-col bg-card p-0 sm:max-w-md [&>button]:hidden">
            <SheetHeader className="border-b border-border/80 p-5 text-left space-y-1.5">
              <div className="flex items-center justify-between">
                <SheetTitle className="flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/10 text-orange-600 border border-orange-500/20">
                    <Columns3 className="h-4 w-4" />
                  </span>
                  {tr("Manage Columns", "കോളങ്ങൾ കൈകാര്യം ചെയ്യുക")}
                </SheetTitle>
                <button
                  type="button"
                  onClick={() => setColumnsOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-orange-500/40 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr("Check to show or hide columns. Drag handle to reorder columns in the table.", "കോളങ്ങൾ കാണിക്കാനോ മറയ്ക്കാനോ ചെക്ക് ചെയ്യുക. കോളങ്ങൾ ക്രമം മാറ്റാൻ ഡ്രാഗ് ചെയ്യുക.")}
              </p>
            </SheetHeader>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">
                  {visible.size} of {orderedColumns.length} {tr("visible", "ദൃശ്യമാണ്")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (visible.size === orderedColumns.length) {
                      setVisible(new Set(defaultVisible));
                    } else {
                      setVisible(new Set(orderedColumns.map((c) => c.id)));
                    }
                  }}
                  className="text-orange-600 hover:underline cursor-pointer dark:text-orange-400"
                >
                  {visible.size === orderedColumns.length ? tr("Reset", "റീസെറ്റ്") : tr("Show All", "എല്ലാം കാണിക്കുക")}
                </button>
              </div>
              <div className="space-y-2.5">
                {orderedColumns.map((column) => {
                  const isChecked = visible.has(column.id);
                  return (
                    <div
                      key={column.id}
                      draggable
                      onDragStart={() => setDragColumn(column.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragColumn) moveColumn(dragColumn, column.id);
                        setDragColumn(null);
                      }}
                      className="flex items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-xs shadow-2xs transition-colors hover:border-orange-500/40 dark:border-slate-800 dark:bg-slate-900 cursor-grab active:cursor-grabbing"
                    >
                      <GripVertical className="h-4 w-4 text-slate-400 shrink-0" />
                      <CircularCheckbox
                        checked={isChecked}
                        onChange={() =>
                          setVisible((prev) => {
                            const next = new Set(prev);
                            next.has(column.id) ? next.delete(column.id) : next.add(column.id);
                            return next;
                          })
                        }
                        ariaLabel={column[lang]}
                        className="h-5 w-5"
                      />
                      <span
                        onClick={() =>
                          setVisible((prev) => {
                            const next = new Set(prev);
                            next.has(column.id) ? next.delete(column.id) : next.add(column.id);
                            return next;
                          })
                        }
                        className="font-bold text-slate-900 dark:text-slate-100 cursor-pointer flex-1 text-xs"
                      >
                        {column[lang]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800 p-4 bg-card">
              <button
                type="button"
                onClick={() => {
                  setColumnOrder(assistedColumns.map((c) => c.id));
                  setVisible(new Set(defaultVisible));
                }}
                className="rounded-lg border border-slate-200/90 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {tr("Reset to Default", "പുനഃസജ്ജമാക്കുക")}
              </button>
              <button
                type="button"
                onClick={() => setColumnsOpen(false)}
                className="rounded-lg bg-orange-600 px-5 py-2 text-xs font-bold text-white hover:bg-orange-700 transition-colors shadow-sm cursor-pointer dark:bg-orange-500 dark:hover:bg-orange-600"
              >
                {tr("Done", "പൂർത്തിയായി")}
              </button>
            </div>
          </SheetContent>
        </Sheet>
        <Sheet open={dateFilterOpen} onOpenChange={setDateFilterOpen}>
          <SheetContent side="right" className="flex w-full flex-col bg-card p-0 sm:max-w-md [&>button]:hidden">
            <SheetHeader className="border-b border-border/80 p-5 text-left space-y-1.5">
              <div className="flex items-center justify-between">
                <SheetTitle className="flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 border border-orange-500/20">
                    <Calendar className="h-4 w-4" />
                  </span>
                  {tr("Date filter", "തീയതി ഫിൽട്ടർ")}
                </SheetTitle>
                <button
                  type="button"
                  onClick={() => setDateFilterOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-orange-500/40 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr("Choose a preset, single date, or date range.", "ഒരു പ്രീസെറ്റ്, സിംഗിൾ തീയതി അല്ലെങ്കിൽ തീയതി പരിധി തിരഞ്ഞെടുക്കുക.")}
              </p>
            </SheetHeader>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="flex flex-wrap gap-2">
                {[
                  "All time",
                  "Today",
                  "Yesterday",
                  "This week",
                  "Last week",
                  "This month",
                  "Last month",
                  "This year",
                  "Last year",
                ].map((preset) => {
                  const isActive = selectedPreset === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(preset);
                        if (preset === "This month") {
                          setCalMonth(9);
                          setCalYear(2026);
                        }
                      }}
                      className={cn(
                        "rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer",
                        isActive
                          ? "bg-orange-600 text-white shadow-xs dark:bg-orange-500"
                          : "border border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                      )}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {tr("Select date", "തീയതി തിരഞ്ഞെടുക്കുക")}
                </span>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setDateMode("single")}
                    className={cn(
                      "cursor-pointer pb-0.5 transition-colors",
                      dateMode === "single"
                        ? "border-b-2 border-orange-600 text-orange-600 dark:border-orange-500 dark:text-orange-400"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    )}
                  >
                    {tr("Single Date", "സിംഗിൾ തീയതി")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDateMode("range")}
                    className={cn(
                      "cursor-pointer pb-0.5 transition-colors",
                      dateMode === "range"
                        ? "border-b-2 border-orange-600 text-orange-600 dark:border-orange-500 dark:text-orange-400"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    )}
                  >
                    {tr("Date Range", "തീയതി പരിധി")}
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {monthNamesEn[calMonth]} {calYear}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (calMonth === 0) {
                          setCalMonth(11);
                          setCalYear((prev) => prev - 1);
                        } else {
                          setCalMonth((prev) => prev - 1);
                        }
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (calMonth === 11) {
                          setCalMonth(0);
                          setCalYear((prev) => prev + 1);
                        } else {
                          setCalMonth((prev) => prev + 1);
                        }
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-400">
                  <span>S</span>
                  <span>M</span>
                  <span>T</span>
                  <span>W</span>
                  <span>T</span>
                  <span>F</span>
                  <span>S</span>
                </div>

                <div className="grid grid-cols-7 gap-y-1 text-center text-xs font-medium">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const dayNum = i + 1;
                    const isSelected = selectedDay === dayNum;
                    return (
                      <button
                        key={dayNum}
                        type="button"
                        onClick={() => setSelectedDay(dayNum)}
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full mx-auto text-xs font-bold transition-all cursor-pointer",
                          isSelected
                            ? "bg-orange-600 text-white shadow-xs dark:bg-orange-500"
                            : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        )}
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 p-4 bg-card">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {formattedSelectedDateText}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDateFilterOpen(false)}
                  className="rounded-full border border-slate-200/90 bg-white px-5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  {tr("Cancel", "റദ്ദാക്കുക")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setDateFilterOpen(false);
                    toast.success(tr("Date filter applied", "തീയതി ഫിൽട്ടർ പ്രയോഗിച്ചു"));
                  }}
                  className="rounded-full bg-orange-600 px-6 py-2 text-xs font-bold text-white hover:bg-orange-700 transition-colors shadow-sm cursor-pointer dark:bg-orange-500 dark:hover:bg-orange-600"
                >
                  {tr("Done", "പൂർത്തിയായി")}
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
        <Sheet open={combinedFilterOpen} onOpenChange={setCombinedFilterOpen}>
          <SheetContent side="right" className="flex w-full flex-col bg-card p-0 sm:max-w-lg [&>button]:hidden">
            <SheetHeader className="border-b border-border p-5 text-left">
              <div className="flex items-center justify-between">
                <SheetTitle className="flex items-center gap-2 text-base font-bold">
                  <Filter className="h-5 w-5 text-primary" />
                  {tr("Filter & Sort", "ഫിൽട്ടർ & ക്രമീകരണം")}
                </SheetTitle>
                <button
                  type="button"
                  onClick={() => setCombinedFilterOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted"
                  aria-label={tr("Close", "അടയ്ക്കുക")}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                {tr("Filter and sort assisted applications.", "സഹായിച്ച അപേക്ഷകൾ ഫിൽട്ടർ ചെയ്ത് ക്രമീകരിക്കുക.")}
              </p>
            </SheetHeader>

            <div className="flex min-h-0 flex-1 overflow-hidden">
              <nav className="w-[34%] shrink-0 border-r border-border bg-slate-50 dark:bg-slate-800/40">
                {([
                  { id: "status", label: tr("Status", "സ്ഥിതി"), Icon: CheckCircle2 },
                  ...(locationTabAvailable
                    ? [{ id: "location", label: tr("Location", "സ്ഥലം"), Icon: MapPin }]
                    : []),
                  { id: "scheme", label: tr("Scheme", "പദ്ധതി"), Icon: FileText },
                  { id: "sort", label: tr("Sort", "ക്രമീകരണം"), Icon: ArrowUpDown },
                ] as { id: "status" | "location" | "scheme" | "sort"; label: string; Icon: any }[]).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCombinedFilterTab(id)}
                    className={cn(
                      "flex w-full items-center gap-1.5 border-b border-l-4 border-slate-100 px-3 py-3 text-left text-xs font-bold dark:border-slate-800",
                      combinedFilterTab === id
                        ? "border-l-primary bg-white text-primary dark:bg-slate-900"
                        : "border-l-transparent text-slate-600 dark:text-slate-400",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </nav>

              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                {combinedFilterTab === "status" && (
                  <div>
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {tr("Application Status", "അപേക്ഷയുടെ സ്ഥിതി")}
                    </p>
                    <div className="space-y-1">
                      {assistedStatusOptions.map(option => {
                        const isSelected =
                          option.values.length === 0
                            ? draftStage.length === 0
                            : draftStage.length === option.values.length &&
                              option.values.every(value => draftStage.includes(value));
                        return (
                          <button
                            key={option.label}
                            type="button"
                            onClick={() => setDraftStage(option.values)}
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition-colors",
                              isSelected
                                ? "bg-orange-50 font-extrabold text-slate-900 dark:bg-orange-950/30 dark:text-white"
                                : "font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60",
                            )}
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: option.color }}
                              />
                              <span>{option.label}</span>
                            </span>
                            <span
                              className={cn(
                                "flex h-4.5 w-4.5 items-center justify-center rounded-full border",
                                isSelected
                                  ? "border-primary bg-primary text-white"
                                  : "border-slate-300 text-transparent dark:border-slate-600",
                              )}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {combinedFilterTab === "location" && (
                  <div className="space-y-4">
                    {isAreaScopeUser ? (
                      <>
                        <div className="rounded-lg border border-border bg-slate-50 px-3 py-2.5 dark:bg-slate-800/60">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {tr("Area", "ഏരിയ")}
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-foreground">{profileAreaLabel}</p>
                        </div>
                        <AssistedFilterPicker
                          label={tr("Ward", "വാർഡ്")}
                          placeholder={tr("Select Ward", "വാർഡ് തിരഞ്ഞെടുക്കുക")}
                          options={areaScopedWardOptions}
                          selected={draftFilters.ward}
                          onChange={values => setDraftFilters(current => ({ ...current, ward: values }))}
                          lang={lang}
                        />
                      </>
                    ) : (
                      <>
                        <div className="rounded-lg border border-border bg-slate-50 px-3 py-2.5 dark:bg-slate-800/60">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {tr("Organisational District", "സംഘടനാ ജില്ല")}
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-foreground">{profileOrgDistrictLabel}</p>
                        </div>
                        <AssistedFilterPicker
                          label={tr("Assembly Mandalam", "അസംബ്ലി മണ്ഡലം")}
                          placeholder={tr("Select Assembly Mandalam", "മണ്ഡലം തിരഞ്ഞെടുക്കുക")}
                          options={locationMandalamOptions}
                          selected={draftFilters.mandalam || []}
                          onChange={values => setDraftFilters(current => ({ ...current, mandalam: values }))}
                          lang={lang}
                        />
                        <AssistedFilterPicker
                          label={tr("Area", "ഏരിയ")}
                          placeholder={tr("Select Area", "ഏരിയ തിരഞ്ഞെടുക്കുക")}
                          options={locationAreaOptions}
                          selected={draftFilters.area}
                          onChange={values => setDraftFilters(current => ({ ...current, area: values }))}
                          lang={lang}
                        />
                        <AssistedFilterPicker
                          label={tr("Ward", "വാർഡ്")}
                          placeholder={tr("Select Ward", "വാർഡ് തിരഞ്ഞെടുക്കുക")}
                          options={locationWardOptions}
                          selected={draftFilters.ward}
                          onChange={values => setDraftFilters(current => ({ ...current, ward: values }))}
                          lang={lang}
                        />
                      </>
                    )}
                  </div>
                )}

                {combinedFilterTab === "scheme" && (
                  <div className="space-y-4">
                    <AssistedFilterPicker
                      label={tr("Scheme Department", "പദ്ധതി വകുപ്പ്")}
                      placeholder={tr("Select Department", "വകുപ്പ് തിരഞ്ഞെടുക്കുക")}
                      options={schemeDepartmentOptions}
                      selected={draftFilters.department || []}
                      onChange={values => setDraftFilters(current => ({ ...current, department: values, category: [], scheme: [] }))}
                      lang={lang}
                    />
                    <AssistedFilterPicker
                      label={tr("Scheme Category", "പദ്ധതി വിഭാഗം")}
                      placeholder={tr("Select Category", "വിഭാഗം തിരഞ്ഞെടുക്കുക")}
                      options={schemeCategoryOptions}
                      selected={draftFilters.category}
                      onChange={values => setDraftFilters(current => ({ ...current, category: values, scheme: [] }))}
                      lang={lang}
                    />
                    <AssistedFilterPicker
                      label={tr("Scheme", "പദ്ധതി")}
                      placeholder={tr("Select Scheme", "പദ്ധതി തിരഞ്ഞെടുക്കുക")}
                      options={schemeOptions}
                      selected={draftFilters.scheme}
                      onChange={values => setDraftFilters(current => ({ ...current, scheme: values }))}
                      lang={lang}
                    />
                  </div>
                )}

                {combinedFilterTab === "sort" && (
                  <div className="space-y-4">
                    <div>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {tr("Sort By", "ക്രമീകരിക്കേണ്ട ഫീൽഡ്")}
                      </p>
                      <div className="relative">
                        <select
                          value={draftSort.key}
                          onChange={event => {
                            const key = event.target.value as AssistedSortKey;
                            setDraftSort({ key, order: key === "date" || key === "updated" ? "desc" : "asc" });
                          }}
                          className="h-10 w-full appearance-none rounded-lg border border-border bg-background px-3 pr-9 text-xs font-semibold text-foreground outline-none focus:border-primary"
                        >
                          {assistedSortOptions.map(option => (
                            <option key={option.value} value={option.value}>{option[lang]}</option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      </div>
                    </div>
                    <div>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {tr("Sort Order", "ക്രമം")}
                      </p>
                      <div className="flex rounded-lg border border-border bg-slate-50 p-1 dark:bg-slate-800/70">
                        {[
                          {
                            id: "asc" as const,
                            label:
                              draftSort.key === "date" || draftSort.key === "updated"
                                ? tr("Oldest first", "പഴയവ ആദ്യം")
                                : draftSort.key === "ward"
                                  ? tr("Low to High", "കുറഞ്ഞതിൽ നിന്ന് കൂടിയത്")
                                  : draftSort.key === "status"
                                    ? tr("Workflow Order", "വർക്ക്ഫ്ലോ ക്രമം")
                                    : "A–Z",
                          },
                          {
                            id: "desc" as const,
                            label:
                              draftSort.key === "date" || draftSort.key === "updated"
                                ? tr("Newest first", "പുതിയവ ആദ്യം")
                                : draftSort.key === "ward"
                                  ? tr("High to Low", "കൂടുതലിൽ നിന്ന് കുറവ്")
                                  : draftSort.key === "status"
                                    ? tr("Reverse Workflow Order", "വിപരീത വർക്ക്ഫ്ലോ ക്രമം")
                                    : "Z–A",
                          },
                        ].map(option => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setDraftSort(current => ({ ...current, order: option.id }))}
                            className={cn(
                              "flex-1 rounded-md px-2 py-2 text-xs font-bold transition-colors",
                              draftSort.order === option.id
                                ? "bg-white text-primary shadow-sm dark:bg-slate-700"
                                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border bg-card p-4">
              <Button
                variant="outline"
                className="h-10 min-w-[120px] rounded-lg px-5 text-sm font-bold"
                onClick={() => {
                  setDraftStage([]);
                  setDraftFilters({
                    date: "all",
                    department: [],
                    mandalam: [],
                    scheme: [],
                    category: [],
                    district: [],
                    localBody: [],
                    ward: [],
                    area: [],
                    creator: [],
                  });
                  setDraftSort({ key: "date", order: "desc" });
                }}
              >
                {tr("Reset All", "എല്ലാം പുനഃസജ്ജമാക്കുക")}
              </Button>
              <Button
                className="h-10 min-w-[120px] rounded-lg px-6 text-sm font-bold"
                onClick={() => {
                  setStage(draftStage);
                  setFilters(draftFilters);
                  setSort(draftSort);
                  setPage(1);
                  setCombinedFilterOpen(false);
                }}
              >
                {tr("Apply", "പ്രയോഗിക്കുക")}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
        <Sheet open={assignmentOpen} onOpenChange={setAssignmentOpen}><SheetContent side="right" className="flex flex-col bg-card"><SheetHeader><SheetTitle>{tr("Assign To User", "ഉപയോക്താവിന് നൽകുക")}</SheetTitle></SheetHeader><div className="flex-1 p-4"><p className="mb-3 text-xs text-muted-foreground">{tr("This changes the mock assignment in this profile view.", "ഈ പ്രൊഫൈലിലെ മോക്ക് നിയമനം മാറ്റുന്നു.")}</p><select aria-label={tr("Select user", "ഉപയോക്താവിനെ തിരഞ്ഞെടുക്കുക")} value={assignmentUser} onChange={event => setAssignmentUser(event.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-xs"><option value="">{tr("Select user", "ഉപയോക്താവിനെ തിരഞ്ഞെടുക്കുക")}</option>{loadManagedDesktopUsers().map(user => <option key={user.id} value={user.id}>{lang === "ml" ? user.nameMl || user.name : user.name}</option>)}</select></div><div className="border-t border-border p-4"><Button disabled={!assignmentUser} onClick={() => { setAssignmentOverrides(previous => ({ ...previous, ...Object.fromEntries(assignmentIds.map(id => [id, assignmentUser])) })); setSelected(new Set()); setPage(1); setAssignmentOpen(false); }}>{tr("Assign", "നൽകുക")}</Button></div></SheetContent></Sheet>
        <Sheet open={filterOpen} onOpenChange={setFilterOpen}><SheetContent side="right" className="flex w-full flex-col bg-card p-0 sm:max-w-md"><SheetHeader className="border-b border-border p-5 text-left"><SheetTitle className="flex items-center gap-2 text-base"><Filter className="h-5 w-5 text-primary" />{tr("Filter Applications", "അപേക്ഷകൾ ഫിൽട്ടർ ചെയ്യുക")}</SheetTitle><p className="text-xs text-muted-foreground">{tr("Refine application records by category, status, district, local body, ward, and dates.", "വിഭാഗം, സ്ഥിതി, ജില്ല, തദ്ദേശ സ്ഥാപനം, വാർഡ്, തീയതി എന്നിവ പ്രകാരം ഫിൽട്ടർ ചെയ്യുക.")}</p></SheetHeader><div className="flex-1 space-y-4 overflow-y-auto p-4"><label className="block text-xs font-semibold">{tr("Date Range", "തീയതി പരിധി")}<select value={draftFilters.date} onChange={event => setDraftFilters({ ...draftFilters, date: event.target.value })} className="mt-2 h-9 w-full rounded-lg border border-border bg-background px-3 text-xs font-semibold"><option value="all">{tr("All Time", "എല്ലാ സമയവും")}</option><option value="today">{tr("Today", "ഇന്ന്")}</option><option value="7">{tr("Last Week", "കഴിഞ്ഞ ആഴ്ച")}</option><option value="30">{tr("Last 30 Days", "കഴിഞ്ഞ 30 ദിവസം")}</option><option value="180">{tr("Last 6 Months", "കഴിഞ്ഞ 6 മാസം")}</option><option value="365">{tr("Last Year", "കഴിഞ്ഞ വർഷം")}</option></select></label><AssistedFilterPicker label={tr("Status", "സ്ഥിതി")} placeholder={tr("Select Status", "സ്ഥിതി തിരഞ്ഞെടുക്കുക")} options={statuses.map(value => ({ value, label: value }))} selected={draftStage} onChange={setDraftStage} lang={lang} />{([['scheme', tr('Scheme', 'പദ്ധതി'), tr('Select Scheme', 'പദ്ധതി തിരഞ്ഞെടുക്കുക')], ['category', tr('Scheme Category', 'പദ്ധതി വിഭാഗം'), tr('Select Category', 'വിഭാഗം തിരഞ്ഞെടുക്കുക')], ['district', tr('Org District', 'സംഘടനാ ജില്ല'), tr('Select District', 'ജില്ല തിരഞ്ഞെടുക്കുക')], ['localBody', tr('Local Body', 'തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം'), tr('Select Local Body', 'തദ്ദേശ സ്ഥാപനം തിരഞ്ഞെടുക്കുക')], ['ward', tr('Ward', 'വാർഡ്'), tr('Select Ward', 'വാർഡ് തിരഞ്ഞെടുക്കുക')], ['area', tr('Area', 'ഏരിയ'), tr('Select Area', 'ഏരിയ തിരഞ്ഞെടുക്കുക')], ['creator', tr('Created By', 'സൃഷ്ടിച്ചത്'), tr('Select Officer', 'ഉദ്യോഗസ്ഥനെ തിരഞ്ഞെടുക്കുക')]] as const).map(([key, label, placeholder]) => { const values = Array.from(new Set(allRows.map(row => key === 'scheme' ? row.application.schemeId : key === 'category' ? row.scheme?.category || '' : key === 'district' ? row.application.districtId : key === 'localBody' ? row.localBodyDisplay[lang] : key === 'ward' ? row.wardDisplay[lang] : key === 'creator' ? row.application.reviewer : row.area).filter(val => val && val !== '—'))); const options = values.map(value => ({ value, label: key === 'scheme' ? schemes.find(item => item.id === value)?.[lang] || value : key === 'district' ? getDistrictName(value, lang) : value })).sort((a, b) => a.label.localeCompare(b.label, lang)); return <AssistedFilterPicker key={key} label={label} placeholder={placeholder} options={options} selected={draftFilters[key]} onChange={values => setDraftFilters({ ...draftFilters, [key]: values })} lang={lang} />; })}</div><div className="flex justify-between border-t border-border p-4"><Button variant="outline" size="sm" onClick={() => { setStage([]); setFilters({ date: "all", scheme: [], category: [], district: [], localBody: [], ward: [], area: [], creator: [] }); setQuery(""); setPage(1); setFilterOpen(false); }}>{tr("Reset", "റീസെറ്റ്")}</Button><Button size="sm" onClick={() => { setStage(draftStage); setFilters(draftFilters); setPage(1); setFilterOpen(false); }}>{tr("Apply Filters", "ഫിൽട്ടറുകൾ പ്രയോഗിക്കുക")}</Button></div></SheetContent></Sheet>
    </div>
    {shown.length ? <div className="overflow-x-auto rounded-none">
      <table className="w-full min-w-max text-left text-xs border-0 rounded-none">
        <thead className="bg-[#fefce8]/60 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 rounded-none">
          <tr>
            <th className="p-3 w-10 text-center">
              <CircularCheckbox
                checked={shown.length > 0 && shown.every(row => selected.has(row.application.id))}
                onChange={(checked) => {
                  setSelected(previous => {
                    const next = new Set(previous);
                    shown.forEach(row => checked ? next.add(row.application.id) : next.delete(row.application.id));
                    return next;
                  });
                }}
                ariaLabel={tr("Select visible applications", "ദൃശ്യമായ അപേക്ഷകൾ തിരഞ്ഞെടുക്കുക")}
              />
            </th>
            {orderedColumns.filter(column => visible.has(column.id)).map(column => (
              <th key={column.id} className={cn("p-3 text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap", column.id === "actions" ? "text-right pr-5" : "")}>
                <div className={cn("flex items-center gap-1.5 cursor-pointer hover:text-amber-600 transition-colors", column.id === "actions" ? "justify-end" : "")} onClick={() => {
                  if (["date", "applicant", "scheme", "localBodyWard", "status"].includes(column.id)) {
                    const keyMap: Record<string, AssistedSortKey> = { date: "date", applicant: "name", scheme: "scheme", localBodyWard: "localBody", status: "status" };
                    const targetKey = keyMap[column.id];
                    setSort(prev => ({ key: targetKey, order: prev.key === targetKey && prev.order === "asc" ? "desc" : "asc" }));
                  }
                }}>
                  <span>{column[lang]}</span>
                  {column.id === "date" ? (
                    <span className="text-amber-600 font-bold text-xs">↓</span>
                  ) : ["applicant", "scheme", "localBodyWard", "status"].includes(column.id) ? (
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  ) : null}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 rounded-none">
          {shown.map(({ application, scheme, status, body, ward, mandalam, localBodyDisplay, wardDisplay }) => (
            <tr key={application.id} className="hover:bg-amber-50/40 dark:hover:bg-slate-800/40 transition-colors">
              <td className="p-3 text-center">
                <CircularCheckbox
                  checked={selected.has(application.id)}
                  onChange={(checked) => {
                    setSelected(previous => {
                      const next = new Set(previous);
                      checked ? next.add(application.id) : next.delete(application.id);
                      return next;
                    });
                  }}
                  ariaLabel={`${tr("Select", "തിരഞ്ഞെടുക്കുക")} ${getApplicantName(application.applicant, lang)}`}
                />
              </td>
              {orderedColumns.filter(column => visible.has(column.id)).map(column => (
                <td key={column.id} className={cn("p-3 whitespace-nowrap text-xs", column.id === "actions" ? "text-right pr-5" : "")}>
                  {column.id === "date" ? (
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {new Date(application.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                  ) : column.id === "applicant" ? (
                    <div className="flex items-center gap-2.5">
                      <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold shadow-2xs", getApplicantAvatarStyle(application.applicant))}>
                        {getApplicantInitials(application.applicant)}
                      </div>
                      <div>
                        <Link className="block font-bold text-slate-900 hover:text-amber-600 hover:underline dark:text-slate-100" to="/admin/applications/$applicationId" params={{ applicationId: application.id }}>
                          {getApplicantName(application.applicant, lang)}
                        </Link>
                        <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">{application.mobile}</span>
                      </div>
                    </div>
                  ) : column.id === "trackingId" ? (
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{application.reference}</span>
                  ) : column.id === "scheme" ? (
                    <div>
                      <span className="block font-bold text-amber-600 hover:underline dark:text-amber-500">{scheme?.[lang] || application.schemeId}</span>
                      <span className="block text-[10px] font-semibold capitalize text-slate-500 dark:text-slate-400">{scheme?.category}</span>
                    </div>
                  ) : column.id === "localBodyWard" ? (
                    <div>
                      <span className="block font-bold text-slate-900 dark:text-slate-100">{localBodyDisplay[lang]}</span>
                      <span className="block text-[10.5px] font-medium text-slate-500 dark:text-slate-400">{wardDisplay[lang]}</span>
                    </div>
                  ) : column.id === "district" ? (
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{getDistrictName(application.districtId, lang)}</span>
                  ) : column.id === "mandalam" ? (
                    mandalam?.[lang] || "—"
                  ) : column.id === "localBody" ? (
                    localBodyDisplay[lang]
                  ) : column.id === "ward" ? (
                    wardDisplay[lang]
                  ) : column.id === "creator" ? (
                    <span className="font-medium text-slate-800 dark:text-slate-200">{application.reviewer}</span>
                  ) : column.id === "status" ? (
                    <AssistedStagePill stage={status} />
                  ) : column.id === "apply" ? (
                    <a
                      href={`https://services.kerala.gov.in/scheme/${application.schemeId}/apply`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-orange-50/90 px-3 py-1 text-[11px] font-bold text-orange-600 hover:bg-orange-100 border border-orange-200/80 transition-colors shadow-2xs dark:bg-orange-950/40 dark:border-orange-800/60 dark:text-orange-400"
                    >
                      <ExternalLink className="h-3 w-3 text-orange-500 dark:text-orange-400" />
                      {tr("Apply", "അപേക്ഷിക്കുക")}
                    </a>
                  ) : column.id === "actions" ? (
                    <div className="flex items-center justify-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={tr("Application actions", "അപേക്ഷാ നടപടികൾ")}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-600 shadow-2xs hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52 rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                        <DropdownMenuItem asChild className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                          <Link to="/admin/applications/$applicationId" params={{ applicationId: application.id }}>
                            <Eye className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            {tr("View Details", "വിശദാംശങ്ങൾ കാണുക")}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                          <Link to="/admin/applications/$applicationId/verify" params={{ applicationId: application.id }}>
                            <Pencil className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            {tr("Edit", "തിരുത്തുക")}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                          <a href={`https://services.kerala.gov.in/scheme/${application.schemeId}/apply`} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            {tr("Official Website", "ഔദ്യോഗിക വെബ്സൈറ്റ്")}
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            void navigator.clipboard.writeText(`https://vikasita.kerala.gov.in/track/${application.reference}`);
                            toast.success(tr("Tracking link copied", "ട്രാക്കിംഗ് ലിങ്ക് കോപ്പി ചെയ്തു"));
                          }}
                          className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Link2 className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                          {tr("Tracking Link", "ട്രാക്കിംഗ് ലിങ്ക്")}
                        </DropdownMenuItem>
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                            <RefreshCw className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            <span>{tr("Change Status", "സ്ഥിതി മാറ്റുക")}</span>
                          </DropdownMenuSubTrigger>
                          <DropdownMenuSubContent className="w-48 rounded-xl border border-slate-200/80 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                            {applicationStatuses.map((value) => (
                              <DropdownMenuItem
                                key={value}
                                onClick={() => setStatusOverrides((previous) => ({ ...previous, [application.id]: value }))}
                                className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                {value}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                        <DropdownMenuItem
                          onClick={() => {
                            setAssignmentIds([application.id]);
                            setAssignmentUser("");
                            setAssignmentOpen(true);
                          }}
                          className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <UserCheck className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                          {tr("Assign to User", "ഉപയോക്താവിന് നൽകുക")}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1 bg-slate-100 dark:bg-slate-800" />
                        <DropdownMenuItem
                          onClick={() => deleteMock([application.id])}
                          className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 focus:bg-red-50 focus:text-red-600 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                          {tr("Delete", "നീക്കം ചെയ്യുക")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  ) : (
                    "—"
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div> : <p className="p-5 text-xs text-muted-foreground">{allRows.length ? tr("No applications match the current search or filter.", "നിലവിലെ ഫിൽട്ടറുമായി പൊരുത്തപ്പെടുന്ന അപേക്ഷകളില്ല.") : tr("No assisted applications found.", "സഹായിച്ച അപേക്ഷകളില്ല.")}</p>}
    {filtered.length > 0 && (
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs bg-card border-t border-border/60">
        <span className="font-semibold text-slate-500 dark:text-slate-400">
          {lang === "ml"
            ? `${filtered.length} അപേക്ഷകളിൽ ${(page - 1) * 10 + 1} മുതൽ ${Math.min(page * 10, filtered.length)} വരെ കാണിക്കുന്നു`
            : `Showing ${(page - 1) * 10 + 1} to ${Math.min(page * 10, filtered.length)} of ${filtered.length} applications`}
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="rounded-full border border-slate-200/90 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            {tr("Previous", "മുമ്പത്തെ")}
          </button>

          {getPageNumbers().map((p) => {
            const isActive = p === page;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all cursor-pointer",
                  isActive
                    ? "bg-orange-600 text-white shadow-xs dark:bg-orange-500"
                    : "text-slate-700 hover:text-orange-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                {p}
              </button>
            );
          })}

          <button
            type="button"
            disabled={page === pages}
            onClick={() => setPage(page + 1)}
            className="rounded-full border border-slate-200/90 bg-white px-4 py-1.5 text-xs font-bold text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {tr("Next", "അടുത്തത്")}
          </button>
        </div>
      </div>
    )}

    {/* Import Applications Popup */}
    <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
      <DialogContent className="sm:max-w-md font-sans bg-white dark:bg-slate-900">
        <DialogHeader>
          <DialogTitle className="text-base font-bold flex items-center gap-2">
            <Upload className="h-4 w-4 text-orange-500 shrink-0" />
            <span>{tr("Import Applications", "അപേക്ഷകൾ ഇംപോർട്ട് ചെയ്യുക")}</span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3.5 py-1 text-xs">
          <p className="text-muted-foreground">
            {tr(
              "Upload a CSV or Excel file containing applicant details, scheme names, and tracking IDs.",
              "അപേക്ഷകരുടെ വിവരങ്ങൾ, പദ്ധതിയുടെ പേര്, ട്രാക്കിംഗ് ഐഡി എന്നിവയടങ്ങിയ ഒരു CSV അല്ലെങ്കിൽ എക്സൽ ഫയൽ അപ്‌ലോഡ് ചെയ്യുക."
            )}
          </p>

          <div className="border-2 border-dashed border-border rounded-xl p-6 text-center bg-slate-50 dark:bg-slate-800/40">
            <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            {importFile ? (
              <div className="space-y-1">
                <p className="font-bold text-foreground text-xs">{importFile.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {(importFile.size / 1024).toFixed(1)} KB
                </p>
                <button
                  type="button"
                  onClick={() => setImportFile(null)}
                  className="text-xs text-rose-500 font-bold hover:underline cursor-pointer pt-1 block mx-auto"
                >
                  {tr("Remove file", "ഫയൽ നീക്കം ചെയ്യുക")}
                </button>
              </div>
            ) : (
              <div>
                <label className="cursor-pointer text-xs font-bold text-orange-600 hover:underline">
                  <span>{tr("Choose CSV or Excel file", "ഫയൽ തിരഞ്ഞെടുക്കുക")}</span>
                  <input
                    type="file"
                    accept=".csv, .xlsx, .xls"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setImportFile(e.target.files[0]);
                      }
                    }}
                  />
                </label>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {tr("Supports CSV, XLSX up to 10MB", "10MB വരെയുള്ള CSV, XLSX സപ്പോർട്ട് ചെയ്യുന്നു")}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="font-semibold block mb-1.5">
              {tr("Duplicate Handling", "ഡ്യൂപ്ലിക്കേറ്റ് ഡാറ്റ കൈകാര്യം ചെയ്യൽ")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setImportDuplicateMode("skip")}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left font-semibold transition-colors cursor-pointer",
                  importDuplicateMode === "skip"
                    ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-slate-800"
                    : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50"
                )}
              >
                {tr("Skip Duplicates", "ഡ്യൂപ്ലിക്കേറ്റുകൾ ഒഴിവാക്കുക")}
              </button>
              <button
                type="button"
                onClick={() => setImportDuplicateMode("update")}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left font-semibold transition-colors cursor-pointer",
                  importDuplicateMode === "update"
                    ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-slate-800"
                    : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50"
                )}
              >
                {tr("Update Existing", "നിലവിലുള്ളവ അപ്‌ഡേറ്റ് ചെയ്യുക")}
              </button>
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => setImportDialogOpen(false)}>
            {tr("Cancel", "റദ്ദാക്കുക")}
          </Button>
          <Button
            size="sm"
            disabled={!importFile}
            onClick={() => {
              const fileName = importFile?.name ?? "file";
              setImportDialogOpen(false);
              setImportFile(null);
              toast.success(
                tr(
                  `Imported "${fileName}" successfully into assisted applications`,
                  `"${fileName}" വിജയകരമായി സഹായ അപേക്ഷകളിലേക്ക് ഇംപോർട്ട് ചെയ്തു`
                )
              );
            }}
            className="bg-orange-500 text-white hover:bg-orange-600"
          >
            <Upload className="h-3.5 w-3.5 mr-1.5" />
            {tr("Import Applications", "ഇംപോർട്ട് ചെയ്യുക")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Export Applications Popup */}
    <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
      <DialogContent className="sm:max-w-lg font-sans bg-white dark:bg-slate-900">
        <DialogHeader>
          <DialogTitle className="text-base font-bold flex items-center gap-2">
            <Download className="h-4 w-4 text-orange-500 shrink-0" />
            <span>{tr("Export Applications", "അപേക്ഷകൾ എക്സ്പോർട്ട് ചെയ്യുക")}</span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3.5 py-1 text-xs">
          <div>
            <label className="font-semibold block mb-1.5">
              {tr("Export Scope", "എക്സ്പോർട്ട് പരിധി")}
            </label>
            <div className={cn("grid gap-2", selected.size > 0 ? "grid-cols-3" : "grid-cols-2")}>
              <button
                type="button"
                onClick={() => setExportScope("filtered")}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-semibold transition-colors cursor-pointer",
                  exportScope === "filtered"
                    ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-slate-800"
                    : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50"
                )}
              >
                <span className="truncate">{tr("Current Filtered", "ഫിൽട്ടർ ചെയ്തവ")}</span>
                <span className="tabular-nums font-bold shrink-0">{filtered.length}</span>
              </button>
              <button
                type="button"
                onClick={() => setExportScope("all")}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-semibold transition-colors cursor-pointer",
                  exportScope === "all"
                    ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-slate-800"
                    : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50"
                )}
              >
                <span className="truncate">{tr("All Applications", "എല്ലാ അപേക്ഷകളും")}</span>
                <span className="tabular-nums font-bold shrink-0">{allRows.length}</span>
              </button>
              {selected.size > 0 && (
                <button
                  type="button"
                  onClick={() => setExportScope("selected")}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-semibold transition-colors cursor-pointer",
                    exportScope === "selected"
                      ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-slate-800"
                      : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50"
                  )}
                >
                  <span className="truncate">{tr("Selected", "തിരഞ്ഞെടുത്തവ")}</span>
                  <span className="tabular-nums font-bold shrink-0">{selected.size}</span>
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1.5">
              {tr("File Format", "ഫയൽ ഫോർമാറ്റ്")}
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
                      ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-slate-800"
                      : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50"
                  )}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1.5">
              {tr("Columns", "കോളങ്ങൾ")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setExportColumnsMode("visible")}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left font-semibold transition-colors cursor-pointer",
                  exportColumnsMode === "visible"
                    ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-slate-800"
                    : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50"
                )}
              >
                {tr("Visible Columns Only", "ദൃശ്യമായ കോളങ്ങൾ മാത്രം")}
              </button>
              <button
                type="button"
                onClick={() => setExportColumnsMode("all")}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left font-semibold transition-colors cursor-pointer",
                  exportColumnsMode === "all"
                    ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-slate-800"
                    : "border-border bg-white dark:bg-slate-900 text-foreground hover:bg-slate-50"
                )}
              >
                {tr("All Columns", "എല്ലാ കോളങ്ങളും")}
              </button>
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => setExportDialogOpen(false)}>
            {tr("Cancel", "റദ്ദാക്കുക")}
          </Button>
          <Button
            size="sm"
            className="bg-orange-500 text-white hover:bg-orange-600"
            onClick={() => {
              const exportRows =
                exportScope === "all"
                  ? allRows
                  : exportScope === "selected"
                    ? allRows.filter((r) => selected.has(r.application.id))
                    : filtered;
              
              const headers = [
                "Reference",
                "Date",
                "Applicant",
                "Scheme",
                "Local Body",
                "Ward",
                "Status",
              ];
              const lines = exportRows.map((row) => {
                const vals = [
                  row.application.reference,
                  row.application.createdAt.slice(0, 10),
                  getApplicantName(row.application.applicant, lang),
                  row.scheme?.[lang] || row.application.schemeId,
                  row.localBodyDisplay[lang],
                  row.wardDisplay[lang],
                  row.status,
                ];
                return vals.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
              });
              const csv = [headers.join(","), ...lines].join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `assisted_applications_export_${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
              URL.revokeObjectURL(url);

              setExportDialogOpen(false);
              toast.success(
                tr(
                  `Exported ${exportRows.length} application(s) (${exportFormat.toUpperCase()})`,
                  `${exportRows.length} അപേക്ഷകൾ (${exportFormat.toUpperCase()}) എക്സ്പോർട്ട് ചെയ്തു`
                )
              );
            }}
          >
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {tr("Export", "എക്സ്പോർട്ട്")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>;
}
