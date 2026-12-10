import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Clock3,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  FileEdit,
  FileSearch,
  FileSpreadsheet,
  FileText,
  FileX,
  Hash,
  Heart,
  Home,
  IndianRupee,
  Landmark,
  Layers,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  MoreVertical,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sprout,
  Tag,
  Trash2,
  Upload,
  User,
  UserPlus,
  UserRoundCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  adminApplications,
  formatWaitingTime,
  maskEmail,
  maskPhone,
} from "@/data/admin-applications";
import { schemes } from "@/data/schemes";
import { getDesktopCreatorUserId } from "@/data/desktop-applicant-creators";
import { getDistrictName } from "@/data/geo";
import { loadHelpdeskRequests, type HelpdeskRequest } from "@/lib/helpdesk-requests";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { applicationStatuses, getHelpRequestNote, StagePill } from "./admin.applications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { loadManagedDesktopUsers } from "@/components/admin/RoleAccessSettings";
import { mockUsers } from "@/data/users";

const mlToEnNames: Record<string, string> = {
  രമേശ്: "Ramesh",
  സന്ധ്യ: "Sandhya",
  അനിൽ: "Anil",
  ലത: "Latha",
  സുരേഷ്: "Suresh",
  ദീപ: "Deepa",
  ബിജു: "Biju",
  ശ്രീലത: "Sreelatha",
  ജയൻ: "Jayan",
  നിത്യ: "Nithya",
  വിനോദ്: "Vinod",
  കുമാർ: "Kumar",
  നായർ: "Nair",
  മേനോൻ: "Menon",
  ജോസഫ്: "Joseph",
};

const schemeLogoFallback =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23ea580c'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l5 5v11a2 2 0 01-2 2z'/%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M14 2v4a2 2 0 002 2h4'/%3E%3C/svg%3E";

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
  pm_kisan: "/images/popular-schemes/pm_kisan.png",
  pm_jay: "/images/popular-schemes/pm_jay.png",
  pm_ujjwala: "/images/popular-schemes/pm_ujjwala.png",
  pm_awas: "/images/popular-schemes/pm_awas.png",
  pm_surya_ghar: "/images/popular-schemes/pm_surya_ghar.png",
  pm_jan_dhan: "/images/popular-schemes/pm_jan_dhan.png",
  pm_vishwakarma: "/images/popular-schemes/pm_vishwakarma.png",
  digital_india: "/images/popular-schemes/digital_india.png",
  khelo_india: "/images/popular-schemes/khelo_india.png",
  smart_city: "/images/popular-schemes/smart_city.png",
  sukanya: "/images/popular-schemes/pm_matru_vandana.png",
  swachh: "/images/popular-schemes/pm_ujjwala.png",
  vidyalakshmi: "/images/popular-schemes/digital_india.png",
  pmsym: "/images/popular-schemes/atal_pension.png",
  pmfby: "/images/popular-schemes/pm_kisan.png",
  skillindia: "/images/popular-schemes/pmkvy.png",
};

export function getApplicantDisplayName(nameStr: string, lang: "ml" | "en") {
  if (!nameStr) return "";
  if (lang === "ml") return nameStr;
  let result = nameStr;
  for (const [ml, en] of Object.entries(mlToEnNames)) {
    result = result.replaceAll(ml, en);
  }
  return result;
}

function DesktopStatusBadge({
  status,
  onStatusChange,
}: {
  status: string;
  onStatusChange: (newStatus: string) => void;
}) {
  const statusConfig: Record<string, { bg: string; icon: any }> = {
    Received: { bg: "bg-sky-500/10 text-sky-600 border-sky-500/20 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-500/40", icon: Clock },
    "Document Verified": { bg: "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500/40", icon: FileCheck2 },
    Applied: { bg: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-500/40", icon: Send },
    Submitted: { bg: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-500/40", icon: Send },
    "In Review": { bg: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500/40", icon: Clock3 },
    Approved: { bg: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/40", icon: CheckCircle2 },
    Rejected: { bg: "bg-red-500/10 text-red-600 border-red-500/20 dark:bg-red-950/60 dark:text-red-300 dark:border-red-500/40", icon: XCircle },
    Pending: { bg: "bg-orange-500/10 text-orange-600 border-orange-500/20 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-500/40", icon: Clock },
  };

  const config = statusConfig[status] || statusConfig["Received"];
  const Icon = config.icon;

  const statuses = [
    "Received",
    "Document Verified",
    "Applied",
    "In Review",
    "Rejected",
    "Approved",
  ];

  const formatStatusLabel = (st: string) =>
    st === "Document Verified"
      ? "Documents Verified"
      : st === "Approved"
        ? "Beneficiaries"
        : st === "Applied"
          ? "Submitted"
        : st;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold border cursor-pointer hover:opacity-85 transition-opacity shadow-2xs",
            config.bg
          )}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" />
          <span>{formatStatusLabel(status)}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 z-50 dark:bg-slate-900 dark:border-slate-800">
        {statuses.map((st) => {
          const itemConfig = statusConfig[st];
          const ItemIcon = itemConfig.icon;
          return (
            <DropdownMenuItem
              key={st}
              onClick={() => onStatusChange(st)}
              className={cn(
                "cursor-pointer gap-2 py-2 font-semibold text-xs",
                status === st && "bg-muted dark:bg-slate-800 font-bold"
              )}
            >
              <ItemIcon className="h-3.5 w-3.5" />
              <span>{formatStatusLabel(st)}</span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const Route = createFileRoute("/admin/applications_/$applicationId")({
  head: () => ({ meta: [{ title: "Application details \u00b7 Admin" }] }),
  component: ApplicationDetailsPage,
});

type DesktopMockProgress = {
  status: string;
  assistingId?: string;
  events: { stage: number; userId?: string; at: string; status?: string }[];
  followUp?: { userId?: string; at: string };
  statusChanges: { status: string; at: string }[];
};

export function ApplicationDetailsPage({
  applicationId: applicationIdProp,
  helpRequestMode = false,
}: {
  applicationId?: string;
  helpRequestMode?: boolean;
} = {}) {
  const params = useParams({ strict: false }) as { applicationId?: string; requestId?: string };
  const applicationId = applicationIdProp ?? params.applicationId ?? params.requestId ?? "";
  const { lang } = useLang();
  const application =
    adminApplications.find((item) => item.id === applicationId) ||
    adminApplications.find((item) => item.reference === applicationId) ||
    adminApplications.find((item) => item.id.toLowerCase() === applicationId?.toLowerCase()) ||
    adminApplications[0];
  const [helpdeskRequest, setHelpdeskRequest] = useState<HelpdeskRequest | undefined>();
  const mapInitialStatus = (stage: string) => {
    switch (stage) {
      case "New":
        return "Received";
      case "Checking documents":
        return "Document Verified";
      case "Ready to submit":
        return "Applied";
      case "Completed":
        return "Approved";
      case "Follow-up needed":
        return "Received";
      default:
        return "Received";
    }
  };

  const matchedIndex = adminApplications.findIndex((item) => item.id === application?.id);
  const listDefaultStatus =
    matchedIndex >= 0
      ? applicationStatuses[matchedIndex % applicationStatuses.length]
      : application
        ? mapInitialStatus(application.queueStage)
        : "Received";

  const [activeTab, setActiveTab] = useState<"details" | "files" | "applicant">(
    helpRequestMode ? "applicant" : "details"
  );
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [appStatus, setAppStatus] = useState<string>(listDefaultStatus);
  const [mockProgress, setMockProgress] = useState<DesktopMockProgress | null>(null);

  useEffect(() => {
    if (!application) return;
    const key = `vikasita_desktop_mock_progress_v1:${application.id}`;
    try {
      const existing = window.localStorage.getItem(key);
      if (existing) {
        const parsed = JSON.parse(existing) as DesktopMockProgress;
        if (Array.isArray(parsed.events) && Array.isArray(parsed.statusChanges) && typeof parsed.status === "string") {
          setMockProgress(parsed);
          setAppStatus(parsed.status);
          return;
        }
      }
      const ids = mockUsers.filter(user => !["USR-BJP-007", "USR-POL-002", "USR-BJP-008"].includes(user.id)).map(user => user.id);
      const index = adminApplications.findIndex(item => item.id === application.id);
      const creator = (application as typeof application & { createdByUserId?: string }).createdByUserId || ids[index % ids.length];
      const assistingId = ids[(index + 1) % ids.length];
      const count = application.queueStage === "Completed" ? 6 : application.queueStage === "Follow-up needed" ? 4 : application.queueStage === "Ready to submit" ? 3 : 1;
      const base = Date.parse(application.createdAt);
      const events = Number.isFinite(base) ? Array.from({ length: count }, (_, stage) => ({ stage, userId: stage === 0 ? creator : assistingId, at: new Date(base + stage * 3600000).toISOString(), ...(stage === 5 ? { status: "Approved" } : {}) })) : [];
      const initial: DesktopMockProgress = { status: listDefaultStatus, assistingId, events, statusChanges: [], ...(application.queueStage === "Follow-up needed" && Number.isFinite(base) ? { followUp: { userId: assistingId, at: new Date(base + 4 * 3600000).toISOString() } } : {}) };
      window.localStorage.setItem(key, JSON.stringify(initial));
      setMockProgress(initial);
      setAppStatus(initial.status);
    } catch {
      setMockProgress(null);
    }
  }, [application.id]);

  const changeDesktopStatus = (status: string) => {
    setAppStatus(status);
    setMockProgress(previous => {
      if (!previous || previous.status === status) return previous;
      const at = new Date().toISOString();
      const stage = status === "Document Verified" ? 1 : status === "Submitted" || status === "Applied" ? 2 : status === "In Review" ? 4 : status === "Approved" || status === "Rejected" ? 5 : -1;
      const next = { ...previous, status, statusChanges: [...previous.statusChanges, { status, at }], events: stage >= 0 ? [...previous.events, { stage, at, status }] : previous.events };
      try { window.localStorage.setItem(`vikasita_desktop_mock_progress_v1:${application.id}`, JSON.stringify(next)); } catch { /* Keep the current session usable. */ }
      return next;
    });
  };

  useEffect(() => {
    setHelpdeskRequest(loadHelpdeskRequests().find((item) => item.reference === applicationId));
  }, [applicationId]);
  const scheme = schemes.find((item) => item.id === application?.schemeId);

  if (helpdeskRequest) return <HelpdeskRequestDetails request={helpdeskRequest} lang={lang} />;

  if (!application)
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-xl font-bold">{helpRequestMode ? "Help request not found" : "Application not found"}</h1>
        <Button asChild variant="outline" className="mt-5">
          <Link
            to={helpRequestMode ? "/admin/help-requests" : "/admin/applications"}
            search={helpRequestMode ? undefined : { stage: undefined, filter: undefined }}
          >
            {helpRequestMode ? "Back to Help Requests" : "Back to Applications"}
          </Link>
        </Button>
      </div>
    );

  const completedProgressByStage = {
    New: 1,
    "Checking documents": 2,
    "Ready to submit": 4,
    "Follow-up needed": 5,
    Completed: 6,
  } as const;
  const completedProgress = completedProgressByStage[application.queueStage];
  const applicantDisplayName = getApplicantDisplayName(application.applicant, lang);
  // Desktop preview associations only; keep creator IDs stable across sessions.
  const previewCreatorIds = mockUsers.filter(user => !["USR-BJP-007", "USR-POL-002", "USR-BJP-008"].includes(user.id)).map(user => user.id);
  const applicationIndex = adminApplications.findIndex(item => item.id === application.id);
  const creatorId = (application as typeof application & { createdByUserId?: string }).createdByUserId
    || (applicationIndex >= 0 ? previewCreatorIds[applicationIndex % previewCreatorIds.length] : undefined);
  const creator = creatorId ? loadManagedDesktopUsers().find(user => user.id === creatorId) : undefined;
  const creatorName = creator ? (lang === "ml" ? creator.nameMl || creator.name : creator.name) : "";
  const creatorDesignation = creator ? (lang === "ml" ? creator.designationMl || creator.designationEn : creator.designationEn) : "";
  const creatorDetails = creator ? <><Link to="/admin/settings/user-details" search={{ userId: creator.id }} className="text-foreground hover:text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{creatorName}</Link>{creatorDesignation ? ` (${creatorDesignation})` : ""}</> : null;
  const avatarInitials = applicantDisplayName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleCopy = (text: string, fieldKey: string) => {
    try {
      navigator.clipboard.writeText(text);
    } catch {
      // fallback
    }
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const defaultTrackingId = `TRK-${String(880000 + Math.max(0, applicationIndex) * 137).slice(0, 6)}`;
  const defaultTrackingUrl = `https://vikasita.kerala.gov.in/track/${defaultTrackingId}`;
  const defaultOfficialWebsite = application.schemeId
    ? `https://services.kerala.gov.in/scheme/${application.schemeId}`
    : "https://kerala.gov.in";

  const [savedTracking, setSavedTracking] = useState<{
    trackingId: string;
    trackingUrl: string;
    officialWebsite: string;
  } | null>(() => {
    try {
      const raw = window.localStorage.getItem(`vikasita_desktop_tracking_v1:${application.id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          trackingId?: string;
          trackingUrl?: string;
          officialWebsite?: string;
        };
        if (parsed.trackingId) {
          return {
            trackingId: parsed.trackingId,
            trackingUrl: parsed.trackingUrl || `https://vikasita.kerala.gov.in/track/${parsed.trackingId}`,
            officialWebsite: parsed.officialWebsite || defaultOfficialWebsite,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const trackingId = savedTracking?.trackingId || defaultTrackingId;
  const trackingUrl = savedTracking?.trackingUrl || defaultTrackingUrl;
  const officialWebsiteUrl = savedTracking?.officialWebsite || defaultOfficialWebsite;
  const isReviewApprovedRejected = ["In Review", "Approved", "Rejected"].includes(appStatus);
  const isSubmittedOrApplied = ["Submitted", "Applied"].includes(appStatus);
  const isTrackingSectionVisible = !helpRequestMode && (isReviewApprovedRejected || isSubmittedOrApplied);

  const [isAddTrackingOpen, setIsAddTrackingOpen] = useState(false);
  const [draftTrackingId, setDraftTrackingId] = useState("");
  const [draftTrackingUrl, setDraftTrackingUrl] = useState(defaultTrackingUrl);
  const [draftOfficialWebsite, setDraftOfficialWebsite] = useState(defaultOfficialWebsite);

  const openAddTrackingDialog = () => {
    setDraftTrackingId(savedTracking?.trackingId || (isReviewApprovedRejected ? defaultTrackingId : ""));
    setDraftTrackingUrl(savedTracking?.trackingUrl || defaultTrackingUrl);
    setDraftOfficialWebsite(savedTracking?.officialWebsite || defaultOfficialWebsite);
    setIsAddTrackingOpen(true);
  };

  const [isFollowUpDialogOpen, setIsFollowUpDialogOpen] = useState(false);
  const [draftFollowUpDate, setDraftFollowUpDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().slice(0, 10);
  });

  const handleSaveFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftFollowUpDate) {
      toast.error(lang === "ml" ? "ദയവായി ഫോളോ അപ്പ് തീയതി തിരഞ്ഞെടുക്കുക" : "Please select a follow-up date");
      return;
    }
    const isoDate = new Date(`${draftFollowUpDate}T10:00:00`).toISOString();
    setMockProgress((previous) => {
      const base: DesktopMockProgress = previous || {
        status: appStatus,
        events: [],
        statusChanges: [],
      };
      const next: DesktopMockProgress = {
        ...base,
        followUp: { at: isoDate },
      };
      try {
        window.localStorage.setItem(
          `vikasita_desktop_mock_progress_v1:${application.id}`,
          JSON.stringify(next)
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
    setIsFollowUpDialogOpen(false);
    toast.success(lang === "ml" ? "ഫോളോ അപ്പ് തീയതി സേവ് ചെയ്തു!" : "Follow-up date saved!");
  };

  const handleSaveTracking = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedId = draftTrackingId.trim();
    if (!cleanedId) {
      toast.error(lang === "ml" ? "ദയവായി ട്രാക്കിംഗ് ഐഡി നൽകുക" : "Please enter a Tracking ID");
      return;
    }
    const nextTracking = {
      trackingId: cleanedId,
      trackingUrl: draftTrackingUrl.trim() || `https://vikasita.kerala.gov.in/track/${cleanedId}`,
      officialWebsite: draftOfficialWebsite.trim() || defaultOfficialWebsite,
    };
    setSavedTracking(nextTracking);
    try {
      window.localStorage.setItem(
        `vikasita_desktop_tracking_v1:${application.id}`,
        JSON.stringify(nextTracking)
      );
    } catch {
      // ignore storage errors
    }
    setMockProgress((previous) => {
      if (!previous) return previous;
      const alreadyHasStage3 = previous.events.some((ev) => ev.stage === 3);
      if (alreadyHasStage3) return previous;
      const next = {
        ...previous,
        events: [...previous.events, { stage: 3, at: new Date().toISOString() }],
      };
      try {
        window.localStorage.setItem(
          `vikasita_desktop_mock_progress_v1:${application.id}`,
          JSON.stringify(next)
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
    setIsAddTrackingOpen(false);
    toast.success(lang === "ml" ? "ട്രാക്കിംഗ് ഐഡി ചേർത്തു!" : "Tracking ID added!");
  };

  const [isAssignDrawerOpen, setIsAssignDrawerOpen] = useState(false);
  const [assignUserSearch, setAssignUserSearch] = useState("");
  const isUnassignedHelpRequest =
    helpRequestMode && applicationIndex >= 0 && applicationIndex % 3 === 0;
  const [assignedUserName, setAssignedUserName] = useState<string>(
    isUnassignedHelpRequest || !application.reviewer || application.reviewer === "Not assigned"
      ? ""
      : application.reviewer
  );
  const desktopUsers = loadManagedDesktopUsers();
  const assignedUserProfileId = assignedUserName
    ? desktopUsers.find((user) => user.name === assignedUserName)?.id ||
      getDesktopCreatorUserId(assignedUserName)
    : "";
  const filteredAssignUsers = desktopUsers.filter((user) => {
    const q = assignUserSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      user.name.toLowerCase().includes(q) ||
      (user.nameMl && user.nameMl.toLowerCase().includes(q)) ||
      user.designationEn.toLowerCase().includes(q) ||
      (user.designationMl && user.designationMl.toLowerCase().includes(q))
    );
  });

  const detailsRows = [
    { icon: Sprout, label: "Agricultural Land Ownership", value: "Single", key: "land_ownership" },
    { icon: User, label: "Landowner Name", value: applicantDisplayName || "Ravi Kumar", key: "owner_name" },
    { icon: MapPin, label: "Land District", value: "Ollur", key: "land_district" },
    { icon: Building2, label: "Taluk", value: "Thrissur", key: "taluk" },
    { icon: Home, label: "Revenue Village", value: "Nallepilly", key: "village" },
    { icon: FileText, label: "Survey / Re-survey Number", value: "218/14-B", key: "survey_no" },
    { icon: FileSpreadsheet, label: "Thandaper / Land Account Number", value: "TP-4521/2024", key: "thandaper" },
    { icon: Layers, label: "Total Agricultural Land Area", value: "1.25 Acres", key: "land_area" },
    { icon: Calendar, label: "Date of Land Acquisition", value: "14/05/2019", key: "acquisition_date" },
    { icon: Landmark, label: "Bank Name", value: "State Bank of India", key: "bank_name" },
    { icon: User, label: "Bank Account Holder Name", value: applicantDisplayName || "Ravi Kumar", key: "acc_holder" },
    { icon: CreditCard, label: "Bank Account Number", value: "•••• •••• 4829", key: "acc_number" },
    { icon: Hash, label: "IFSC Code", value: "SBIN0070142", key: "ifsc" },
    { icon: ShieldCheck, label: "Aadhaar Authentication Status", value: "Completed (UIDAI)", key: "aadhaar_auth" },
  ];

  const renderAttachedDocIcon = (fileName?: string | null) => {
    const lower = (fileName ?? "").toLowerCase();
    const isPng = lower.endsWith(".png");
    const isJpg = lower.endsWith(".jpg") || lower.endsWith(".jpeg");
    const isWord = lower.endsWith(".doc") || lower.endsWith(".docx");

    if (isPng || isJpg) {
      const badgeText = isPng ? "PNG" : "IMG";
      return (
        <div className="relative shrink-0 select-none" title={badgeText} aria-label={badgeText}>
          <svg
            width="26"
            height="32"
            viewBox="0 0 26 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0 drop-shadow-[0_1px_2px_rgba(255,105,0,0.22)]"
          >
            <rect x="0.5" y="2.5" width="21" height="27" rx="3.5" fill="#FF6900" />
            <path
              d="M3.5 2C3.5 1.17157 4.17157 0.5 5 0.5H18L24.5 7V28.5C24.5 29.3284 23.8284 30 23 30H5C4.17157 30 3.5 29.3284 3.5 28.5V2Z"
              fill="#FFFFFF"
              stroke="#FDBA74"
              strokeWidth="0.8"
            />
            <path
              d="M18 0.5V5.5C18 6.32843 18.6716 7 19.5 7H24.5"
              fill="#FFEDD5"
              stroke="#FDBA74"
              strokeWidth="0.8"
            />
            <rect
              x="6.5"
              y="6.8"
              width="14"
              height="11.5"
              rx="1.5"
              fill="#E0F2FE"
              stroke="#BAE6FD"
              strokeWidth="0.6"
            />
            <circle cx="16.5" cy="9.8" r="1.5" fill="#FBBF24" />
            <path d="M7 17.5L10.5 12.5L13.5 16L16.5 12L20 17.5H7Z" fill="#16A34A" />
            <rect x="3.5" y="20.5" width="20" height="8.5" rx="2.5" fill="#FF6900" />
            <text
              x="13.5"
              y="27"
              fill="#FFFFFF"
              fontSize="6.5"
              fontWeight="900"
              textAnchor="middle"
              letterSpacing="0.4"
              fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            >
              {badgeText}
            </text>
          </svg>
        </div>
      );
    }

    if (isWord) {
      return (
        <div className="relative shrink-0 select-none" title="DOC" aria-label="DOC">
          <svg
            width="26"
            height="32"
            viewBox="0 0 26 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0 drop-shadow-[0_1px_2px_rgba(37,99,235,0.22)]"
          >
            <rect x="0.5" y="2.5" width="21" height="27" rx="3.5" fill="#2563EB" />
            <path
              d="M3.5 2C3.5 1.17157 4.17157 0.5 5 0.5H18L24.5 7V28.5C24.5 29.3284 23.8284 30 23 30H5C4.17157 30 3.5 29.3284 3.5 28.5V2Z"
              fill="#FFFFFF"
              stroke="#93C5FD"
              strokeWidth="0.8"
            />
            <path
              d="M18 0.5V5.5C18 6.32843 18.6716 7 19.5 7H24.5"
              fill="#DBEAFE"
              stroke="#93C5FD"
              strokeWidth="0.8"
            />
            <rect x="6.5" y="6.5" width="4.5" height="4.5" rx="1" fill="#2563EB" />
            <rect x="12.5" y="7" width="8" height="1.6" rx="0.8" fill="#475569" />
            <rect x="12.5" y="9.5" width="6" height="1.6" rx="0.8" fill="#475569" />
            <rect x="6.5" y="13" width="14" height="1.6" rx="0.8" fill="#64748B" />
            <rect x="6.5" y="15.8" width="14" height="1.6" rx="0.8" fill="#64748B" />
            <rect x="6.5" y="18.6" width="9" height="1.6" rx="0.8" fill="#94A3B8" />
            <rect x="3.5" y="20.5" width="20" height="8.5" rx="2.5" fill="#2563EB" />
            <text
              x="13.5"
              y="27"
              fill="#FFFFFF"
              fontSize="6.5"
              fontWeight="900"
              textAnchor="middle"
              letterSpacing="0.4"
              fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            >
              DOC
            </text>
          </svg>
        </div>
      );
    }

    return (
      <div className="relative shrink-0 select-none" title="PDF" aria-label="PDF">
        <svg
          width="26"
          height="32"
          viewBox="0 0 26 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0 drop-shadow-[0_1px_2px_rgba(220,38,38,0.22)]"
        >
          <rect x="0.5" y="2.5" width="21" height="27" rx="3.5" fill="#EF4444" />
          <path
            d="M3.5 2C3.5 1.17157 4.17157 0.5 5 0.5H18L24.5 7V28.5C24.5 29.3284 23.8284 30 23 30H5C4.17157 30 3.5 29.3284 3.5 28.5V2Z"
            fill="#FFFFFF"
            stroke="#FCA5A5"
            strokeWidth="0.8"
          />
          <path
            d="M18 0.5V5.5C18 6.32843 18.6716 7 19.5 7H24.5"
            fill="#FEE2E2"
            stroke="#FCA5A5"
            strokeWidth="0.8"
          />
          <rect x="6.5" y="6.5" width="4.5" height="4.5" rx="1" fill="#EF4444" />
          <rect x="12.5" y="7" width="8" height="1.6" rx="0.8" fill="#475569" />
          <rect x="12.5" y="9.5" width="6" height="1.6" rx="0.8" fill="#475569" />
          <rect x="6.5" y="13" width="14" height="1.6" rx="0.8" fill="#64748B" />
          <rect x="6.5" y="15.8" width="14" height="1.6" rx="0.8" fill="#64748B" />
          <rect x="6.5" y="18.6" width="9" height="1.6" rx="0.8" fill="#94A3B8" />
          <rect x="3.5" y="20.5" width="20" height="8.5" rx="2.5" fill="#DC2626" />
          <text
            x="13.5"
            y="27"
            fill="#FFFFFF"
            fontSize="6.5"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="0.4"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          >
            PDF
          </text>
        </svg>
      </div>
    );
  };

  const filesData = [
    {
      title: "Ration Card / Family Proof",
      uploaded: false,
      fileName: null,
      size: null,
    },
    {
      title: "Agricultural Land Ownership Record",
      uploaded: true,
      fileName: "Agricultural_Land_Ownership_Record.pdf",
      size: "1.8 MB",
    },
    {
      title: "Latest Land Tax Receipt",
      uploaded: true,
      fileName: "Latest_Land_Tax_Receipt.pdf",
      size: "820 KB",
    },
    {
      title: "Thandaper / Revenue Record",
      uploaded: true,
      fileName: "Thandaper_Revenue_Record.pdf",
      size: "640 KB",
    },
    {
      title: "Bank Passbook — Relevant Details Page",
      uploaded: true,
      fileName: "Bank_Passbook_Page.png",
      size: "1.1 MB",
    },
    {
      title: "Aadhaar Card",
      uploaded: true,
      fileName: "Aadhaar_Card.pdf",
      size: "420 KB",
    },
    {
      title: "Farmer ID / Farmer Registry Proof",
      uploaded: true,
      fileName: "Farmer_ID_Registry_Proof.pdf",
      size: "780 KB",
    },
    {
      title: "Additional Land Verification Document",
      uploaded: true,
      fileName: "Land_Verification_Document.pdf",
      size: "1.4 MB",
    },
  ];

  const documents = [
    "Identity document",
    "Bank account proof",
    "Income / eligibility proof",
    "Scheme-specific declaration",
    "Applicant photograph",
  ];
  return (
    <div className="space-y-5">
      {/* Top Header Navigation (Desktop only) */}
      <section className="hidden sm:block sm:-mx-6 sm:-mt-6 sm:border-b sm:border-border/70 dark:sm:border-slate-800 sm:bg-card sm:px-6 sm:py-2.5 mb-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to={helpRequestMode ? "/admin/help-requests" : "/admin/applications"}
              search={helpRequestMode ? undefined : { stage: undefined, filter: undefined }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs transition-all hover:bg-muted hover:text-primary dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white"
              title={
                helpRequestMode
                  ? lang === "ml"
                    ? "സഹായ അഭ്യർത്ഥനകളുടെ പട്ടികയിലേക്ക് തിരികെ പോകുക"
                    : "Back to Help Requests"
                  : lang === "ml"
                    ? "അപേക്ഷകളുടെ പട്ടികയിലേക്ക് തിരികെ പോകുക"
                    : "Back to Applications"
              }
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-foreground dark:text-white">
                {helpRequestMode
                  ? lang === "ml"
                    ? "സഹായ അഭ്യർത്ഥന വിവരങ്ങൾ"
                    : "Help Request Details"
                  : lang === "ml"
                    ? "അപേക്ഷാ വിവരങ്ങൾ"
                    : "Application Details"}
              </h1>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile-only header layout */}
      <div className="flex flex-col gap-4 sm:hidden">
        <div>
          <Link
            to={helpRequestMode ? "/admin/help-requests" : "/admin/applications"}
            search={helpRequestMode ? undefined : { stage: undefined, filter: undefined }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> {helpRequestMode ? "Help Requests" : "Applications"}
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold">{application.applicant}</h1>
            <StagePill stage={application.queueStage} />
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {application.reference} {"\u00b7"} submitted{" "}
            {new Date(application.submittedAt).toLocaleDateString("en-IN")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline">
            <UserRoundCheck /> Assign
          </Button>
          <Button variant="outline">
            <MessageCircle /> WhatsApp
          </Button>
          <Button variant="outline">
            <Mail /> Email
          </Button>
        </div>
      </div>

      {/* Desktop-only Profile Banner Card matching Attachment 2 */}
      <div className="hidden sm:block rounded-xl border border-border dark:border-slate-800 bg-card p-3.5 sm:p-4 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 border border-orange-200/60 dark:bg-orange-950/60 dark:text-orange-400 dark:border-orange-800/60 font-display text-xl font-extrabold uppercase shadow-2xs">
              {avatarInitials}
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-xl font-extrabold text-foreground dark:text-white tracking-tight">
                  {applicantDisplayName}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground dark:text-slate-300 font-semibold">
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-primary" />
                  {application.mobile}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {getDistrictName(application.districtId, lang)}
                </span>
                {(assignedUserName || helpRequestMode) && (
                  <>
                    <span>•</span>
                    {assignedUserName ? (
                      <Link
                        to="/admin/settings/user-details"
                        search={{ userId: assignedUserProfileId }}
                        className="flex items-center gap-1 text-foreground hover:text-primary hover:underline"
                      >
                        <UserRoundCheck className="h-3.5 w-3.5 text-primary" />
                        <span>{assignedUserName}</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAssignUserSearch("");
                          setIsAssignDrawerOpen(true);
                        }}
                        className="flex items-center gap-1 font-bold text-primary hover:underline"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>{lang === "ml" ? "ഉപയോക്താവിനെ അസൈൻ ചെയ്യുക" : "Assign User"}</span>
                      </button>
                    )}
                  </>
                )}
                {creator && <><span>•</span>
                <span className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-primary" />
                  <span>{lang === "ml" ? "സൃഷ്ടിച്ചത്:" : "Created by:"} {creatorDetails}</span>
                </span></>}
              </div>
            </div>
          </div>

          {/* Right side: White Scheme Card with Status Badge & 3-Dot Action Menu */}
          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            {!helpRequestMode && (
            <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-border dark:border-slate-800 shadow-2xs">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50 dark:bg-slate-800 border border-border/80 dark:border-slate-700 p-1 font-bold shadow-2xs">
                <img
                  src={schemeLogoUrls[application.schemeId] ?? schemeLogoUrls[scheme?.id ?? ""] ?? schemeLogoFallback}
                  alt={scheme?.[lang] ?? application.schemeId}
                  className="h-full w-full object-contain"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = schemeLogoFallback;
                  }}
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-extrabold text-foreground dark:text-white leading-tight truncate max-w-[180px] sm:max-w-[220px]">
                  {scheme?.[lang] ?? application.schemeId}
                </p>
                <p className="text-[10px] font-semibold text-muted-foreground dark:text-slate-400 mt-0.5 truncate max-w-[180px] sm:max-w-[220px]">
                  {scheme?.ministry?.[lang] ?? scheme?.category}
                </p>
              </div>
              <div className="pl-2.5 border-l border-border/70 dark:border-slate-800 shrink-0 flex flex-col items-end gap-1">
                <DesktopStatusBadge status={appStatus} onStatusChange={changeDesktopStatus} />
                {appStatus === "Received" && (
                  <div className="flex items-center gap-1.5">
                    {mockProgress?.followUp?.at && (
                      <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                        {lang === "ml" ? "ഫോളോ അപ്പ്:" : "Follow up:"}{" "}
                        {new Date(mockProgress.followUp.at).toLocaleDateString(
                          lang === "ml" ? "ml-IN" : "en-IN",
                          { day: "2-digit", month: "short", year: "numeric" }
                        )}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (mockProgress?.followUp?.at) {
                          const existingDate = new Date(mockProgress.followUp.at);
                          if (!Number.isNaN(existingDate.getTime())) {
                            setDraftFollowUpDate(existingDate.toISOString().slice(0, 10));
                          }
                        }
                        setIsFollowUpDialogOpen(true);
                      }}
                      className="text-[10px] font-bold text-primary hover:underline cursor-pointer"
                    >
                      {mockProgress?.followUp?.at
                        ? lang === "ml" ? "മാറ്റുക" : "Edit"
                        : lang === "ml" ? "+ ഫോളോ അപ്പ്" : "+ Follow up"}
                    </button>
                  </div>
                )}
              </div>
            </div>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 rounded-full border border-border/80 dark:border-slate-700 bg-card text-foreground dark:text-slate-200 hover:bg-muted dark:hover:bg-slate-800 shadow-2xs cursor-pointer"
                  title={lang === "ml" ? "കൂടുതൽ ഓപ്ഷനുകൾ" : "More options"}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 z-50 dark:bg-slate-900 dark:border-slate-800">
                {helpRequestMode ? (
                  <>
                    <DropdownMenuItem
                      onClick={() => {
                        setAssignUserSearch("");
                        setIsAssignDrawerOpen(true);
                      }}
                      className="cursor-pointer gap-2.5 py-2"
                    >
                      <UserPlus className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                      <span>{lang === "ml" ? "ഉപയോക്താവിനെ അസൈൻ ചെയ്യുക" : "Assign User"}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer gap-2.5 py-2">
                      <Link
                        to="/admin/applications/new"
                        search={{
                          applicantId: application.id,
                          mobile: application.mobile ? application.mobile.replace(/\D/g, "") : "9847012345",
                          skipOtp: "true",
                          edit: "true",
                          step: "2",
                          name: getApplicantDisplayName(application.applicant, "en"),
                          districtId: application.districtId,
                          fromHelpRequest: "true",
                        }}
                      >
                        <FileEdit className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                        <span>{lang === "ml" ? "അപേക്ഷയാക്കി മാറ്റുക" : "Convert to Application"}</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        const digits = (application.mobile || "").replace(/\D/g, "");
                        if (digits) window.location.href = `tel:${digits}`;
                      }}
                      className="cursor-pointer gap-2.5 py-2"
                    >
                      <Phone className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                      <span>{lang === "ml" ? "അപേക്ഷകനെ വിളിക്കുക" : "Call Applicant"}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        const digits = (application.mobile || "").replace(/\D/g, "");
                        if (digits) window.location.href = `sms:${digits}`;
                      }}
                      className="cursor-pointer gap-2.5 py-2"
                    >
                      <MessageSquare className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                      <span>{lang === "ml" ? "അപേക്ഷകന് സന്ദേശം അയക്കുക" : "Message Applicant"}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        const digits = (application.mobile || "").replace(/\D/g, "");
                        const phone = digits.length === 10 ? `91${digits}` : digits;
                        if (phone) {
                          window.open(`https://wa.me/${phone}`, "_blank", "noopener,noreferrer");
                        } else {
                          toast.info(lang === "ml" ? "വാട്ട്‌സ്ആപ്പ് സന്ദേശം അയക്കുന്നു..." : "Opening WhatsApp message...");
                        }
                      }}
                      className="cursor-pointer gap-2.5 py-2"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                        <path fill="#25D366" d="M12 2a10 10 0 0 0-8.66 15l-1.3 4.75 4.88-1.28A10 10 0 1 0 12 2Z" />
                        <path fill="#FFFFFF" d="M16.57 14.37c-.24-.12-1.43-.71-1.65-.79-.22-.08-.38-.12-.54.12s-.62.79-.76.95c-.14.16-.28.18-.52.06a6.56 6.56 0 0 1-1.93-1.19 7.25 7.25 0 0 1-1.33-1.66c-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.41-.54-.42h-.46a.89.89 0 0 0-.64.3 2.7 2.7 0 0 0-.84 2c0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.15.2-.57.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28Z" />
                      </svg>
                      <span>{lang === "ml" ? "വാട്ട്‌സ്ആപ്പ് സന്ദേശം" : "Message WhatsApp"}</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="dark:bg-slate-800" />
                    <DropdownMenuItem className="cursor-pointer gap-2.5 py-2 text-destructive focus:bg-destructive/10 focus:text-destructive">
                      <Trash2 className="h-4 w-4" />
                      <span>{lang === "ml" ? "ഡിലീറ്റ് ചെയ്യുക" : "Delete"}</span>
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                <DropdownMenuItem asChild className="cursor-pointer gap-2.5 py-2">
                  <Link
                    to="/admin/applications/new"
                    search={{
                      applicantId: application.id,
                      mobile: application.mobile ? application.mobile.replace(/\D/g, "") : "9847012345",
                      skipOtp: "true",
                      edit: "true",
                      step: "1",
                    }}
                  >
                    <User className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                    <span>{lang === "ml" ? "പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക" : "Edit Profile"}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer gap-2.5 py-2">
                  <Link to="/admin/applications/$applicationId/verify" params={{ applicationId: application.id }}>
                    <FileEdit className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                    <span>{lang === "ml" ? "അപേക്ഷ എഡിറ്റ് ചെയ്യുക" : "Edit Application"}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer gap-2.5 py-2">
                  <Phone className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                  <span>{lang === "ml" ? "അപേക്ഷകനെ വിളിക്കുക" : "Call Applicant"}</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer gap-2.5 py-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                  <span>{lang === "ml" ? "അപേക്ഷകന് സന്ദേശം അയക്കുക" : "Message to Applicant"}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    const digits = (application.mobile || "").replace(/\D/g, "");
                    const phone = digits.length === 10 ? `91${digits}` : digits;
                    if (phone) {
                      window.open(`https://wa.me/${phone}`, "_blank", "noopener,noreferrer");
                    } else {
                      toast.info(lang === "ml" ? "വാട്ട്‌സ്ആപ്പ് സന്ദേശം അയക്കുന്നു..." : "Opening WhatsApp message...");
                    }
                  }}
                  className="cursor-pointer gap-2.5 py-2"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                    <path
                      fill="#25D366"
                      d="M12 2a10 10 0 0 0-8.66 15l-1.3 4.75 4.88-1.28A10 10 0 1 0 12 2Z"
                    />
                    <path
                      fill="#FFFFFF"
                      d="M16.57 14.37c-.24-.12-1.43-.71-1.65-.79-.22-.08-.38-.12-.54.12s-.62.79-.76.95c-.14.16-.28.18-.52.06a6.56 6.56 0 0 1-1.93-1.19 7.25 7.25 0 0 1-1.33-1.66c-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.41-.54-.42h-.46a.89.89 0 0 0-.64.3 2.7 2.7 0 0 0-.84 2c0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.15.2-.57.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28Z"
                    />
                  </svg>
                  <span>{lang === "ml" ? "വാട്ട്‌സ്ആപ്പ് സന്ദേശം" : "Message WhatsApp"}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setAssignUserSearch("");
                    setIsAssignDrawerOpen(true);
                  }}
                  className="cursor-pointer gap-2.5 py-2"
                >
                  <UserPlus className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                  <span>{lang === "ml" ? "ഉപയോക്താവിനെ അസൈൻ ചെയ്യുക" : "Assign User"}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    handleCopy(trackingUrl, "trackingUrl");
                    toast.success(
                      lang === "ml"
                        ? "ട്രാക്കിംഗ് ലിങ്ക് കോപ്പി ചെയ്തു!"
                        : "Tracking link copied to clipboard!"
                    );
                  }}
                  className="cursor-pointer gap-2.5 py-2"
                >
                  <Link2 className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                  <span>{lang === "ml" ? "ട്രാക്കിംഗ് ലിങ്ക്" : "Tracking Link"}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.open(officialWebsiteUrl, "_blank", "noopener,noreferrer")}
                  className="cursor-pointer gap-2.5 py-2"
                >
                  <ExternalLink className="h-4 w-4 text-muted-foreground dark:text-slate-400" />
                  <span>{lang === "ml" ? "ഔദ്യോഗിക വെബ്‌സൈറ്റ്" : "Official Website"}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="dark:bg-slate-800" />
                <DropdownMenuItem className="cursor-pointer gap-2.5 py-2 text-destructive focus:bg-destructive/10 focus:text-destructive">
                  <Trash2 className="h-4 w-4" />
                  <span>{lang === "ml" ? "ഡിലീറ്റ് ചെയ്യുക" : "Delete"}</span>
                </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Merged Desktop Tracking ID & Tracking Link Row inside Applicant Banner Card */}
        {isTrackingSectionVisible && (
          <div className="mt-3 pt-3 border-t border-border/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {(isReviewApprovedRejected || (isSubmittedOrApplied && savedTracking)) && (
                <>
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 font-bold text-primary">
                    <Hash className="h-3.5 w-3.5" />
                    <span>{lang === "ml" ? "ട്രാക്കിംഗ് ഐഡി:" : "Tracking ID:"}</span>
                    <span className="font-mono tabular-nums">{trackingId}</span>
                    <button
                      type="button"
                      onClick={() => {
                        handleCopy(trackingId, "trackingId");
                        toast.success(lang === "ml" ? "ട്രാക്കിംഗ് ഐഡി കോപ്പി ചെയ്തു!" : "Tracking ID copied!");
                      }}
                      className="ml-0.5 text-primary/70 hover:text-primary cursor-pointer"
                      title={lang === "ml" ? "ട്രാക്കിംഗ് ഐഡി കോപ്പി ചെയ്യുക" : "Copy Tracking ID"}
                    >
                      {copiedField === "trackingId" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-muted-foreground dark:text-slate-300">
                    <Link2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="font-semibold">{lang === "ml" ? "ട്രാക്കിംഗ് ലിങ്ക്:" : "Tracking Link:"}</span>
                    <a
                      href={trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary hover:underline truncate max-w-[320px] md:max-w-md"
                    >
                      {trackingUrl}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        handleCopy(trackingUrl, "trackingUrl");
                        toast.success(
                          lang === "ml"
                            ? "ട്രാക്കിംഗ് ലിങ്ക് കോപ്പി ചെയ്തു!"
                            : "Tracking link copied to clipboard!"
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                      {copiedField === "trackingUrl" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      <span>
                        {copiedField === "trackingUrl"
                          ? lang === "ml" ? "കോപ്പി ചെയ്തു" : "Copied"
                          : lang === "ml" ? "കോപ്പി" : "Copy"}
                      </span>
                    </button>
                  </div>
                </>
              )}
              {isSubmittedOrApplied && !savedTracking && (
                <span className="text-muted-foreground dark:text-slate-400 font-medium">
                  {lang === "ml"
                    ? "ഈ അപേക്ഷയ്ക്കായി ട്രാക്കിംഗ് ഐഡി ചേർത്തിട്ടില്ല."
                    : "No tracking ID added yet for this submitted application."}
                </span>
              )}
            </div>

            <div className="ml-auto flex items-center gap-2">
              {isSubmittedOrApplied && !savedTracking ? (
                <button
                  type="button"
                  onClick={openAddTrackingDialog}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground shadow-2xs hover:bg-primary/90 transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{lang === "ml" ? "ട്രാക്കിംഗ് ഐഡി ചേർക്കുക" : "Add Tracking ID"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openAddTrackingDialog}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-white dark:bg-slate-900 px-3 text-xs font-bold text-foreground shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title={lang === "ml" ? "ട്രാക്കിംഗ് വിവരങ്ങൾ എഡിറ്റ് ചെയ്യുക" : "Edit Tracking Details"}
                >
                  <Pencil className="h-3.5 w-3.5 text-primary" />
                  <span>{lang === "ml" ? "എഡിറ്റ്" : "Edit"}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {helpRequestMode && (
          <div className="mt-3 space-y-1.5 border-t border-border/60 pt-2.5 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Tag className="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-400" />
              <span className="font-extrabold text-foreground dark:text-white">
                {lang === "ml" ? "അഭ്യർത്ഥിച്ച പദ്ധതി:" : "Requested Scheme:"}
              </span>
              <span className="font-semibold text-foreground dark:text-white">
                {scheme?.[lang] ?? application.schemeId}
              </span>
              {scheme?.category && (
                <span className="text-[10px] font-medium text-muted-foreground">
                  ({scheme.category})
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-start gap-2 text-xs">
              <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-400" />
              <span className="font-extrabold text-foreground dark:text-white">
                {lang === "ml" ? "കുറിപ്പുകൾ:" : "Notes:"}
              </span>
              <span className="font-medium text-muted-foreground">
                {getHelpRequestNote(application.id)}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="space-y-4">
          {/* Desktop Tabs Header */}
          {!helpRequestMode && (
          <div className="hidden sm:flex border-b border-border/70 dark:border-slate-800 mb-2 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("details")}
              className={cn(
                "px-4 py-2.5 text-sm font-bold border-b-2 transition-all cursor-pointer",
                activeTab === "details"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground dark:text-slate-400 hover:text-foreground dark:hover:text-white"
              )}
            >
              {lang === "ml" ? "വിശദാംശങ്ങളും ഫയലുകളും" : "Details & Files"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("applicant")}
              className={cn(
                "px-4 py-2.5 text-sm font-bold border-b-2 transition-all cursor-pointer",
                activeTab === "applicant"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground dark:text-slate-400 hover:text-foreground dark:hover:text-white"
              )}
            >
              {lang === "ml" ? "അപേക്ഷകന്റെ വിവരങ്ങൾ" : "Applicant Details"}
            </button>
          </div>
          )}

          {/* Desktop Tab 1: Details & Files */}
          <div className="hidden sm:block">
            {!helpRequestMode && activeTab === "details" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
                {/* 1. Details Card */}
                <div className="rounded-2xl border border-border dark:border-slate-800 bg-card shadow-xs overflow-hidden">
                  <div className="p-4 border-b border-border/60 dark:border-slate-800">
                    <h3 className="font-display text-base font-extrabold text-foreground dark:text-white">
                      {lang === "ml" ? "അപേക്ഷാ വിവരങ്ങൾ" : "Application Details"}
                    </h3>
                  </div>
                  <div className="divide-y divide-border/60 dark:divide-slate-800/80">
                    {detailsRows.map((row) => {
                      const IconComponent = row.icon;
                      const isCopied = copiedField === row.key;
                      return (
                        <div
                          key={row.key}
                          className="flex items-center justify-between p-3 sm:px-4 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <IconComponent className="h-4 w-4 shrink-0 text-orange-500" />
                            <span className="text-xs font-medium text-muted-foreground dark:text-slate-300 truncate">
                              {row.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <span className="text-xs font-extrabold text-foreground dark:text-white truncate max-w-[140px]">
                              {row.value}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(row.value, row.key)}
                              className="p-1 rounded-md text-muted-foreground dark:text-slate-400 hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Copy value"
                            >
                              {isCopied ? (
                                <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Attached Documents / Files Card */}
                <div className="rounded-2xl border border-border dark:border-slate-800 bg-card p-4 sm:p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between mb-2 border-b border-border/60 dark:border-slate-800 pb-3">
                    <h3 className="font-display text-base font-extrabold text-foreground dark:text-white">
                      {lang === "ml" ? "അറ്റാച്ച് ചെയ്ത രേഖകൾ" : "Attached Documents"}
                    </h3>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                      {filesData.filter((f) => f.uploaded).length}/{filesData.length}{" "}
                      {lang === "ml" ? "അപ്‌ലോഡ് ചെയ്തു" : "Uploaded"}
                    </span>
                  </div>
                  {(() => {
                    const pendingFiles = filesData.filter((f) => !f.uploaded);
                    const uploadedFiles = filesData.filter((f) => f.uploaded);
                    return (
                      <div className="space-y-4">
                        {/* Pending Documents */}
                        <div className="space-y-1.5">
                          <h4 className="px-0.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                            {lang === "ml"
                              ? `തീർപ്പുകൽപ്പിക്കാത്ത രേഖകൾ (${pendingFiles.length})`
                              : `Pending Documents (${pendingFiles.length})`}
                          </h4>
                          {pendingFiles.length > 0 ? (
                            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800/70">
                              {pendingFiles.map((file, idx) => (
                                <div
                                  key={`pending-${idx}`}
                                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold leading-tight text-slate-800 dark:text-slate-100">
                                      {file.title}
                                    </p>
                                    <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                                      <FileX className="h-3.5 w-3.5 shrink-0 stroke-[2.2]" />
                                      <span>{lang === "ml" ? "അപ്‌ലോഡ് ചെയ്തിട്ടില്ല" : "Not uploaded"}</span>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-orange-500/30 bg-orange-50/80 px-2.5 py-1 text-[11px] font-bold text-[#FF6900] shadow-2xs transition-colors hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-950/40 dark:text-orange-300 dark:hover:bg-orange-900/50 cursor-pointer"
                                  >
                                    <Upload className="h-3 w-3 stroke-[2.4]" />
                                    <span>{lang === "ml" ? "അപ്‌ലോഡ്" : "Upload"}</span>
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 py-2.5 px-3 text-center">
                              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                                {lang === "ml" ? "തീർപ്പുകൽപ്പിക്കാത്ത രേഖകളൊന്നുമില്ല" : "No pending documents"}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Uploaded Documents */}
                        <div className="space-y-1.5">
                          <h4 className="px-0.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                            {lang === "ml"
                              ? `അപ്‌ലോഡ് ചെയ്ത രേഖകൾ (${uploadedFiles.length})`
                              : `Uploaded Documents (${uploadedFiles.length})`}
                          </h4>
                          {uploadedFiles.length > 0 ? (
                            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800/70">
                              {uploadedFiles.map((file, idx) => (
                                <div
                                  key={`uploaded-${idx}`}
                                  className="flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                    {renderAttachedDocIcon(file.fileName)}
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-xs font-semibold leading-tight text-slate-800 dark:text-slate-100">
                                        {file.title}
                                      </p>
                                      <div className="mt-0.5 flex items-center gap-1.5 min-w-0 text-[11px] text-slate-500 dark:text-slate-400">
                                        <span className="truncate">{file.fileName}</span>
                                        {file.size && (
                                          <>
                                            <span className="shrink-0 text-slate-300 dark:text-slate-600">•</span>
                                            <span className="shrink-0 font-medium text-slate-400 dark:text-slate-500">
                                              {file.size}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="shrink-0">
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-7 w-7 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                                        >
                                          <MoreVertical className="h-4 w-4" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end" className="w-40 z-50 dark:bg-slate-900 dark:border-slate-800">
                                        <DropdownMenuItem className="cursor-pointer gap-2 py-2">
                                          <Eye className="h-3.5 w-3.5" />
                                          <span>{lang === "ml" ? "കാണുക" : "Preview"}</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="cursor-pointer gap-2 py-2">
                                          <Download className="h-3.5 w-3.5" />
                                          <span>{lang === "ml" ? "ഡൗൺലോഡ്" : "Download"}</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator className="dark:bg-slate-800" />
                                        <DropdownMenuItem className="cursor-pointer gap-2 py-2 text-destructive focus:bg-destructive/10">
                                          <Trash2 className="h-3.5 w-3.5" />
                                          <span>{lang === "ml" ? "ഡിലീറ്റ്" : "Delete"}</span>
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 py-2.5 px-3 text-center">
                              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                                {lang === "ml" ? "അപ്‌ലോഡ് ചെയ്ത രേഖകളൊന്നുമില്ല" : "No uploaded documents yet"}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* 3. Application Progress Timeline Card */}
                <div className="rounded-2xl border border-border dark:border-slate-800 bg-card p-4 sm:p-5 shadow-xs space-y-4">
                  <div className="border-b border-border/60 dark:border-slate-800 pb-3">
                    <h3 className="font-display text-base font-extrabold text-foreground dark:text-white">
                      {lang === "ml" ? "അപേക്ഷാ പുരോഗതി" : "Application Progress"}
                    </h3>
                  </div>

                  {(() => {
                    const received = Boolean(application.createdAt && !Number.isNaN(Date.parse(application.createdAt)));
                    // Demonstration history is local to this desktop section and does not alter application records.
                    const previewUsers = loadManagedDesktopUsers();
                    const assisting = previewUsers.find(user => user.id === mockProgress?.assistingId);
                    const events = mockProgress?.events || [];
                    const stages = [
                      { en: "Application Received", ml: "അപേക്ഷ ലഭിച്ചു", actionEn: "Record the application", actionMl: "അപേക്ഷ രേഖപ്പെടുത്തുക" },
                      { en: "Documents Verified", ml: "രേഖകൾ പരിശോധിച്ചു", actionEn: "Verify the required documents", actionMl: "ആവശ്യമായ രേഖകൾ പരിശോധിക്കുക" },
                      { en: "Application Submission", ml: "അപേക്ഷ സമർപ്പിക്കൽ", actionEn: "Submit the application", actionMl: "അപേക്ഷ സമർപ്പിക്കുക" },
                      { en: "Tracking ID Added", ml: "ട്രാക്കിംഗ് ഐഡി ചേർത്തു", actionEn: "Add the tracking ID", actionMl: "ട്രാക്കിംഗ് ഐഡി ചേർക്കുക" },
                      { en: "Application In Review", ml: "അപേക്ഷ പരിശോധനയിൽ", actionEn: "Follow the application review", actionMl: "അപേക്ഷാ പരിശോധന പിന്തുടരുക" },
                      { en: "Final Decision", ml: "അന്തിമ തീരുമാനം", actionEn: "Confirm the final decision", actionMl: "അന്തിമ തീരുമാനം ഉറപ്പാക്കുക" },
                    ];
                    const trackingRecorded = events.some(event => event.stage === 3 && event.status !== "Rejected");
                    const pendingDocuments = filesData.filter(file => !file.uploaded);
                    const statusConfirmed = appStatus === "Approved" ? [0, 1, 2, 3, 4, 5] : appStatus === "In Review" ? [0, 1, 2, ...(trackingRecorded ? [3] : [])] : ["Applied", "Submitted"].includes(appStatus) ? [0, 1, 2, ...(trackingRecorded ? [3] : [])] : appStatus === "Document Verified" ? [0, 1] : appStatus === "Rejected" ? Array.from(new Set(events.filter(event => event.stage < 5 && event.status !== "Rejected").map(event => event.stage))) : received ? [0] : [];
                    const documentConflict = pendingDocuments.length > 0 && statusConfirmed.includes(1);
                    const confirmed = documentConflict ? statusConfirmed.filter(stage => stage !== 1) : statusConfirmed;
                    const completed = confirmed.length;
                    const current = documentConflict && appStatus !== "Rejected" ? 1 : appStatus === "Approved" || appStatus === "Rejected" ? -1 : appStatus === "In Review" ? 4 : ["Applied", "Submitted"].includes(appStatus) ? (trackingRecorded ? 4 : 3) : appStatus === "Document Verified" ? 2 : received ? 1 : 0;
                    const percent = Math.round(completed / stages.length * 100);
                    const followUp = mockProgress?.followUp;
                    return <>
                      <div className="space-y-2 text-[11px] font-semibold text-muted-foreground dark:text-slate-400">
                        <div className="flex justify-between"><span>{lang === "ml" ? "മൊത്തത്തിലുള്ള പുരോഗതി" : "Overall progress"}</span><span className="text-foreground">{percent}%</span></div>
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700" role="progressbar" aria-label={lang === "ml" ? "മൊത്തത്തിലുള്ള പുരോഗതി" : "Overall progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><div className="h-full rounded-full bg-emerald-500" style={{ width: `${percent}%` }} /></div>
                        <div>{lang === "ml" ? `${stages.length} ഘട്ടങ്ങളിൽ ${completed} പൂർത്തിയായി` : `${completed} of ${stages.length} steps completed`}</div>
                      </div>
                      {documentConflict && <p className="rounded-lg border border-amber-300/60 bg-amber-50 px-2 py-1.5 text-[11px] font-semibold text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300">{lang === "ml" ? `${pendingDocuments.length} ആവശ്യമായ രേഖകൾ കാത്തിരിക്കുന്നു; സ്ഥിരീകരണം പരിശോധിക്കുക.` : `${pendingDocuments.length} required document${pendingDocuments.length === 1 ? " is" : "s are"} pending; review document verification.`}</p>}
                      {assisting && <p className="text-[11px] font-semibold text-muted-foreground dark:text-slate-400">{lang === "ml" ? "സഹായിച്ചത്:" : "Assisted By:"} <Link to="/admin/settings/user-details" search={{ userId: assisting.id }} className="text-foreground hover:text-primary hover:underline">{lang === "ml" ? assisting.nameMl || assisting.name : assisting.name}</Link> ({lang === "ml" ? assisting.designationMl || assisting.designationEn : assisting.designationEn})</p>}
                      {appStatus === "Received" && followUp && <p className="rounded-lg border border-amber-300/60 bg-amber-50 px-2 py-1.5 text-[11px] font-semibold text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300">{lang === "ml" ? "ഫോളോ അപ്പ്:" : "Follow up:"} {assisting && <><Link to="/admin/settings/user-details" search={{ userId: assisting.id }} className="hover:underline">{lang === "ml" ? assisting.nameMl || assisting.name : assisting.name}</Link> · </>}{new Date(followUp.at).toLocaleDateString(lang === "ml" ? "ml-IN" : "en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>}
                      {mockProgress?.statusChanges.map((change, index) => <p key={`${change.at}-${index}`} className="text-[11px] text-muted-foreground dark:text-slate-400">{lang === "ml" ? "അപേക്ഷയുടെ നില പുതുക്കി:" : "Application Status Updated:"} {change.status} · {lang === "ml" ? "രേഖപ്പെടുത്തിയത്: ലഭ്യമല്ല" : "Recorded By: Not Available"} · {new Date(change.at).toLocaleString(lang === "ml" ? "ml-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>)}
                      <div className="relative pl-1 pr-2 py-1 space-y-4">
                        {stages.map((stage, index) => {
                          const event = [...events].reverse().find(item => item.stage === index);
                          const performer = event ? previewUsers.find(user => user.id === event.userId) : undefined;
                          const done = confirmed.includes(index);
                          const active = index === current;
                          const rejected = index === 5 && event?.status === "Rejected" && appStatus === "Rejected";
                          return <div key={stage.en} className="relative flex items-start gap-3">
                            {index < stages.length - 1 && <div className={cn("absolute left-[11px] top-6 bottom-[-16px] w-[2px]", done && confirmed.includes(index + 1) ? "bg-emerald-500 dark:bg-emerald-600" : "bg-slate-200 dark:bg-slate-700")} />}
                            <div className={cn("relative z-10 flex h-5.5 w-5.5 items-center justify-center rounded-full shrink-0 border-2", done ? "border-emerald-500 bg-emerald-500 text-white" : rejected ? "border-red-500 text-red-600" : active ? "border-orange-500 bg-orange-500 text-white" : "border-slate-300 dark:border-slate-600 text-slate-400")}>
                              {done ? <Check className="h-3 w-3 stroke-[3]" /> : rejected ? <XCircle className="h-3 w-3" /> : active ? <Clock3 className="h-3 w-3" /> : null}
                            </div>
                            <div className="min-w-0 flex-1 pt-0.5"><h4 className="text-xs font-extrabold text-foreground dark:text-white leading-snug">{lang === "ml" ? stage.ml : stage.en}{rejected && <span className="text-red-600 dark:text-red-400"> · {lang === "ml" ? "നിരസിച്ചു" : "Rejected"}</span>}</h4>
                              {active && event && <p className="text-[11px] font-semibold text-orange-600 dark:text-orange-400">{lang === "ml" ? "നിലവിലെ ഘട്ടം" : "Current Step"}</p>}
                              {event ? <p className="text-[11px] text-muted-foreground dark:text-slate-400 font-medium mt-0.5">{lang === "ml" ? "രേഖപ്പെടുത്തിയത്:" : "Recorded By:"} {performer ? <><Link to="/admin/settings/user-details" search={{ userId: performer.id }} className="text-foreground hover:text-primary hover:underline">{lang === "ml" ? performer.nameMl || performer.name : performer.name}</Link> ({lang === "ml" ? performer.designationMl || performer.designationEn : performer.designationEn})</> : (lang === "ml" ? "ലഭ്യമല്ല" : "Not Available")} · {new Date(event.at).toLocaleString(lang === "ml" ? "ml-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short" })}{index === 3 && <> · {lang === "ml" ? "ട്രാക്കിംഗ് ഐഡി" : "Tracking ID"}: VK-{application.id}</>}</p> : !done && <p className="text-[11px] text-muted-foreground dark:text-slate-400 font-medium mt-0.5">{active && <span className="text-orange-600 dark:text-orange-400">{lang === "ml" ? "നിലവിലെ ഘട്ടം" : "Current Step"} · </span>}{lang === "ml" ? stage.actionMl : stage.actionEn}</p>}
                            </div>
                          </div>;
                        })}
                      </div>
                    </>;
                  })()}
                </div>
              </div>
            )}

            {/* Desktop Tab 3: Applicant Details */}
            {(helpRequestMode || activeTab === "applicant") && (
              <div className="grid gap-5 md:grid-cols-2 items-start">
                {/* Personal Information Card */}
                <div className="rounded-2xl border border-amber-200/70 dark:border-slate-800 bg-card p-4 sm:p-5 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2.5 border-b border-amber-200/60 dark:border-slate-800 pb-3 mb-1">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100/80 dark:bg-orange-950/80 text-orange-600 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/60">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <h3 className="font-display text-base font-extrabold text-foreground dark:text-white">
                      {lang === "ml" ? "വ്യക്തിഗത വിവരങ്ങൾ" : "Personal Information"}
                    </h3>
                  </div>
                  <div className="divide-y divide-border/50 dark:divide-slate-800/80 text-xs">
                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <User className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "പൂർണ്ണ നാമം" : "Full Name"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        {applicantDisplayName || "Soman P"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "മൊബൈൽ നമ്പർ" : "Mobile Number"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        {application.mobile ? (application.mobile.startsWith("+91") ? application.mobile : `+91 ${application.mobile}`) : "+91 98470 12345"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "ജനനത്തീയതിയും വയസ്സും" : "Date of Birth & Age"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        1972-08-20 (54 Yrs)
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <User className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "ലിംഗഭേദം" : "Gender"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Male
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Heart className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "വൈവാഹിക നില" : "Marital Status"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Married
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Landmark className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "മതം" : "Religion"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Hinduism
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <User className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "ജാതി / സോഷ്യൽ വിഭാഗം" : "Caste / Social Category"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        OBC
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Briefcase className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "തൊഴിൽ" : "Occupation"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Agricultural Worker
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Tag className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "വാർഷിക കുടുംബ വരുമാനം" : "Annual Family Income"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        ₹60,000 / Year
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "ആധാർ നമ്പർ" : "Aadhaar Number"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 font-extrabold text-xs text-foreground dark:text-white shrink-0 ml-3">
                        <span>{showAadhaar ? "4829 1048 2345" : "•••• •••• 2345"}</span>
                        <button
                          type="button"
                          onClick={() => setShowAadhaar(!showAadhaar)}
                          className="p-0.5 text-muted-foreground dark:text-slate-400 hover:text-foreground dark:hover:text-white cursor-pointer transition-colors"
                          title={showAadhaar ? "Hide Aadhaar" : "Show Aadhaar"}
                        >
                          {showAadhaar ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address & Location Details Card */}
                <div className="rounded-2xl border border-amber-200/70 dark:border-slate-800 bg-card p-4 sm:p-5 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2.5 border-b border-amber-200/60 dark:border-slate-800 pb-3 mb-1">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100/80 dark:bg-orange-950/80 text-orange-600 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/60">
                      <MapPin className="h-3.5 w-3.5" />
                    </div>
                    <h3 className="font-display text-base font-extrabold text-foreground dark:text-white">
                      {lang === "ml" ? "വിലാസവും സ്ഥല വിവരങ്ങളും" : "Address & Location Details"}
                    </h3>
                  </div>
                  <div className="divide-y divide-border/50 dark:divide-slate-800/80 text-xs">
                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Home className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "വീട്ടു നമ്പർ" : "House No / Door No"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        KP 4/312
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "വീടിന്റെ പേര്" : "House Name"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Padmalayam
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "തെരുവ് / സ്ഥലം" : "Street / Locality"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Nemom Junction
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Tag className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "പിൻ കോഡ്" : "PIN Code"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        695020
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "പോസ്റ്റ് ഓഫീസ്" : "Post Office"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Nemom PO
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Home className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "വാർഡ് നമ്പർ" : "Ward Number"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Ward 04
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "തദ്ദേശ സ്വയംഭരണ തരം" : "Local Body Type"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Panchayat
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "തദ്ദേശ സ്വയംഭരണ സ്ഥാപനം" : "Local Body Name"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Nemom Grama Panchayat
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "നിയമസഭാ മണ്ഡലം" : "Assembly Mandalam"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        Nemom
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2.5 px-1 hover:bg-muted/30 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-500/90" />
                        <span className="text-xs font-semibold text-muted-foreground dark:text-slate-300 truncate">
                          {lang === "ml" ? "ജില്ല" : "District"}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-foreground dark:text-white shrink-0 ml-3">
                        {getDistrictName(application.districtId, lang) || "Thiruvananthapuram"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Only: Legacy Sections */}
          <div className="space-y-4 sm:hidden">
            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-bold">Applicant and contact details</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Applicant" value={applicantDisplayName} />
                <Info
                  label="Mobile"
                  value={maskPhone(application.mobile)}
                  action={
                    <a
                      href={`tel:${application.mobile}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-secondary"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                  }
                />
                <Info
                  label="Email"
                  value={maskEmail(application.email)}
                  action={
                    <a
                      href={`mailto:${application.email}`}
                      className="text-xs font-semibold text-secondary"
                    >
                      Email
                    </a>
                  }
                />
                <Info label="District" value={getDistrictName(application.districtId, lang)} />
                <Info label="Current status" value={application.queueStage} />
                <Info label="Assigned to" value={application.reviewer} />
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-bold">Scheme and application details</h2>
              <div className="mt-4 rounded-xl border border-border bg-background p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-muted-foreground">
                  Scheme
                </p>
                <p className="mt-1 font-semibold">{scheme?.[lang] ?? application.schemeId}</p>
                <p className="mt-1 text-xs text-muted-foreground">{scheme?.ministry?.[lang] ?? scheme?.category ?? "Ministry / Department"}</p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Info label="Eligibility result" value="Initial criteria matched" />
                <Info label="Submission route" value="Helpdesk-assisted application" />
                <Info
                  label={application.queueStage === "Completed" ? "Platform support" : "Waiting time"}
                  value={
                    application.queueStage === "Completed"
                      ? "Completed after department submission"
                      : formatWaitingTime(application.ageHours)
                  }
                />
                <Info
                  label={application.queueStage === "Completed" ? "Submission status" : "Last update"}
                  value={
                    application.queueStage === "Completed"
                      ? "Submitted to the responsible department"
                      : "Today, 10:30 AM"
                  }
                />
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Documents</h2>
                <span className="text-sm font-semibold text-secondary">
                  {application.documentCount}/5 received
                </span>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {documents.map((name, index) => (
                  <div
                    key={name}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                  >
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-lg ${index < application.documentCount ? "bg-secondary/10 text-secondary" : "bg-amber-500/10 text-amber-700"}`}
                    >
                      {index < application.documentCount ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <FileCheck2 className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <p className="text-xs font-semibold">{name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {index < application.documentCount
                          ? "Received \u00b7 protected preview"
                          : "Not received"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <aside className="space-y-4">
          <section className="sm:hidden rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-lg font-bold">Application progress</h2>
            <div className="mt-4 space-y-4">
              {[
                "Application received",
                "Contact verified",
                "Documents verified",
                "Ready for submission",
                "Submitted to department",
                "Platform follow-up completed",
              ].map((item, index) => {
                const isCompleted = index < completedProgress;
                return (
                  <div key={item} className="flex gap-3">
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${isCompleted ? "bg-secondary text-white" : "bg-muted text-muted-foreground"}`}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{item}</p>
                      <p className="text-xs text-muted-foreground">
                        {isCompleted ? "Completed" : "Pending"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          <section className="sm:hidden rounded-2xl border border-secondary/20 bg-secondary/[0.06] p-5">
            <div className="flex items-center gap-2 text-secondary">
              <ShieldCheck className="h-4 w-4" />
              <h2 className="text-sm font-semibold">Protected access</h2>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Personal information stays masked in the list. Opening protected documents is
              recorded.
            </p>
          </section>
          <section className="sm:hidden rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-lg font-bold">Internal note</h2>
            <textarea
              className="mt-3 min-h-28 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
              placeholder="Add a note for the team"
            />
            <Button className="mt-3 w-full">Save note</Button>
          </section>
        </aside>
      </div>

      {/* Desktop Assign User Sheet */}
      <Sheet open={isAssignDrawerOpen} onOpenChange={setIsAssignDrawerOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0 bg-card border-l border-border z-50">
          <SheetHeader className="p-5 border-b border-border text-left space-y-1">
            <SheetTitle className="text-base font-bold flex items-center gap-2 text-foreground">
              <UserPlus className="h-5 w-5 text-primary" />
              <span>{lang === "ml" ? "ഉപയോക്താവിനെ അസൈൻ ചെയ്യുക" : "Assign User"}</span>
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {lang === "ml"
                ? "ഈ അപേക്ഷയ്ക്കായി ഒരു ഉപയോക്താവിനെ തിരഞ്ഞെടുക്കുക."
                : "Select a team user to assign this application to."}
            </SheetDescription>
            <div className="relative mt-3 pt-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={assignUserSearch}
                onChange={(e) => setAssignUserSearch(e.target.value)}
                placeholder={lang === "ml" ? "പേരിലോ തസ്തികയിലോ തിരയുക..." : "Search users by name or designation..."}
                className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {filteredAssignUsers.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                {lang === "ml" ? "ഉപയോക്താക്കളെ കണ്ടെത്തിയില്ല." : "No users found."}
              </p>
            ) : (
              filteredAssignUsers.map((user) => {
                const displayName = lang === "ml" ? user.nameMl || user.name : user.name;
                const displayDesignation = lang === "ml" ? user.designationMl || user.designationEn : user.designationEn;
                const isSelected = assignedUserName === user.name;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      setAssignedUserName(user.name);
                      setIsAssignDrawerOpen(false);
                      toast.success(
                        lang === "ml"
                          ? `${displayName} എന്നയാൾക്ക് അസൈൻ ചെയ്തു.`
                          : `Assigned to ${displayName}.`
                      );
                    }}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer",
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border/80 bg-background hover:bg-muted/60"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{displayName}</p>
                      {displayDesignation && (
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">{displayDesignation}</p>
                      )}
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-primary shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
          <SheetFooter className="border-t border-border p-3">
            <Button type="button" variant="outline" onClick={() => setIsAssignDrawerOpen(false)} className="w-full">
              {lang === "ml" ? "അടയ്ക്കുക" : "Close"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Desktop Add Tracking ID Popup Dialog */}
      <Dialog open={isAddTrackingOpen} onOpenChange={setIsAddTrackingOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-slate-950 border-border [&>button:last-of-type]:flex [&>button:last-of-type]:h-7 [&>button:last-of-type]:w-7 [&>button:last-of-type]:items-center [&>button:last-of-type]:justify-center [&>button:last-of-type]:rounded-full [&>button:last-of-type]:bg-slate-100 [&>button:last-of-type]:text-slate-600 [&>button:last-of-type]:opacity-100 hover:[&>button:last-of-type]:bg-slate-200">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <Hash className="h-4 w-4 text-primary" />
              <span>{lang === "ml" ? "ട്രാക്കിംഗ് ഐഡി ചേർക്കുക" : "Add Tracking ID"}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {lang === "ml"
                ? "അപേക്ഷയുടെ ട്രാക്കിംഗ് ഐഡി, ട്രാക്കിംഗ് ലിങ്ക്, പദ്ധതിയുടെ ഔദ്യോഗിക വെബ്‌സൈറ്റ് എന്നിവ നൽകുക."
                : "Enter the Tracking ID and review or edit the Tracking Link and Official Website for this scheme."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveTracking} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                {lang === "ml" ? "ട്രാക്കിംഗ് ഐഡി" : "Tracking ID"} <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={draftTrackingId}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraftTrackingId(val);
                  if (val.trim()) {
                    setDraftTrackingUrl(`https://vikasita.kerala.gov.in/track/${val.trim()}`);
                  }
                }}
                placeholder={defaultTrackingId}
                className="h-9 w-full rounded-lg border border-border bg-white dark:bg-slate-900 px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                {lang === "ml" ? "ട്രാക്കിംഗ് ലിങ്ക്" : "Tracking Link"}
              </label>
              <input
                type="url"
                value={draftTrackingUrl}
                onChange={(e) => setDraftTrackingUrl(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-white dark:bg-slate-900 px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-foreground">
                  {lang === "ml" ? "ഔദ്യോഗിക വെബ്‌സൈറ്റ്" : "Official Website"}
                </label>
                <a
                  href={draftOfficialWebsite || defaultOfficialWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>{lang === "ml" ? "തുറക്കുക" : "Open"}</span>
                </a>
              </div>
              <input
                type="url"
                value={draftOfficialWebsite}
                onChange={(e) => setDraftOfficialWebsite(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-white dark:bg-slate-900 px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddTrackingOpen(false)}
                className="bg-white dark:bg-slate-900 border-border text-foreground hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {lang === "ml" ? "റദ്ദാക്കുക" : "Cancel"}
              </Button>
              <Button type="submit">
                {lang === "ml" ? "സേവ് ചെയ്യുക" : "Save Tracking ID"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Desktop Follow Up Date Dialog (Subpart of Received -> Document Verified) */}
      <Dialog open={isFollowUpDialogOpen} onOpenChange={setIsFollowUpDialogOpen}>
        <DialogContent className="sm:max-w-sm bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{lang === "ml" ? "ഫോളോ അപ്പ് തീയതി സൃഷ്ടിക്കുക" : "Create Follow Up"}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {lang === "ml"
                ? "രേഖകൾ മറ്റൊരു ദിവസം ശേഖരിക്കുന്നതിനായി ഫോളോ അപ്പ് തീയതി തിരഞ്ഞെടുക്കുക."
                : "Select a follow-up date to collect pending documents for verification."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveFollowUp} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                {lang === "ml" ? "ഫോളോ അപ്പ് തീയതി" : "Follow Up Date"} <span className="text-destructive">*</span>
              </label>
              <input
                type="date"
                value={draftFollowUpDate}
                onChange={(e) => setDraftFollowUpDate(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsFollowUpDialogOpen(false)}>
                {lang === "ml" ? "റദ്ദാക്കുക" : "Cancel"}
              </Button>
              <Button type="submit">
                {lang === "ml" ? "സേവ് ചെയ്യുക" : "Save Follow Up"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HelpdeskRequestDetails({ request, lang }: { request: HelpdeskRequest; lang: "ml" | "en" }) {
  const scheme = schemes.find((item) => item.id === request.schemeId);
  return (
    <div className="space-y-5">
      {/* Top Header Navigation (Desktop only) */}
      <section className="hidden sm:block sm:-mx-6 sm:-mt-6 sm:border-b sm:border-border/70 dark:sm:border-slate-800 sm:bg-card sm:px-6 sm:py-2.5 mb-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/applications"
              search={{ stage: undefined, filter: undefined }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs transition-all hover:bg-muted hover:text-primary dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white"
              title={lang === "ml" ? "അപേക്ഷകളുടെ പട്ടികയിലേക്ക് തിരികെ പോകുക" : "Back to Applications"}
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-foreground dark:text-white">
                {lang === "ml" ? "അപേക്ഷാ വിവരങ്ങൾ" : "Application Details"}
              </h1>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile-only back link */}
      <Link
        to="/admin/applications"
        search={{ stage: undefined, filter: undefined }}
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground sm:hidden"
      >
        <ArrowLeft className="h-4 w-4" /> Applications
      </Link>
      <div className="rounded-2xl border border-primary/20 bg-saffron-soft/25 p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Public helpdesk request</p>
        <h1 className="mt-2 font-display text-2xl font-bold">{request.applicant}</h1>
        <p className="mt-1 font-mono text-sm">{request.reference}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          This request has been prepared for helpdesk review. It does not mean an application was submitted on an official government portal.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display text-lg font-bold">Request and routing</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Info label="Scheme" value={scheme?.[lang] ?? request.schemeId} />
            <Info label="Assigned helpdesk" value={request.helpdeskName} />
            <Info label="District" value={getDistrictName(request.district, lang)} />
            <Info label="Mobile" value={request.mobile} />
            <Info label="Email" value={request.email ?? "Not provided"} />
            <Info label="Received" value={new Date(request.createdAt).toLocaleString("en-IN")} />
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display text-lg font-bold">Document checklist</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Check the documents listed by the applicant and follow up on missing items.
          </p>
          <div className="mt-4 space-y-2">
            {request.documents.map((document) => (
              <div key={document.label} className="rounded-xl border border-green/20 bg-green-soft/25 p-3">
                <p className="text-sm font-semibold">{document.label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{document.fileName} · selected by applicant</p>
              </div>
            ))}
            {request.missingDocuments.map((label) => (
              <div key={label} className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
                <p className="text-sm font-semibold">{label}</p>
                <p className="mt-1 text-xs text-amber-700">Missing · follow up with applicant</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Info({
  label,
  value,
  action,
}: {
  label: string;
  value: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-muted/55 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-[.1em] text-muted-foreground">
        {label}
      </p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">{value}</p>
        {action}
      </div>
    </div>
  );
}
