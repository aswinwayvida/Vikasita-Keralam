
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
function parseTransferCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let value = ""; let quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { value += '"'; i++; }
      else if (ch === '"') quoted = false;
      else value += ch;
    } else if (ch === '"' && value === "") quoted = true;
    else if (ch === ",") { row.push(value); value = ""; }
    else if (ch === "\n" || ch === "\r") { row.push(value); if (row.some((cell) => cell.trim())) rows.push(row); row = []; value = ""; if (ch === "\r" && text[i + 1] === "\n") i++; }
    else value += ch;
  }
  if (quoted) throw new Error("Unclosed quoted field in CSV.");
  row.push(value); if (row.some((cell) => cell.trim())) rows.push(row);
  return rows;
}
import { Fragment, useMemo, useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleMinus,
  Columns3,
  Copy,
  Download,
  Eye,
  FileText,
  Filter,
  GripVertical,
  Info,
  Layers,
  Lock,
  ListFilter,
  Mail,
  MapPin,
  MessageCircle,
  Network,
  MoreVertical,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  User,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { OrganisationalChart } from "./OrganisationalChart";
import { UserChart } from "./UserChart";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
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
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RoleEditorDialog } from "@/components/admin/RoleEditorDialog";
import { RoleViewDialog } from "@/components/admin/RoleViewDialog";
import {
  assignmentLevels,
  permissionModules,
  type AssignmentLevel,
  type PermissionModuleId,
} from "@/data/party-workers";
import {
  loadAssignablePartyWorkers,
  type AssignablePartyWorker,
} from "@/data/party-worker-directory";
import {
  cloneRoleDataAccess,
  createRoleId,
  draftFromRole,
  emptyRoleDraft,
  loadManagedRoles,
  managedRoleStorageKey,
  loadDeletedManagedRoleIds,
  markManagedRoleDeleted,
  createCustomOrganisationLevelId,
  loadCustomOrganisationLevels,
  saveCustomOrganisationLevels,
  nextRoleCopyName,
  rolesPageAdminRoleId,
  rolesPageSubAdminRoleId,
  saveManagedRoles,
  type ManagedRole,
  type ManagedRoleStatus,
  type RoleDraft,
} from "@/data/role-management";
import {
  getUserDesignation,
  getUserRegion,
  getUserOrgDistrict,
  getUserMandalam,
  getUserArea,
  getUserBooth,
  mockUsers,
  type AppUser,
} from "@/data/users";
import { districts, organisationalDistricts, constituencies, regions } from "@/data/geo";
import { schemes } from "@/data/schemes";
import { useLang } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import { getAdminSession } from "@/lib/admin-auth";

const LOCATION_ORG_LEVELS_DATA = [
  { id: "LVL-1", name: "State", nameMl: "സംസ്ഥാനം", scope: "Entire Kerala State (1 Unit)", status: "Active" },
  { id: "LVL-2", name: "Region", nameMl: "മേഖല", scope: "3 Regional Clusters (South, Central, North)", status: "Active" },
  { id: "LVL-3", name: "Organisational District", nameMl: "സംഘടനാ ജില്ല", scope: "30 Organisational Districts", status: "Active" },
  { id: "LVL-4", name: "Mandalam", nameMl: "മണ്ഡലം", scope: "140 Assembly Constituencies", status: "Active" },
  { id: "LVL-5", name: "Area", nameMl: "ഏരിയ", scope: "Local Area Clusters", status: "Active" },
  { id: "LVL-6", name: "Booth", nameMl: "ബൂത്ത്", scope: "Polling Booth Units (25,000+)", status: "Active" },
];

const LOCATION_REGIONS_DATA = [
  { id: "REG-N", name: "Northern Region", nameMl: "വടക്കൻ മേഖല", scope: "10 Organisational Districts (48 Mandalams)", districts: "Kasaragod, Kannur North, Kannur South, Wayanad, Kozhikode City, Kozhikode North, Kozhikode Rural, Malappuram Central, Malappuram East, Malappuram West", status: "Active" },
  { id: "REG-C", name: "Central Region", nameMl: "മധ്യ മേഖല", scope: "8 Organisational Districts (39 Mandalams)", districts: "Palakkad East, Palakkad West, Thrissur City, Thrissur North, Thrissur South, Ernakulam City, Ernakulam North, Ernakulam East", status: "Active" },
  { id: "REG-S", name: "Southern Region", nameMl: "തെക്കൻ മേഖല", scope: "7 Organisational Districts (28 Mandalams)", districts: "Idukki North, Idukki South, Kottayam East, Kottayam West, Alappuzha North, Alappuzha South, Pathanamthitta", status: "Active" },
  { id: "REG-FS", name: "Far Southern Region", nameMl: "തീവ്ര തെക്കൻ മേഖല", scope: "5 Organisational Districts (25 Mandalams)", districts: "Kollam East, Kollam West, Thiruvananthapuram City, Thiruvananthapuram North, Thiruvananthapuram South", status: "Active" },
];

const getLocationRegionName = (districtName: string): string => {
  const d = (districtName || "").toLowerCase();
  if (
    d.includes("thiruvananthapuram") ||
    d.includes("trivandrum") ||
    d.includes("kollam") ||
    d.includes("pathanamthitta") ||
    d.includes("alappuzha")
  ) {
    return "South";
  }
  if (
    d.includes("kottayam") ||
    d.includes("idukki") ||
    d.includes("ernakulam") ||
    d.includes("kochi") ||
    d.includes("thrissur")
  ) {
    return "Central";
  }
  return "North";
};

export interface ManagedUser extends Omit<AppUser, "status"> {
  status: "Active" | "Verified" | "Pending" | "Inactive";
  assignedRole?: string;
  regionEn?: string;
  regionMl?: string;
  mandalamEn?: string;
  mandalamMl?: string;
  areaEn?: string;
  areaMl?: string;
  boothEn?: string;
  boothMl?: string;
  orgLevel?: string;
  orgDistrictEn?: string;
  orgDistrictMl?: string;
  localBodyEn?: string;
  localBodyMl?: string;
  localBodyName?: string;
  wardEn?: string;
  wardMl?: string;
  wardName?: string;
  wardNumber?: number | string;
  createdAt?: string;
  updatedAt?: string;
}

type UserSortKey = "name" | "designation" | "role" | "orgLevel" | "region" | "orgDistrict" | "mandalam" | "area" | "localBody" | "ward" | "status" | "assignment" | "createdAt" | "updatedAt" | "applications" | "approved" | "rejected" | "inReview" | "pending";
type UserSortOrder = "asc" | "desc";
type UserGroupKey = "none" | "region" | "orgDistrict" | "mandalam" | "area" | "ward" | "orgLevel";
const USER_SORT_OPTIONS: { key: UserSortKey; en: string; ml: string }[] = [
  { key: "name", en: "User Name", ml: "ഉപയോക്താവിന്റെ പേര്" }, { key: "designation", en: "Designation", ml: "പദവി" },
  { key: "role", en: "Role", ml: "റോൾ" }, { key: "orgLevel", en: "Organisational Level", ml: "സംഘടനാ തലം" },
  { key: "region", en: "Region", ml: "മേഖല" }, { key: "orgDistrict", en: "Organisational District", ml: "സംഘടനാ ജില്ല" },
  { key: "mandalam", en: "Assembly Mandalam", ml: "നിയമസഭാ മണ്ഡലം" }, { key: "area", en: "Area", ml: "ഏരിയ" },
  { key: "localBody", en: "Local Body", ml: "തദ്ദേശ സ്ഥാപനം" }, { key: "ward", en: "Ward Number", ml: "വാർഡ് നമ്പർ" },
  { key: "status", en: "Account Status", ml: "അക്കൗണ്ട് നില" }, { key: "assignment", en: "Role Assignment", ml: "റോൾ നിയമനം" },
  { key: "applications", en: "Applications", ml: "അപേക്ഷകൾ" },
  { key: "approved", en: "Beneficiaries", ml: "ഗുണഭോക്താക്കൾ" },
  { key: "rejected", en: "Rejected", ml: "നിരസിച്ചത്" },
  { key: "inReview", en: "In Review", ml: "പരിശോധനയിൽ" },
  { key: "pending", en: "Pending", ml: "തീർപ്പുകൽപ്പിക്കാത്തത്" },
  { key: "createdAt", en: "Recently Added", ml: "അടുത്തിടെ ചേർത്തത്" }, { key: "updatedAt", en: "Last Updated", ml: "അവസാനം പുതുക്കിയത്" },
];
const defaultUserSortOrder = (key: UserSortKey): UserSortOrder => key === "createdAt" || key === "updatedAt" ? "desc" : "asc";

const DEFAULT_USER_COLUMNS = { user: true, role: true, region: true, orgDistrict: true, mandalam: true, contact: true, status: true, actions: true, area: false, localBody: false, ward: false, applications: false, approved: false, rejected: false, inReview: false, pending: false };
type UserColumn = keyof typeof DEFAULT_USER_COLUMNS;
const DEFAULT_USER_COLUMN_ORDER: UserColumn[] = ["user", "role", "region", "orgDistrict", "mandalam", "area", "localBody", "ward", "contact", "status", "applications", "approved", "rejected", "inReview", "pending", "actions"];

function getUserMetrics(user: ManagedUser) {
  const seed = (user.id || user.name).split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const apps = (user as any).applications ?? (((seed * 13 + 7) % 80) + 10);
  const appr = (user as any).approved ?? Math.floor(apps * 0.55);
  const rej = (user as any).rejected ?? Math.floor(apps * 0.12);
  const rev = (user as any).inReview ?? Math.floor(apps * 0.18);
  const pend = (user as any).pending ?? Math.max(0, apps - (appr + rej + rev));
  return { applications: apps, approved: appr, rejected: rej, inReview: rev, pending: pend };
}

const USER_DESIGNATIONS = ["State President", "State Coordinator", "State General Secretary", "State Secretary", "Regional Coordinator", "Regional Convenor", "Regional Secretary", "District President", "District Coordinator", "District Secretary", "District Convenor", "Mandalam President", "Mandalam Coordinator", "Mandalam Secretary", "Area President", "Area Coordinator", "Area Secretary", "Ward President", "Ward Coordinator", "Ward Convenor"];
const SAMPLE_LOCATIONS: Partial<Record<UserColumn, [string, string]>> = {
  region: ["South Region", "ദക്ഷിണ മേഖല"], orgDistrict: ["Thiruvananthapuram South", "തിരുവനന്തപുരം സൗത്ത്"],
  mandalam: ["Kazhakkuttom", "കഴക്കൂട്ടം"], area: ["Kazhakkuttom North", "കഴക്കൂട്ടം നോർത്ത്"],
  localBody: ["Thiruvananthapuram Corporation", "തിരുവനന്തപുരം കോർപ്പറേഷൻ"], ward: ["Ward 1 — Kazhakkuttom", "വാർഡ് 1 — കഴക്കൂട്ടം"],
};
function userListLocation(user: ManagedUser, key: UserColumn, lang: "en" | "ml"): string {
  const actual = userLocationValue(user, key, lang);
  return actual || "—";
}
export function userListDesignation(user: ManagedUser, lang: "en" | "ml"): string {
  const designation = USER_DESIGNATIONS.find((item) => item.toLowerCase() === (user.designationEn || "").trim().toLowerCase());
  if (designation) return lang === "ml" && user.designationMl ? user.designationMl : designation;
  const index = Array.from(user.id || user.name).reduce((sum, char) => sum + char.charCodeAt(0), 0) % USER_DESIGNATIONS.length;
  const desigEn = USER_DESIGNATIONS[index];
  if (lang === "ml") {
    const mlMap: Record<string, string> = {
      "State President": "സംസ്ഥാന പ്രസിഡന്റ്",
      "State Coordinator": "സംസ്ഥാന കോർഡിനേറ്റർ",
      "State General Secretary": "സംസ്ഥാന ജനറൽ സെക്രട്ടറി",
      "State Secretary": "സംസ്ഥാന സെക്രട്ടറി",
      "Regional Coordinator": "മേഖല കോർഡിനേറ്റർ",
      "Regional Convenor": "മേഖല കൺവീനർ",
      "Regional Secretary": "മേഖല സെക്രട്ടറി",
      "District President": "ജില്ലാ പ്രസിഡന്റ്",
      "District Coordinator": "ജില്ലാ കോർഡിനേറ്റർ",
      "District Secretary": "ജില്ലാ സെക്രട്ടറി",
      "District Convenor": "ജില്ലാ കൺവീനർ",
      "Mandalam President": "മണ്ഡലം പ്രസിഡന്റ്",
      "Mandalam Coordinator": "മണ്ഡലം കോർഡിനേറ്റർ",
      "Mandalam Secretary": "മണ്ഡലം സെക്രട്ടറി",
      "Area President": "ഏരിയ പ്രസിഡന്റ്",
      "Area Coordinator": "ഏരിയ കോർഡിനേറ്റർ",
      "Area Secretary": "ഏരിയ സെക്രട്ടറി",
      "Ward President": "വാർഡ് പ്രസിഡന്റ്",
      "Ward Coordinator": "വാർഡ് കോർഡിനേറ്റർ",
      "Ward Convenor": "വാർഡ് കൺവീനർ",
    };
    return mlMap[desigEn] || desigEn;
  }
  return desigEn;
}

function userLocationValue(user: ManagedUser, key: UserColumn, lang: "en" | "ml"): string {
  const localized = (en?: string, ml?: string) => (lang === "ml" ? ml || en : en) || "";
  switch (key) {
    case "region": return localized(user.regionEn, user.regionMl);
    case "orgDistrict": return localized(user.orgDistrictEn, user.orgDistrictMl);
    case "mandalam": return localized(user.mandalamEn, user.mandalamMl);
    case "area": return localized(user.areaEn, user.areaMl);
    case "localBody": return localized(user.localBodyEn || user.localBodyName, user.localBodyMl);
    case "ward": {
      const name = localized(user.wardEn || user.wardName, user.wardMl);
      const number = user.wardNumber;
      if (number == null || String(number).trim() === "") return name;
      if (/^(ward|വാർഡ്)\s*\d/i.test(name)) return name;
      const label = lang === "ml" ? "വാർഡ്" : "Ward";
      return `${label} ${number}${name ? ` — ${name}` : ""}`;
    }
    default: return "";
  }
}

export interface ManagedDesignation {
  id: string;
  name: string;
  orgLevel: string;
  parentDesignation?: string;
  rank?: number;
  status: "Active" | "Disabled";
}

const MANAGED_DESIGNATIONS_KEY = "vikasita_managed_designations_v1";

const DEFAULT_DESIGNATIONS_BY_LEVEL: Record<string, string[]> = {
  State: [
    "President",
    "Vice President",
    "General Secretary",
    "General Secretary (Organisation)",
    "Secretary",
    "Treasurer",
    "Executive Member",
  ],
  Region: [
    "President",
    "In-charge",
    "Coordinator",
    "Cluster In-charge",
  ],
  "Organisational District": [
    "President",
    "Vice President",
    "General Secretary",
    "General Secretary (Organisation)",
    "Secretary",
    "Treasurer",
    "Executive Member",
  ],
  Mandalam: [
    "President",
    "Vice President",
    "General Secretary",
    "Secretary",
    "Treasurer",
    "Committee Member",
  ],
  Area: [
    "Kendra Convener",
    "Area Coordinator",
    "Area In-charge",
    "Area Committee Member",
  ],
  Booth: [
    "President",
    "Secretary",
    "Committee Member",
    "Worker",
  ],
};

const ORG_LEVEL_OPTIONS_LIST = [
  { id: "State", en: "State", ml: "സംസ്ഥാനം" },
  { id: "Region", en: "Region", ml: "റീജിയൻ" },
  { id: "Organisational District", en: "Organisational District", ml: "സംഘടനാ ജില്ല" },
  { id: "Mandalam", en: "Mandalam", ml: "മണ്ഡലം" },
  { id: "Area", en: "Area", ml: "ഏരിയ" },
  { id: "Booth", en: "Booth", ml: "ബൂത്ത്" },
];

export function loadManagedDesignations(): ManagedDesignation[] {
  if (typeof window === "undefined") return getDefaultDesignations();
  try {
    const raw = localStorage.getItem(MANAGED_DESIGNATIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return getDefaultDesignations();
}

export function saveManagedDesignations(list: ManagedDesignation[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MANAGED_DESIGNATIONS_KEY, JSON.stringify(list));
  } catch {
    // fallback
  }
}

function getDefaultDesignations(): ManagedDesignation[] {
  const defaults: ManagedDesignation[] = [];
  let count = 1;
  for (const [level, list] of Object.entries(DEFAULT_DESIGNATIONS_BY_LEVEL)) {
    list.forEach((name, idx) => {
      defaults.push({
        id: `DESIG-${String(count++).padStart(3, "0")}`,
        name,
        orgLevel: level,
        rank: idx + 1,
        status: "Active",
      });
    });
  }
  return defaults;
}

export function getUserAvatarUrl(user: { name?: string; avatarUrl?: string }): string {
  if (user.avatarUrl && user.avatarUrl.trim() !== "" && !user.avatarUrl.includes("placeholder")) {
    return user.avatarUrl;
  }
  const name = (user.name || "").toLowerCase().trim();
  const firstName = name.split(" ")[0] || "";

  const femaleNames = [
    "neethu", "reshma", "nimisha", "sobha", "deepa", "anitha", "priya", "lakshmi",
    "anjana", "kavya", "aswathy", "divya", "sreedevi", "arya", "meera", "chithra",
    "aparna", "geetha", "sujatha", "remya", "radhika", "sunitha", "vidya", "kala",
    "maya", "saritha", "parvathy", "bhavana", "dhanya", "surabhi", "sangeetha",
    "manju", "sruthy", "vani", "sreeja", "sheeba", "preethi", "jisha", "mini",
    "bindu", "sini", "sindhu", "nisha", "soumya", "smitha", "veena", "ambika",
    "leela", "latha", "jayashree", "anjali", "devika", "malavika", "ananya",
    "gouri", "aadhya", "avanthika", "amrutha", "anamika", "gopika", "haritha",
    "aditi", "pooja", "aswini", "athira", "anju", "sona", "archana", "sujitha",
    "sandhya", "vijaya", "sreelekha", "sanitha", "sujani", "saranya", "anupama",
    "sreekutty", "akshara", "amala", "anugraha", "anupriya", "avani", "blessy",
    "cinimol", "deepthi", "drishya", "gisni", "greeshma", "jasmine", "jayasree",
    "jessi", "kripa", "lekha", "lini", "lipi", "mariya", "merin", "midhuna",
    "moly", "monisha", "mubeena", "nayana", "neena", "nikhila", "nima", "nimmy",
    "niranjana", "nithya", "raji", "rakhi", "ramya", "rani", "ranjini", "raveena",
    "riya", "roshni", "sadhana", "safna", "sajitha", "salini", "sameera", "sanmathi",
    "santhi", "sareena", "shahina", "shalu", "shameena", "shani", "sharanya",
    "sheetal", "shilpa", "shiny", "shirin", "shobhana", "srabani", "subha",
    "suchithra", "sudha", "sumi", "sumitha", "sunanda", "suramya", "swathi",
    "swetha", "vandana", "varsha", "vineetha", "vrinda", "fathima", "aisha",
    "mary", "ann", "anna", "sara", "sarah"
  ];

  const isFemale = femaleNames.some((f) => firstName.includes(f) || f.includes(firstName));

  return isFemale ? "/images/avatar-female.jpg" : "/images/avatar-male.jpg";
}

const MANAGED_USERS_KEY = "vk-managed-desktop-users-v6";
const DESKTOP_ROLES = ["Specific Role", "Sub Admin", "Support Admin"];

export function loadManagedDesktopUsers(): ManagedUser[] {
  // Expand the hand-written roster to one worker per assembly constituency so
  // every organisational district and assembly mandalam is represented.
  const expandUsersForHierarchy = (base: AppUser[]): AppUser[] => {
    if (!base.length || base.length >= 1400) return base;
    const USER_FIRST = ["Abdul", "Anand", "Anitha", "Arun", "Biju", "Deepa", "Divya", "Gopika", "Harish", "Jayesh", "Kavya", "Lakshmi", "Manoj", "Meera", "Nikhil", "Nithya", "Pradeep", "Rahul", "Rajesh", "Rekha", "Remya", "Sajeev", "Sini", "Sreejith", "Sunitha", "Suresh", "Vinod", "Vishnu", "Vipin", "Asha"];
    // Enough unique first-name + surname combinations for the full 1,400-user roster.
    const USER_LAST = ["Nair", "Pillai", "Menon", "Kumar", "Joseph", "Varma", "Kurup", "Thomas", "Panicker", "Rajan", "Nambiar", "Unnithan", "Warrier", "Kaimal", "Sreedharan", "Krishnan", "Chandran", "Gopalakrishnan", "Madhavan", "Balakrishnan", "Ramachandran", "Sasidharan", "Haridas", "Viswanathan", "Subramanian", "Narayanan", "Ravi", "Das", "Bose", "Mathew", "Jacob", "George", "Chacko", "Varghese", "Kurian", "Abraham", "Ismail", "Hameed", "Basheer", "Latheef", "Musthafa", "Salim", "Rahim", "Rahman", "Ali", "Hassan", "Kumaran", "Vijayan", "Prasannan", "Sudhakaran"];
    // Newer synthetic accounts get newer timestamps so the default "Recently Added"
    // sort surfaces the latest generated users first.
    const generatedAt = Date.now();
    const expandedUsers = constituencies.flatMap((constituency, cIndex) => Array.from({ length: 10 }, (_, k) => { const index = cIndex * 10 + k;
      const template = base[index % base.length];
      const orgs = organisationalDistricts.filter((o) =>
        o.id.startsWith(`od-${constituency.districtId}`)
      );
      const org = orgs.length ? orgs[index % orgs.length] : undefined;
      const district = districts.find((d) => d.id === constituency.districtId);
      const initial = String.fromCharCode(65 + (Math.max(0, index - 3) % 26));
      const name = `${USER_FIRST[index % USER_FIRST.length]} ${initial}. ${USER_LAST[(index + Math.floor(index / USER_FIRST.length)) % USER_LAST.length]}`;
      return {
        ...template,
        id: `USR-GEN-${index + 1}`,
        name,
        nameMl: name,
        mobile: `9${String(455000000 + index * 37).slice(0, 9)}`,
        email: `user${index + 1}@bjpkerala.org`,
        createdAt: new Date(generatedAt - index * 37 * 60 * 1000).toISOString(),
        districtId: constituency.districtId,
        districtNameEn: district?.en ?? template.districtNameEn,
        ...(org ? { orgDistrictEn: org.en } : {}),
        mandalamEn: constituency.en,
      } as AppUser;
    }));
    // The first three generated entries are intentionally omitted from the desktop roster.
    return expandedUsers.slice(3);
  };

  const sanitizeUsers = (list: (AppUser | ManagedUser)[]): ManagedUser[] => {
    return list
      .filter((u) => {
        const name = (u.name || "").toLowerCase();
        return (
          !name.includes("rajeev chandrasekhar") &&
          !name.includes("muraleedharan") &&
          !name.includes("suresh gopi") &&
          u.id !== "USR-BJP-007" &&
          u.id !== "USR-POL-002" &&
          u.id !== "USR-BJP-008"
        );
      })
      .map((u, index) => {
        let existingRole = (u as ManagedUser).assignedRole;
        if (existingRole === "Other Specific Role") {
          existingRole = "Specific Role";
        }
        let assignedRole = existingRole || DESKTOP_ROLES[index % DESKTOP_ROLES.length];
        const avatarUrl = getUserAvatarUrl(u);
        return {
          ...u,
          avatarUrl,
          status: u.status === "Inactive" ? "Inactive" : "Active",
          assignedRole,
        };
      });
  };

  if (typeof window === "undefined") return sanitizeUsers(expandUsersForHierarchy(mockUsers));
  try {
    const raw = localStorage.getItem(MANAGED_USERS_KEY);
    if (!raw) {
      const sanitized = sanitizeUsers(expandUsersForHierarchy(mockUsers));
      localStorage.setItem(MANAGED_USERS_KEY, JSON.stringify(sanitized));
      return sanitized;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length >= 1397) {
      return sanitizeUsers(parsed);
    }
    const sanitized = sanitizeUsers(expandUsersForHierarchy(mockUsers));
    localStorage.setItem(MANAGED_USERS_KEY, JSON.stringify(sanitized));
    return sanitized;
  } catch {
    return sanitizeUsers(expandUsersForHierarchy(mockUsers));
  }
}

export function saveManagedDesktopUsers(users: ManagedUser[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MANAGED_USERS_KEY, JSON.stringify(users));
  } catch {
    // best-effort
  }
}

export function getRoleModulePermissions(role: ManagedRole, lang: "en" | "ml") {
  const activePerms = new Set(role.permissions);

  return permissionModules
    .map((mod) => {
      const activeActions = mod.actions
        .filter((action) => activePerms.has(`${mod.id}:${action.id}`))
        .map((action) => (lang === "ml" ? action.ml : action.en));

      return {
        id: mod.id,
        name: lang === "ml" ? mod.ml : mod.en,
        activeActions,
        isFullAccess: activeActions.length === mod.actions.length,
        hasAccess: activeActions.length > 0,
      };
    })
    .filter((item) => item.hasAccess);
}

const supportAdminRoleId = "system_support_admin";

import { useAdminTopSearch } from "@/lib/admin-search-store";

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

export function RoleAccessSettings({
  defaultTab = "roles",
  autoOpenCreateModal = false,
  returnTo,
  enableUsersSorting = false,
}: {
  defaultTab?: "roles" | "users" | "designations" | "location";
  autoOpenCreateModal?: boolean;
  returnTo?: string;
  enableUsersSorting?: boolean;
} = {}) {
  const navigate = useNavigate();
  const { lang } = useLang();
  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);
  const topSearchQuery = useAdminTopSearch();

  const [roles, setRoles] = useState<ManagedRole[]>(() => loadManagedRoles());
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<RoleDraft>(emptyRoleDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [expandedModules, setExpandedModules] = useState<Record<PermissionModuleId, boolean>>({
    schemes: true,
    party_workers: true,
    applications: true,
    help_desk: true,
    applicant_profile: true,
    roles: true,
    designations: true,
  });
  const [viewRole, setViewRole] = useState<ManagedRole | null>(null);
  const [assignTarget, setAssignTarget] = useState<ManagedRole | null>(null);
  const [statusTarget, setStatusTarget] = useState<ManagedRole | null>(null);
  const [reviewAcknowledged, setReviewAcknowledged] = useState(false);
  const [activeTab, setActiveTab] = useState<"roles" | "users" | "designations" | "location">(defaultTab);
  const [transferDialog, setTransferDialog] = useState<"export" | "import" | null>(null);
  const [exportScope, setExportScope] = useState<"filtered" | "all" | "selected">("filtered");
  const [exportColumnsMode, setExportColumnsMode] = useState<"visible" | "all">("visible");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importDuplicateMode, setImportDuplicateMode] = useState<"skip" | "update">("skip");
  const [importBusy, setImportBusy] = useState(false);
  const [userPage, setUserPage] = useState(1);
  const [desktopSortEnabled, setDesktopSortEnabled] = useState(false);
  const [userSortBy, setUserSortBy] = useState<UserSortKey>("createdAt");
  const [userGroupBy, setUserGroupBy] = useState<UserGroupKey>("none");
  const [collapsedUserGroups, setCollapsedUserGroups] = useState<string[]>([]);
  const [userSortOrder, setUserSortOrder] = useState<UserSortOrder>("desc");
  const [draftUserSortBy, setDraftUserSortBy] = useState<UserSortKey>("createdAt");
  const [draftUserSortOrder, setDraftUserSortOrder] = useState<UserSortOrder>("desc");
  const [userSortOpen, setUserSortOpen] = useState(false);
  useEffect(() => {
    if (!enableUsersSorting) return;
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktopSortEnabled(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [enableUsersSorting]);
  const [rolePage, setRolePage] = useState(1);
  const [designationPage, setDesignationPage] = useState(1);

  useEffect(() => {
    setUserPage(1);
    setRolePage(1);
    setDesignationPage(1);
  }, [topSearchQuery, activeTab]);
  const [locationSubTab, setLocationSubTab] = useState<
    "org-levels" | "region" | "org-district" | "mandalam" | "area" | "booth"
  >("org-levels");
  const [locationViewMode, setLocationViewMode] = useState<"list" | "chart" | "user-chart">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("mode") || params.get("view");
      if (mode === "chart" || mode === "org-chart" || mode === "organisational-chart") {
        return "chart";
      }
      if (mode === "user-chart") {
        return "user-chart";
      }
    }
    return "list";
  });

  useEffect(() => {
    setActiveTab(defaultTab);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("mode") || params.get("view");
      if (mode === "chart" || mode === "org-chart" || mode === "organisational-chart") {
        setLocationViewMode("chart");
      }
    }
  }, [defaultTab]);

  useEffect(() => {
    if (autoOpenCreateModal) {
      if (defaultTab === "designations") {
        handleOpenCreateDesignation();
      } else if (defaultTab === "location") {
        handleOpenLocationModal("org-levels");
      }
    }
  }, [autoOpenCreateModal, defaultTab]);

  // Designations management state
  const [designationsList, setDesignationsList] = useState<ManagedDesignation[]>(() => loadManagedDesignations());
  const [designationDialogOpen, setDesignationDialogOpen] = useState(false);
  const [editingDesignation, setEditingDesignation] = useState<ManagedDesignation | null>(null);
  const [designationForm, setDesignationForm] = useState<{
    name: string;
    orgLevel: string;
    parentDesignation: string;
  }>({
    name: "",
    orgLevel: "State",
    parentDesignation: "",
  });
  const [designationSearch, setDesignationSearch] = useState("");
  const [selectedOrgLevelFilter, setSelectedOrgLevelFilter] = useState("All");

  useEffect(() => {
    setUserPage(1);
    setRolePage(1);
    setDesignationPage(1);
  }, [topSearchQuery, selectedOrgLevelFilter, activeTab]);

  const commitDesignations = (next: ManagedDesignation[]) => {
    // Ensure rank corresponds to index + 1
    const reRanked = next.map((item, idx) => ({ ...item, rank: idx + 1 }));
    setDesignationsList(reRanked);
    saveManagedDesignations(reRanked);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("vk_designations_updated", { detail: reRanked }));
    }
  };

  useEffect(() => {
    const handleSync = () => {
      setDesignationsList(loadManagedDesignations());
    };
    if (typeof window !== "undefined") {
      window.addEventListener("vk_designations_updated", handleSync);
      window.addEventListener("storage", handleSync);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("vk_designations_updated", handleSync);
        window.removeEventListener("storage", handleSync);
      }
    };
  }, []);

  const handleMoveDesignationUp = (index: number) => {
    if (index <= 0 || index >= designationsList.length) return;
    const current = designationsList[index];
    if (!current) return;

    let prevIndex = -1;
    for (let i = index - 1; i >= 0; i--) {
      if (designationsList[i].orgLevel === current.orgLevel) {
        prevIndex = i;
        break;
      }
    }

    if (prevIndex === -1) return;

    const next = [...designationsList];
    const temp = next[index];
    next[index] = next[prevIndex];
    next[prevIndex] = temp;
    commitDesignations(next);
    toast.success(tr("Designation order updated.", "തസ്തിക മുൻഗണനാ ക്രമം പുതുക്കി."));
  };

  const handleMoveDesignationDown = (index: number) => {
    if (index < 0 || index >= designationsList.length - 1) return;
    const current = designationsList[index];
    if (!current) return;

    let nextIndex = -1;
    for (let i = index + 1; i < designationsList.length; i++) {
      if (designationsList[i].orgLevel === current.orgLevel) {
        nextIndex = i;
        break;
      }
    }

    if (nextIndex === -1) return;

    const next = [...designationsList];
    const temp = next[index];
    next[index] = next[nextIndex];
    next[nextIndex] = temp;
    commitDesignations(next);
    toast.success(tr("Designation order updated.", "തസ്തിക മുൻഗണനാ ക്രമം പുതുക്കി."));
  };

  const handleOpenCreateDesignation = () => {
    setEditingDesignation(null);
    setDesignationForm({ name: "", orgLevel: "State", parentDesignation: "" });
    setDesignationDialogOpen(true);
  };

  const handleOpenEditDesignation = (desig: ManagedDesignation) => {
    setEditingDesignation(desig);
    setDesignationForm({
      name: desig.name,
      orgLevel: desig.orgLevel,
      parentDesignation: desig.parentDesignation || "",
    });
    setDesignationDialogOpen(true);
  };

  const handleSaveDesignation = () => {
    const trimmed = designationForm.name.trim();
    if (!trimmed) {
      toast.error(tr("Designation name is required.", "തസ്തിക നാമം നിർബന്ധമാണ്."));
      return;
    }

    // Determine logical rank behind the scenes based on parent designation
    let calculatedRank = 1;
    if (designationForm.parentDesignation) {
      const parentDesig = designationsList.find(
        (d) => d.name === designationForm.parentDesignation && d.orgLevel === designationForm.orgLevel
      );
      if (parentDesig && parentDesig.rank) {
        calculatedRank = parentDesig.rank + 1;
      } else {
        calculatedRank = 2;
      }
    }

    if (editingDesignation) {
      const updated = designationsList.map((d) =>
        d.id === editingDesignation.id
          ? {
              ...d,
              name: trimmed,
              orgLevel: designationForm.orgLevel,
              parentDesignation: designationForm.parentDesignation || undefined,
              rank: calculatedRank,
            }
          : d,
      );
      commitDesignations(updated);
      toast.success(tr("Designation updated successfully.", "തസ്തിക വിജയകരമായി അപ്‌ഡേറ്റ് ചെയ്തു."));
    } else {
      const newDesig: ManagedDesignation = {
        id: `DESIG-${Date.now()}`,
        name: trimmed,
        orgLevel: designationForm.orgLevel,
        parentDesignation: designationForm.parentDesignation || undefined,
        rank: calculatedRank,
        status: "Active",
      };
      commitDesignations([newDesig, ...designationsList]);
      toast.success(tr("Designation created successfully.", "തസ്തിക വിജയകരമായി സൃഷ്ടിച്ചു."));
    }
    setDesignationDialogOpen(false);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("vk_newly_created_designation", trimmed);
    }
    if (returnTo) {
      void navigate({ to: returnTo });
    }
  };

  const handleToggleDesignationStatus = (desig: ManagedDesignation) => {
    const nextStatus: "Active" | "Disabled" = desig.status === "Active" ? "Disabled" : "Active";
    const updated = designationsList.map((d) => (d.id === desig.id ? { ...d, status: nextStatus } : d));
    commitDesignations(updated);
    toast.success(
      nextStatus === "Disabled"
        ? tr("Designation disabled.", "തസ്തിക നിർജ്ജീവമാക്കി.")
        : tr("Designation enabled.", "തസ്തിക സജീവമാക്കി."),
    );
  };

  const handleDeleteDesignation = (desig: ManagedDesignation) => {
    const confirmed = window.confirm(
      lang === "ml"
        ? `"${desig.name}" എന്ന തസ്തിക നീക്കം ചെയ്യണോ?`
        : `Are you sure you want to delete "${desig.name}"?`,
    );
    if (!confirmed) return;
    const updated = designationsList.filter((d) => d.id !== desig.id);
    commitDesignations(updated);
    toast.success(tr("Designation deleted.", "തസ്തിക നീക്കം ചെയ്തു."));
  };

  // Bulk designation selection & operations state
  const [selectedDesignationIds, setSelectedDesignationIds] = useState<string[]>([]);

  const handleSelectAllDesignations = (checked: boolean) => {
    if (checked) {
      setSelectedDesignationIds(filteredDesignations.map((d) => d.id));
    } else {
      setSelectedDesignationIds([]);
    }
  };

  const handleToggleSingleDesignationSelect = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedDesignationIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setSelectedDesignationIds((prev) => prev.filter((i) => i !== id));
    }
  };

  const handleBulkEnableDesignations = () => {
    if (selectedDesignationIds.length === 0) return;
    const updated = designationsList.map((d) =>
      selectedDesignationIds.includes(d.id) ? { ...d, status: "Active" as const } : d
    );
    commitDesignations(updated);
    toast.success(
      lang === "ml"
        ? `${selectedDesignationIds.length} തസ്തികകൾ സജീവമാക്കി`
        : `Enabled ${selectedDesignationIds.length} designation(s)`
    );
  };

  const handleBulkDisableDesignations = () => {
    if (selectedDesignationIds.length === 0) return;
    const updated = designationsList.map((d) =>
      selectedDesignationIds.includes(d.id) ? { ...d, status: "Disabled" as const } : d
    );
    commitDesignations(updated);
    toast.info(
      lang === "ml"
        ? `${selectedDesignationIds.length} തസ്തികകൾ നിർജ്ജീവമാക്കി`
        : `Disabled ${selectedDesignationIds.length} designation(s)`
    );
  };

  const handleBulkDeleteDesignations = () => {
    if (selectedDesignationIds.length === 0) return;
    const confirmed = window.confirm(
      lang === "ml"
        ? `തിരഞ്ഞെടുത്ത ${selectedDesignationIds.length} തസ്തികകൾ നീക്കം ചെയ്യണോ?`
        : `Are you sure you want to delete ${selectedDesignationIds.length} selected designation(s)?`
    );
    if (!confirmed) return;
    const updated = designationsList.filter((d) => !selectedDesignationIds.includes(d.id));
    commitDesignations(updated);
    toast.success(
      lang === "ml"
        ? `${selectedDesignationIds.length} തസ്തികകൾ നീക്കം ചെയ്തു`
        : `Deleted ${selectedDesignationIds.length} designation(s)`
    );
    setSelectedDesignationIds([]);
  };

  const filteredDesignations = useMemo(() => {
    return designationsList.filter((d) => {
      const q = topSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.orgLevel.toLowerCase().includes(q);
      const matchesLevel = selectedOrgLevelFilter === "All" || d.orgLevel === selectedOrgLevelFilter;
      return matchesSearch && matchesLevel;
    });
  }, [designationsList, topSearchQuery, selectedOrgLevelFilter]);

  const totalDesignationPages = Math.max(1, Math.ceil(filteredDesignations.length / 12));
  const paginatedDesignations = useMemo(() => {
    const start = (designationPage - 1) * 12;
    return filteredDesignations.slice(start, start + 12);
  }, [filteredDesignations, designationPage]);

  const getDesignationUserCount = (desigName: string): number => {
    if (!desigName) return 0;
    const target = desigName.trim().toLowerCase();
    const allUsers = loadManagedDesktopUsers();
    return allUsers.filter((u) => {
      const dEn = (u.designationEn || "").trim().toLowerCase();
      const dMl = (u.designationMl || "").trim().toLowerCase();
      return dEn === target || dMl === target || (dEn && target.includes(dEn)) || (dEn && dEn.includes(target));
    }).length;
  };

  // Location datasets state
  const [locationOrgLevels, setLocationOrgLevels] = useState(LOCATION_ORG_LEVELS_DATA);
  const [locationRegions, setLocationRegions] = useState(LOCATION_REGIONS_DATA);

  const initialOrgDistricts = useMemo(() => {
    return [
      // Northern Region (10)
      { id: "OD-01", name: "Kasaragod", nameMl: "കാസർഗോഡ്", region: "North", revDistrict: "Kasaragod", status: "Active" as const },
      { id: "OD-02", name: "Kannur North", nameMl: "കണ്ണൂർ നോർത്ത്", region: "North", revDistrict: "Kannur", status: "Active" as const },
      { id: "OD-03", name: "Kannur South", nameMl: "കണ്ണൂർ സൗത്ത്", region: "North", revDistrict: "Kannur", status: "Active" as const },
      { id: "OD-04", name: "Wayanad", nameMl: "വയനാട്", region: "North", revDistrict: "Wayanad", status: "Active" as const },
      { id: "OD-05", name: "Kozhikode City", nameMl: "കോഴിക്കോട് സിറ്റി", region: "North", revDistrict: "Kozhikode", status: "Active" as const },
      { id: "OD-06", name: "Kozhikode North", nameMl: "കോഴിക്കോട് നോർത്ത്", region: "North", revDistrict: "Kozhikode", status: "Active" as const },
      { id: "OD-07", name: "Kozhikode Rural", nameMl: "കോഴിക്കോട് റൂറൽ", region: "North", revDistrict: "Kozhikode", status: "Active" as const },
      { id: "OD-08", name: "Malappuram Central", nameMl: "മലപ്പുറം സെൻട്രൽ", region: "North", revDistrict: "Malappuram", status: "Active" as const },
      { id: "OD-09", name: "Malappuram East", nameMl: "മലപ്പുറം ഈസ്റ്റ്", region: "North", revDistrict: "Malappuram", status: "Active" as const },
      { id: "OD-10", name: "Malappuram West", nameMl: "മലപ്പുറം വെസ്റ്റ്", region: "North", revDistrict: "Malappuram", status: "Active" as const },

      // Central Region (8)
      { id: "OD-11", name: "Palakkad East", nameMl: "പാലക്കാട് ഈസ്റ്റ്", region: "Central", revDistrict: "Palakkad", status: "Active" as const },
      { id: "OD-12", name: "Palakkad West", nameMl: "പാലക്കാട് വെസ്റ്റ്", region: "Central", revDistrict: "Palakkad", status: "Active" as const },
      { id: "OD-13", name: "Thrissur City", nameMl: "തൃശ്ശൂർ സിറ്റി", region: "Central", revDistrict: "Thrissur", status: "Active" as const },
      { id: "OD-14", name: "Thrissur North", nameMl: "തൃശ്ശൂർ നോർത്ത്", region: "Central", revDistrict: "Thrissur", status: "Active" as const },
      { id: "OD-15", name: "Thrissur South", nameMl: "തൃശ്ശൂർ സൗത്ത്", region: "Central", revDistrict: "Thrissur", status: "Active" as const },
      { id: "OD-16", name: "Ernakulam City", nameMl: "എറണാകുളം സിറ്റി", region: "Central", revDistrict: "Ernakulam", status: "Active" as const },
      { id: "OD-17", name: "Ernakulam North", nameMl: "എറണാകുളം നോർത്ത്", region: "Central", revDistrict: "Ernakulam", status: "Active" as const },
      { id: "OD-18", name: "Ernakulam East", nameMl: "എറണാകുളം ഈസ്റ്റ്", region: "Central", revDistrict: "Ernakulam", status: "Active" as const },

      // Southern Region (7)
      { id: "OD-19", name: "Idukki North", nameMl: "ഇടുക്കി നോർത്ത്", region: "South", revDistrict: "Idukki", status: "Active" as const },
      { id: "OD-20", name: "Idukki South", nameMl: "ഇടുക്കി സൗത്ത്", region: "South", revDistrict: "Idukki", status: "Active" as const },
      { id: "OD-21", name: "Kottayam East", nameMl: "കോട്ടയം ഈസ്റ്റ്", region: "South", revDistrict: "Kottayam", status: "Active" as const },
      { id: "OD-22", name: "Kottayam West", nameMl: "കോട്ടയം വെസ്റ്റ്", region: "South", revDistrict: "Kottayam", status: "Active" as const },
      { id: "OD-23", name: "Alappuzha North", nameMl: "ആലപ്പുഴ നോർത്ത്", region: "South", revDistrict: "Alappuzha", status: "Active" as const },
      { id: "OD-24", name: "Alappuzha South", nameMl: "ആലപ്പുഴ സൗത്ത്", region: "South", revDistrict: "Alappuzha", status: "Active" as const },
      { id: "OD-25", name: "Pathanamthitta", nameMl: "പത്തനംതിട്ട", region: "South", revDistrict: "Pathanamthitta", status: "Active" as const },

      // Far Southern Region (5)
      { id: "OD-26", name: "Kollam East", nameMl: "കൊല്ലം ഈസ്റ്റ്", region: "Far South", revDistrict: "Kollam", status: "Active" as const },
      { id: "OD-27", name: "Kollam West", nameMl: "കൊല്ലം വെസ്റ്റ്", region: "Far South", revDistrict: "Kollam", status: "Active" as const },
      { id: "OD-28", name: "Thiruvananthapuram City", nameMl: "തിരുവനന്തപുരം സിറ്റി", region: "Far South", revDistrict: "Thiruvananthapuram", status: "Active" as const },
      { id: "OD-29", name: "Thiruvananthapuram North", nameMl: "തിരുവനന്തപുരം നോർത്ത്", region: "Far South", revDistrict: "Thiruvananthapuram", status: "Active" as const },
      { id: "OD-30", name: "Thiruvananthapuram South", nameMl: "തിരുവനന്തപുരം സൗത്ത്", region: "Far South", revDistrict: "Thiruvananthapuram", status: "Active" as const },
    ];
  }, []);
  const [locationOrgDistrictsState, setLocationOrgDistrictsState] = useState(initialOrgDistricts);

  const initialMandalams = useMemo(() => {
    return [
      // 1. Northern Region (48 Mandalams)
      // Kasaragod (5)
      { id: "MAN-001", name: "Manjeshwar", nameMl: "മഞ്ചേശ്വരം", region: "North", orgDistrict: "Kasaragod", status: "Active" as const },
      { id: "MAN-002", name: "Kasaragod", nameMl: "കാസർഗോഡ്", region: "North", orgDistrict: "Kasaragod", status: "Active" as const },
      { id: "MAN-003", name: "Udma", nameMl: "ഉദുമ", region: "North", orgDistrict: "Kasaragod", status: "Active" as const },
      { id: "MAN-004", name: "Kanhangad", nameMl: "കാഞ്ഞങ്ങാട്", region: "North", orgDistrict: "Kasaragod", status: "Active" as const },
      { id: "MAN-005", name: "Trikaripur", nameMl: "തൃക്കരിപ്പൂർ", region: "North", orgDistrict: "Kasaragod", status: "Active" as const },
      // Kannur North (5)
      { id: "MAN-006", name: "Payyannur", nameMl: "പയ്യന്നൂർ", region: "North", orgDistrict: "Kannur North", status: "Active" as const },
      { id: "MAN-007", name: "Kalliasseri", nameMl: "കല്യാശ്ശേരി", region: "North", orgDistrict: "Kannur North", status: "Active" as const },
      { id: "MAN-008", name: "Taliparamba", nameMl: "തളിപ്പറമ്പ്", region: "North", orgDistrict: "Kannur North", status: "Active" as const },
      { id: "MAN-009", name: "Irikkur", nameMl: "ഇരിക്കൂർ", region: "North", orgDistrict: "Kannur North", status: "Active" as const },
      { id: "MAN-010", name: "Azhikode", nameMl: "അഴീക്കോട്", region: "North", orgDistrict: "Kannur North", status: "Active" as const },
      // Kannur South (6)
      { id: "MAN-011", name: "Kannur", nameMl: "കണ്ണൂർ", region: "North", orgDistrict: "Kannur South", status: "Active" as const },
      { id: "MAN-012", name: "Dharmadam", nameMl: "ധർമ്മടം", region: "North", orgDistrict: "Kannur South", status: "Active" as const },
      { id: "MAN-013", name: "Thalassery", nameMl: "തലശ്ശേരി", region: "North", orgDistrict: "Kannur South", status: "Active" as const },
      { id: "MAN-014", name: "Kuthuparamba", nameMl: "കൂത്തുപറമ്പ്", region: "North", orgDistrict: "Kannur South", status: "Active" as const },
      { id: "MAN-015", name: "Mattannur", nameMl: "മട്ടന്നൂർ", region: "North", orgDistrict: "Kannur South", status: "Active" as const },
      { id: "MAN-016", name: "Peravoor", nameMl: "പേരാവൂർ", region: "North", orgDistrict: "Kannur South", status: "Active" as const },
      // Wayanad (3)
      { id: "MAN-017", name: "Mananthavady", nameMl: "മാനന്തവാടി", region: "North", orgDistrict: "Wayanad", status: "Active" as const },
      { id: "MAN-018", name: "Sulthan Bathery", nameMl: "സുൽത്താൻ ബത്തേരി", region: "North", orgDistrict: "Wayanad", status: "Active" as const },
      { id: "MAN-019", name: "Kalpetta", nameMl: "കൽപ്പറ്റ", region: "North", orgDistrict: "Wayanad", status: "Active" as const },
      // Kozhikode City (3)
      { id: "MAN-020", name: "Kozhikode North", nameMl: "കോഴിക്കോട് നോർത്ത്", region: "North", orgDistrict: "Kozhikode City", status: "Active" as const },
      { id: "MAN-021", name: "Kozhikode South", nameMl: "കോഴിക്കോട് സൗത്ത്", region: "North", orgDistrict: "Kozhikode City", status: "Active" as const },
      { id: "MAN-022", name: "Beypore", nameMl: "ബേപ്പൂർ", region: "North", orgDistrict: "Kozhikode City", status: "Active" as const },
      // Kozhikode North (5)
      { id: "MAN-023", name: "Vadakara", nameMl: "വടകര", region: "North", orgDistrict: "Kozhikode North", status: "Active" as const },
      { id: "MAN-024", name: "Kuttiadi", nameMl: "കുറ്റ്യാടി", region: "North", orgDistrict: "Kozhikode North", status: "Active" as const },
      { id: "MAN-025", name: "Nadapuram", nameMl: "നാദാപുരം", region: "North", orgDistrict: "Kozhikode North", status: "Active" as const },
      { id: "MAN-026", name: "Quilandy", nameMl: "കൊയിലാണ്ടി", region: "North", orgDistrict: "Kozhikode North", status: "Active" as const },
      { id: "MAN-027", name: "Perambra", nameMl: "പേരാമ്പ്ര", region: "North", orgDistrict: "Kozhikode North", status: "Active" as const },
      // Kozhikode Rural (5)
      { id: "MAN-028", name: "Balusseri", nameMl: "ബാലുശ്ശേരി", region: "North", orgDistrict: "Kozhikode Rural", status: "Active" as const },
      { id: "MAN-029", name: "Elathur", nameMl: "എലത്തൂർ", region: "North", orgDistrict: "Kozhikode Rural", status: "Active" as const },
      { id: "MAN-030", name: "Kunnamangalam", nameMl: "കുന്ദമംഗലം", region: "North", orgDistrict: "Kozhikode Rural", status: "Active" as const },
      { id: "MAN-031", name: "Koduvally", nameMl: "കൊടുവള്ളി", region: "North", orgDistrict: "Kozhikode Rural", status: "Active" as const },
      { id: "MAN-032", name: "Thiruvambady", nameMl: "തിരുവമ്പാടി", region: "North", orgDistrict: "Kozhikode Rural", status: "Active" as const },
      // Malappuram Central (5)
      { id: "MAN-033", name: "Manjeri", nameMl: "മഞ്ചേരി", region: "North", orgDistrict: "Malappuram Central", status: "Active" as const },
      { id: "MAN-034", name: "Perinthalmanna", nameMl: "പെരിന്തൽമണ്ണ", region: "North", orgDistrict: "Malappuram Central", status: "Active" as const },
      { id: "MAN-035", name: "Mankada", nameMl: "മങ്കട", region: "North", orgDistrict: "Malappuram Central", status: "Active" as const },
      { id: "MAN-036", name: "Malappuram", nameMl: "മലപ്പുറം", region: "North", orgDistrict: "Malappuram Central", status: "Active" as const },
      { id: "MAN-037", name: "Vengara", nameMl: "വേങ്ങര", region: "North", orgDistrict: "Malappuram Central", status: "Active" as const },
      // Malappuram East (5)
      { id: "MAN-038", name: "Kondotty", nameMl: "കൊണ്ടോട്ടി", region: "North", orgDistrict: "Malappuram East", status: "Active" as const },
      { id: "MAN-039", name: "Eranad", nameMl: "ഏറനാട്", region: "North", orgDistrict: "Malappuram East", status: "Active" as const },
      { id: "MAN-040", name: "Nilambur", nameMl: "നിലമ്പൂർ", region: "North", orgDistrict: "Malappuram East", status: "Active" as const },
      { id: "MAN-041", name: "Wandoor", nameMl: "വണ്ടൂർ", region: "North", orgDistrict: "Malappuram East", status: "Active" as const },
      { id: "MAN-042", name: "Vallikkunnu", nameMl: "വള്ളിക്കുന്ന്", region: "North", orgDistrict: "Malappuram East", status: "Active" as const },
      // Malappuram West (6)
      { id: "MAN-043", name: "Tirurangadi", nameMl: "തിരൂരങ്ങാടി", region: "North", orgDistrict: "Malappuram West", status: "Active" as const },
      { id: "MAN-044", name: "Tanur", nameMl: "താനൂർ", region: "North", orgDistrict: "Malappuram West", status: "Active" as const },
      { id: "MAN-045", name: "Tirur", nameMl: "തിരൂർ", region: "North", orgDistrict: "Malappuram West", status: "Active" as const },
      { id: "MAN-046", name: "Kottakkal", nameMl: "കോട്ടക്കൽ", region: "North", orgDistrict: "Malappuram West", status: "Active" as const },
      { id: "MAN-047", name: "Thavanur", nameMl: "തവനൂർ", region: "North", orgDistrict: "Malappuram West", status: "Active" as const },
      { id: "MAN-048", name: "Ponnani", nameMl: "പൊന്നാനി", region: "North", orgDistrict: "Malappuram West", status: "Active" as const },

      // 2. Central Region (53 Mandalams)
      // Palakkad East (6)
      { id: "MAN-049", name: "Mannarkkad", nameMl: "മണ്ണാർക്കാട്", region: "Central", orgDistrict: "Palakkad East", status: "Active" as const },
      { id: "MAN-050", name: "Malampuzha", nameMl: "മലമ്പുഴ", region: "Central", orgDistrict: "Palakkad East", status: "Active" as const },
      { id: "MAN-051", name: "Palakkad", nameMl: "പാലക്കാട്", region: "Central", orgDistrict: "Palakkad East", status: "Active" as const },
      { id: "MAN-052", name: "Chittur", nameMl: "ചിറ്റൂർ", region: "Central", orgDistrict: "Palakkad East", status: "Active" as const },
      { id: "MAN-053", name: "Nenmara", nameMl: "നെന്മാറ", region: "Central", orgDistrict: "Palakkad East", status: "Active" as const },
      { id: "MAN-054", name: "Alathur", nameMl: "ആലത്തൂർ", region: "Central", orgDistrict: "Palakkad East", status: "Active" as const },
      // Palakkad West (6)
      { id: "MAN-055", name: "Thrithala", nameMl: "തൃത്താല", region: "Central", orgDistrict: "Palakkad West", status: "Active" as const },
      { id: "MAN-056", name: "Pattambi", nameMl: "പട്ടാമ്പി", region: "Central", orgDistrict: "Palakkad West", status: "Active" as const },
      { id: "MAN-057", name: "Shornur", nameMl: "ഷൊർണൂർ", region: "Central", orgDistrict: "Palakkad West", status: "Active" as const },
      { id: "MAN-058", name: "Ottapalam", nameMl: "ഒറ്റപ്പാലം", region: "Central", orgDistrict: "Palakkad West", status: "Active" as const },
      { id: "MAN-059", name: "Kongad", nameMl: "കൊങ്ങാട്", region: "Central", orgDistrict: "Palakkad West", status: "Active" as const },
      { id: "MAN-060", name: "Tarur", nameMl: "തരൂർ", region: "Central", orgDistrict: "Palakkad West", status: "Active" as const },
      // Thrissur City (4)
      { id: "MAN-061", name: "Wadakkanchery", nameMl: "വടക്കാഞ്ചേരി", region: "Central", orgDistrict: "Thrissur City", status: "Active" as const },
      { id: "MAN-062", name: "Ollur", nameMl: "ഒല്ലൂർ", region: "Central", orgDistrict: "Thrissur City", status: "Active" as const },
      { id: "MAN-063", name: "Thrissur", nameMl: "തൃശ്ശൂർ", region: "Central", orgDistrict: "Thrissur City", status: "Active" as const },
      { id: "MAN-064", name: "Puthukkad", nameMl: "പുതുക്കാട്", region: "Central", orgDistrict: "Thrissur City", status: "Active" as const },
      // Thrissur North (4)
      { id: "MAN-065", name: "Chelakkara", nameMl: "ചേലക്കര", region: "Central", orgDistrict: "Thrissur North", status: "Active" as const },
      { id: "MAN-066", name: "Kunnamkulam", nameMl: "കുന്നംകുളം", region: "Central", orgDistrict: "Thrissur North", status: "Active" as const },
      { id: "MAN-067", name: "Guruvayoor", nameMl: "ഗുരുവായൂർ", region: "Central", orgDistrict: "Thrissur North", status: "Active" as const },
      { id: "MAN-068", name: "Manalur", nameMl: "മണലൂർ", region: "Central", orgDistrict: "Thrissur North", status: "Active" as const },
      // Thrissur South (5)
      { id: "MAN-069", name: "Nattika", nameMl: "നാട്ടിക", region: "Central", orgDistrict: "Thrissur South", status: "Active" as const },
      { id: "MAN-070", name: "Kaipamangalam", nameMl: "കൈപ്പമംഗലം", region: "Central", orgDistrict: "Thrissur South", status: "Active" as const },
      { id: "MAN-071", name: "Irinjalakuda", nameMl: "ഇരിഞ്ഞാലക്കുട", region: "Central", orgDistrict: "Thrissur South", status: "Active" as const },
      { id: "MAN-072", name: "Chalakudy", nameMl: "ചാലക്കുടി", region: "Central", orgDistrict: "Thrissur South", status: "Active" as const },
      { id: "MAN-073", name: "Kodungallur", nameMl: "കൊടുങ്ങല്ലൂർ", region: "Central", orgDistrict: "Thrissur South", status: "Active" as const },
      // Ernakulam City (6)
      { id: "MAN-074", name: "Kalamassery", nameMl: "കളമശ്ശേരി", region: "Central", orgDistrict: "Ernakulam City", status: "Active" as const },
      { id: "MAN-075", name: "Vypen", nameMl: "വൈപ്പിൻ", region: "Central", orgDistrict: "Ernakulam City", status: "Active" as const },
      { id: "MAN-076", name: "Kochi", nameMl: "കൊച്ചി", region: "Central", orgDistrict: "Ernakulam City", status: "Active" as const },
      { id: "MAN-077", name: "Thripunithura", nameMl: "തൃപ്പൂണിത്തുറ", region: "Central", orgDistrict: "Ernakulam City", status: "Active" as const },
      { id: "MAN-078", name: "Ernakulam", nameMl: "എറണാകുളം", region: "Central", orgDistrict: "Ernakulam City", status: "Active" as const },
      { id: "MAN-079", name: "Thrikkakara", nameMl: "തൃക്കാക്കര", region: "Central", orgDistrict: "Ernakulam City", status: "Active" as const },
      // Ernakulam North (4)
      { id: "MAN-080", name: "Perumbavoor", nameMl: "പെരുമ്പാവൂർ", region: "Central", orgDistrict: "Ernakulam North", status: "Active" as const },
      { id: "MAN-081", name: "Angamaly", nameMl: "അങ്കമാലി", region: "Central", orgDistrict: "Ernakulam North", status: "Active" as const },
      { id: "MAN-082", name: "Aluva", nameMl: "ആലുവ", region: "Central", orgDistrict: "Ernakulam North", status: "Active" as const },
      { id: "MAN-083", name: "Paravur", nameMl: "പറവൂർ", region: "Central", orgDistrict: "Ernakulam North", status: "Active" as const },
      // Ernakulam East (4)
      { id: "MAN-084", name: "Kunnathunad", nameMl: "കുന്നത്തുനാട്", region: "Central", orgDistrict: "Ernakulam East", status: "Active" as const },
      { id: "MAN-085", name: "Piravom", nameMl: "പിറവം", region: "Central", orgDistrict: "Ernakulam East", status: "Active" as const },
      { id: "MAN-086", name: "Muvattupuzha", nameMl: "മൂവാറ്റുപുഴ", region: "Central", orgDistrict: "Ernakulam East", status: "Active" as const },
      { id: "MAN-087", name: "Kothamangalam", nameMl: "കോതമംഗലം", region: "Central", orgDistrict: "Ernakulam East", status: "Active" as const },
      // Idukki North (2)
      { id: "MAN-088", name: "Thodupuzha", nameMl: "തൊടുപുഴ", region: "South", orgDistrict: "Idukki North", status: "Active" as const },
      { id: "MAN-089", name: "Idukki", nameMl: "ഇടുക്കി", region: "South", orgDistrict: "Idukki North", status: "Active" as const },
      // Idukki South (3)
      { id: "MAN-090", name: "Devikulam", nameMl: "ദേവികുളം", region: "South", orgDistrict: "Idukki South", status: "Active" as const },
      { id: "MAN-091", name: "Udumbanchola", nameMl: "ഉടുമ്പൻചോല", region: "South", orgDistrict: "Idukki South", status: "Active" as const },
      { id: "MAN-092", name: "Peerumade", nameMl: "പീരുമേട്", region: "South", orgDistrict: "Idukki South", status: "Active" as const },
      // Kottayam East (4)
      { id: "MAN-093", name: "Pala", nameMl: "പാലാ", region: "South", orgDistrict: "Kottayam East", status: "Active" as const },
      { id: "MAN-094", name: "Kanjirappally", nameMl: "കാഞ്ഞിരപ്പള്ളി", region: "South", orgDistrict: "Kottayam East", status: "Active" as const },
      { id: "MAN-095", name: "Poonjar", nameMl: "പൂഞ്ഞാർ", region: "South", orgDistrict: "Kottayam East", status: "Active" as const },
      { id: "MAN-096", name: "Puthuppally", nameMl: "പുതുപ്പള്ളി", region: "South", orgDistrict: "Kottayam East", status: "Active" as const },
      // Kottayam West (5)
      { id: "MAN-097", name: "Kaduthuruthy", nameMl: "കടുത്തുരുത്തി", region: "South", orgDistrict: "Kottayam West", status: "Active" as const },
      { id: "MAN-098", name: "Vaikom", nameMl: "വൈക്കം", region: "South", orgDistrict: "Kottayam West", status: "Active" as const },
      { id: "MAN-099", name: "Ettumanoor", nameMl: "ഏറ്റുമാനൂർ", region: "South", orgDistrict: "Kottayam West", status: "Active" as const },
      { id: "MAN-100", name: "Kottayam", nameMl: "കോട്ടയം", region: "South", orgDistrict: "Kottayam West", status: "Active" as const },
      { id: "MAN-101", name: "Changanassery", nameMl: "ചങ്ങനാശ്ശേരി", region: "South", orgDistrict: "Kottayam West", status: "Active" as const },

      // 3. Southern Region (28 Mandalams)
      // Alappuzha North (5)
      { id: "MAN-102", name: "Aroor", nameMl: "അരൂർ", region: "South", orgDistrict: "Alappuzha North", status: "Active" as const },
      { id: "MAN-103", name: "Cherthala", nameMl: "ചേർത്തല", region: "South", orgDistrict: "Alappuzha North", status: "Active" as const },
      { id: "MAN-104", name: "Alappuzha", nameMl: "ആലപ്പുഴ", region: "South", orgDistrict: "Alappuzha North", status: "Active" as const },
      { id: "MAN-105", name: "Ambalapuzha", nameMl: "അമ്പലപ്പുഴ", region: "South", orgDistrict: "Alappuzha North", status: "Active" as const },
      { id: "MAN-106", name: "Kuttanad", nameMl: "കുട്ടനാട്", region: "South", orgDistrict: "Alappuzha North", status: "Active" as const },
      // Alappuzha South (4)
      { id: "MAN-107", name: "Haripad", nameMl: "ഹരിപ്പാട്", region: "South", orgDistrict: "Alappuzha South", status: "Active" as const },
      { id: "MAN-108", name: "Kayamkulam", nameMl: "കായംകുളം", region: "South", orgDistrict: "Alappuzha South", status: "Active" as const },
      { id: "MAN-109", name: "Mavelikara", nameMl: "മാവേലിക്കര", region: "South", orgDistrict: "Alappuzha South", status: "Active" as const },
      { id: "MAN-110", name: "Chengannur", nameMl: "ചെങ്ങന്നൂർ", region: "South", orgDistrict: "Alappuzha South", status: "Active" as const },
      // Pathanamthitta (5)
      { id: "MAN-111", name: "Thiruvalla", nameMl: "തിരുവല്ല", region: "South", orgDistrict: "Pathanamthitta", status: "Active" as const },
      { id: "MAN-112", name: "Ranni", nameMl: "റാന്നി", region: "South", orgDistrict: "Pathanamthitta", status: "Active" as const },
      { id: "MAN-113", name: "Aranmula", nameMl: "ആറന്മുള", region: "South", orgDistrict: "Pathanamthitta", status: "Active" as const },
      { id: "MAN-114", name: "Konni", nameMl: "കോന്നി", region: "South", orgDistrict: "Pathanamthitta", status: "Active" as const },
      { id: "MAN-115", name: "Adoor", nameMl: "അടൂർ", region: "South", orgDistrict: "Pathanamthitta", status: "Active" as const },

      // 4. Far Southern Region (25 Mandalams)
      // Kollam East (5)
      { id: "MAN-116", name: "Kunnathur", nameMl: "കുന്നത്തൂർ", region: "Far South", orgDistrict: "Kollam East", status: "Active" as const },
      { id: "MAN-117", name: "Kottarakkara", nameMl: "കൊട്ടാരക്കര", region: "Far South", orgDistrict: "Kollam East", status: "Active" as const },
      { id: "MAN-118", name: "Pathanapuram", nameMl: "പത്തനാപുരം", region: "Far South", orgDistrict: "Kollam East", status: "Active" as const },
      { id: "MAN-119", name: "Punalur", nameMl: "പുനലൂർ", region: "Far South", orgDistrict: "Kollam East", status: "Active" as const },
      { id: "MAN-120", name: "Chadayamangalam", nameMl: "ചടയമംഗലം", region: "Far South", orgDistrict: "Kollam East", status: "Active" as const },
      // Kollam West (6)
      { id: "MAN-121", name: "Karunagappally", nameMl: "കരുനാഗപ്പള്ളി", region: "Far South", orgDistrict: "Kollam West", status: "Active" as const },
      { id: "MAN-122", name: "Chavara", nameMl: "ചവറ", region: "Far South", orgDistrict: "Kollam West", status: "Active" as const },
      { id: "MAN-123", name: "Kundara", nameMl: "കുണ്ടറ", region: "Far South", orgDistrict: "Kollam West", status: "Active" as const },
      { id: "MAN-124", name: "Kollam", nameMl: "കൊല്ലം", region: "Far South", orgDistrict: "Kollam West", status: "Active" as const },
      { id: "MAN-125", name: "Eravipuram", nameMl: "ഇരവിപുരം", region: "Far South", orgDistrict: "Kollam West", status: "Active" as const },
      { id: "MAN-126", name: "Chathannur", nameMl: "ചാത്തന്നൂർ", region: "Far South", orgDistrict: "Kollam West", status: "Active" as const },
      // Thiruvananthapuram North (5)
      { id: "MAN-127", name: "Varkala", nameMl: "വർക്കല", region: "Far South", orgDistrict: "Thiruvananthapuram North", status: "Active" as const },
      { id: "MAN-128", name: "Attingal", nameMl: "ആറ്റിങ്ങൽ", region: "Far South", orgDistrict: "Thiruvananthapuram North", status: "Active" as const },
      { id: "MAN-129", name: "Chirayinkeezhu", nameMl: "ചിറയിൻകീഴ്", region: "Far South", orgDistrict: "Thiruvananthapuram North", status: "Active" as const },
      { id: "MAN-130", name: "Nedumangad", nameMl: "നെടുമങ്ങാട്", region: "Far South", orgDistrict: "Thiruvananthapuram North", status: "Active" as const },
      { id: "MAN-131", name: "Vamanapuram", nameMl: "വാമനപുരം", region: "Far South", orgDistrict: "Thiruvananthapuram North", status: "Active" as const },
      // Thiruvananthapuram City (4)
      { id: "MAN-132", name: "Kazhakkoottam", nameMl: "കഴക്കൂട്ടം", region: "Far South", orgDistrict: "Thiruvananthapuram City", status: "Active" as const },
      { id: "MAN-133", name: "Vattiyoorkavu", nameMl: "വട്ടിയൂർക്കാവ്", region: "Far South", orgDistrict: "Thiruvananthapuram City", status: "Active" as const },
      { id: "MAN-134", name: "Thiruvananthapuram", nameMl: "തിരുവനന്തപുരം", region: "Far South", orgDistrict: "Thiruvananthapuram City", status: "Active" as const },
      { id: "MAN-135", name: "Nemom", nameMl: "നേമം", region: "Far South", orgDistrict: "Thiruvananthapuram City", status: "Active" as const },
      // Thiruvananthapuram South (5)
      { id: "MAN-136", name: "Aruvikkara", nameMl: "അരുവിക്കര", region: "Far South", orgDistrict: "Thiruvananthapuram South", status: "Active" as const },
      { id: "MAN-137", name: "Parassala", nameMl: "പാറശ്ശാല", region: "Far South", orgDistrict: "Thiruvananthapuram South", status: "Active" as const },
      { id: "MAN-138", name: "Kattakkada", nameMl: "കാട്ടാക്കട", region: "Far South", orgDistrict: "Thiruvananthapuram South", status: "Active" as const },
      { id: "MAN-139", name: "Kovalam", nameMl: "കോവളം", region: "Far South", orgDistrict: "Thiruvananthapuram South", status: "Active" as const },
      { id: "MAN-140", name: "Neyyattinkara", nameMl: "നെയ്യാറ്റിൻകര", region: "Far South", orgDistrict: "Thiruvananthapuram South", status: "Active" as const },
    ];
  }, []);
  const [locationMandalamsState, setLocationMandalamsState] = useState(initialMandalams);

  const initialAreas = useMemo(() => {
    return constituencies.slice(0, 35).map((c, idx) => {
      const revDistObj = districts.find((d) => d.id === c.districtId);
      const revDistName = revDistObj?.en || "Thiruvananthapuram";
      const regionName = getLocationRegionName(revDistName);
      const odName = `${revDistName} City`;
      return {
        id: `AREA-${String(idx + 1).padStart(3, "0")}`,
        name: `${c.en} Central`,
        nameMl: `${c.ml} സെൻട്രൽ`,
        region: regionName,
        orgDistrict: odName,
        mandalam: c.en,
        mandalamMl: c.ml,
        status: "Active" as "Active" | "Inactive",
      };
    });
  }, []);
  const [locationAreasState, setLocationAreasState] = useState(initialAreas);

  const initialBooths = useMemo(() => {
    return constituencies.slice(0, 25).flatMap((c, idx) => {
      const revDistObj = districts.find((d) => d.id === c.districtId);
      const revDistName = revDistObj?.en || "Thiruvananthapuram";
      const regionName = getLocationRegionName(revDistName);
      const odName = `${revDistName} City`;
      return [
        {
          id: `BTH-${String(idx * 2 + 1).padStart(4, "0")}`,
          number: `Booth ${idx * 2 + 1}`,
          name: `Booth ${idx * 2 + 1} - Govt LP School`,
          nameMl: `ബൂത്ത് ${idx * 2 + 1} - ഗവ. എൽ.പി സ്കൂൾ`,
          region: regionName,
          orgDistrict: odName,
          mandalam: c.en,
          area: `${c.en} Central`,
          status: "Active" as "Active" | "Inactive",
        },
        {
          id: `BTH-${String(idx * 2 + 2).padStart(4, "0")}`,
          number: `Booth ${idx * 2 + 2}`,
          name: `Booth ${idx * 2 + 2} - Town Hall`,
          nameMl: `ബൂത്ത് ${idx * 2 + 2} - ടൗൺ ഹാൾ`,
          region: regionName,
          orgDistrict: odName,
          mandalam: c.en,
          area: `${c.en} North`,
          status: "Active" as "Active" | "Inactive",
        },
      ];
    });
  }, []);
  const [locationBoothsState, setLocationBoothsState] = useState(initialBooths);

  // Modal State for Location Create / Edit
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locationModalType, setLocationModalType] = useState<
    "org-levels" | "region" | "org-district" | "mandalam" | "area" | "booth"
  >("org-levels");
  const [editingLocationItem, setEditingLocationItem] = useState<any | null>(null);

  const [locationForm, setLocationForm] = useState({
    name: "",
    nameMl: "",
    scope: "Statewide",
    districts: "",
    hq: "",
    revDistrict: "",
    mandalam: "",
    area: "",
    number: "",
    region: "North",
    orgDistrict: "Kasaragod",
    hierarchyPos: 1,
  });

  const handleOpenLocationModal = (type: "org-levels" | "region" | "org-district" | "mandalam" | "area" | "booth", item?: any) => {
    setLocationModalType(type);
    if (item) {
      setEditingLocationItem(item);
      const currentPos = locationOrgLevels.findIndex((l) => l.id === item.id);
      setLocationForm({
        name: item.name || "",
        nameMl: item.nameMl || "",
        scope: item.scope || "Statewide",
        districts: item.districts || "",
        hq: item.hq || "",
        revDistrict: item.revDistrict || "",
        mandalam: item.mandalam || "",
        area: item.area || "",
        number: item.number || "",
        region: item.region || "North",
        orgDistrict: item.orgDistrict || "Kasaragod",
        hierarchyPos: currentPos >= 0 ? currentPos : locationOrgLevels.length,
      });
    } else {
      setEditingLocationItem(null);
      setLocationForm({
        name: "",
        nameMl: "",
        scope: "Statewide",
        districts: "",
        hq: "",
        revDistrict: "",
        mandalam: "",
        area: "",
        number: "",
        region: "North",
        orgDistrict: "Kasaragod",
        hierarchyPos: locationOrgLevels.length,
      });
    }
    setLocationModalOpen(true);
  };

  const handleSaveLocationItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationForm.name.trim()) {
      toast.error(tr("Name is required", "പേര് ആവശ്യമാണ്"));
      return;
    }

    if (locationModalType === "org-levels") {
      const trimmedName = locationForm.name.trim();
      if (!trimmedName) {
        toast.error(tr("Level Name is required", "ലെവൽ പേര് ആവശ്യമാണ്"));
        return;
      }
      const isDuplicate = locationOrgLevels.some(
        (lvl) =>
          lvl.id !== editingLocationItem?.id &&
          lvl.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (isDuplicate) {
        toast.error(tr("Level Name already exists", "ഈ പേരിൽ ഒരു തലം നിലവിലുണ്ട്"));
        return;
      }

      const scopeMap: Record<string, string> = {
        Statewide: "Entire State Level Unit",
        Regional: "Regional Level Clusters",
        District: "District Level Units",
        Local: "Local Level Units",
        "Booth Level": "Polling Booth Units",
      };
      const scopeDisplay = scopeMap[locationForm.scope] || locationForm.scope || "Statewide";

      if (editingLocationItem) {
        setLocationOrgLevels((prev) =>
          prev.map((i) =>
            i.id === editingLocationItem.id
              ? {
                  ...i,
                  name: trimmedName,
                  nameMl: locationForm.nameMl || trimmedName,
                  scope: scopeDisplay,
                }
              : i
          )
        );
        toast.success(tr("Organisation Level updated", "സംഘടനാ തലം തിരുത്തി"));
      } else {
        const pos = Number(locationForm.hierarchyPos ?? locationOrgLevels.length);
        const newItem = {
          id: `LVL-${Date.now()}`,
          name: trimmedName,
          nameMl: locationForm.nameMl || trimmedName,
          scope: scopeDisplay,
          status: "Active" as const,
        };
        setLocationOrgLevels((prev) => {
          const next = [...prev];
          const insertIdx = Math.max(0, Math.min(pos, next.length));
          next.splice(insertIdx, 0, newItem);
          return next;
        });
        toast.success(tr("Organisation Level created", "സംഘടനാ തലം സൃഷ്ടിച്ചു"));
      }
    } else if (locationModalType === "region") {
      if (editingLocationItem) {
        setLocationRegions((prev) =>
          prev.map((i) =>
            i.id === editingLocationItem.id
              ? {
                  ...i,
                  name: locationForm.name,
                  nameMl: locationForm.nameMl || locationForm.name,
                  scope: locationForm.scope || i.scope || "Regional Scope",
                }
              : i
          )
        );
        toast.success(tr("Region updated", "മേഖല തിരുത്തി"));
      } else {
        const newItem = {
          id: `REG-${String.fromCharCode(65 + locationRegions.length)}`,
          name: locationForm.name,
          nameMl: locationForm.nameMl || locationForm.name,
          scope: locationForm.scope || "Regional Scope",
          districts: locationForm.districts || "Kerala",
          status: "Active",
        };
        setLocationRegions((prev) => [newItem, ...prev]);
        toast.success(tr("Region created", "മേഖല സൃഷ്ടിച്ചു"));
      }
    } else if (locationModalType === "org-district") {
      if (editingLocationItem) {
        setLocationOrgDistrictsState((prev) =>
          prev.map((i) =>
            i.id === editingLocationItem.id
              ? {
                  ...i,
                  name: locationForm.name,
                  nameMl: locationForm.nameMl || locationForm.name,
                  region: locationForm.region || (i as any).region || "North",
                }
              : i
          )
        );
        toast.success(tr("Organisation District updated", "സംഘടനാ ജില്ല തിരുത്തി"));
      } else {
        const newItem = {
          id: `OD-${String(locationOrgDistrictsState.length + 1).padStart(3, "0")}`,
          name: locationForm.name,
          nameMl: locationForm.nameMl || locationForm.name,
          region: locationForm.region || "North",
          status: "Active" as const,
        };
        setLocationOrgDistrictsState((prev) => [newItem, ...prev]);
        toast.success(tr("Organisation District created", "സംഘടനാ ജില്ല സൃഷ്ടിച്ചു"));
      }
    } else if (locationModalType === "mandalam") {
      if (editingLocationItem) {
        setLocationMandalamsState((prev) =>
          prev.map((i) =>
            i.id === editingLocationItem.id
              ? {
                  ...i,
                  name: locationForm.name,
                  nameMl: locationForm.nameMl || locationForm.name,
                  region: locationForm.region || i.region || "North",
                  orgDistrict: locationForm.orgDistrict || i.orgDistrict || "Kasaragod",
                }
              : i
          )
        );
        toast.success(tr("Mandalam updated", "മണ്ഡലം തിരുത്തി"));
      } else {
        const newItem = {
          id: `MND-${String(locationMandalamsState.length + 1).padStart(3, "0")}`,
          name: locationForm.name,
          nameMl: locationForm.nameMl || locationForm.name,
          region: locationForm.region || "North",
          orgDistrict: locationForm.orgDistrict || "Kasaragod",
          status: "Active" as const,
        };
        setLocationMandalamsState((prev) => [newItem, ...prev]);
        toast.success(tr("Mandalam created", "മണ്ഡലം സൃഷ്ടിച്ചു"));
      }
    } else if (locationModalType === "area") {
      if (editingLocationItem) {
        setLocationAreasState((prev) =>
          prev.map((i) =>
            i.id === editingLocationItem.id
              ? {
                  ...i,
                  name: locationForm.name,
                  nameMl: locationForm.nameMl || locationForm.name,
                  region: locationForm.region || (i as any).region || "North",
                  orgDistrict: locationForm.orgDistrict || (i as any).orgDistrict || "Kasaragod",
                  mandalam: locationForm.mandalam || i.mandalam,
                  mandalamMl: locationForm.mandalam || i.mandalamMl,
                }
              : i
          )
        );
        toast.success(tr("Area updated", "ഏരിയ തിരുത്തി"));
      } else {
        const newItem = {
          id: `AREA-${String(locationAreasState.length + 1).padStart(3, "0")}`,
          name: locationForm.name,
          nameMl: locationForm.nameMl || locationForm.name,
          region: locationForm.region || "North",
          orgDistrict: locationForm.orgDistrict || "Kasaragod",
          mandalam: locationForm.mandalam || "Manjeshwar",
          mandalamMl: locationForm.mandalam || "മഞ്ചേശ്വരം",
          status: "Active" as const,
        };
        setLocationAreasState((prev) => [newItem, ...prev]);
        toast.success(tr("Area created", "ഏരിയ സൃഷ്ടിച്ചു"));
      }
    } else if (locationModalType === "booth") {
      if (editingLocationItem) {
        setLocationBoothsState((prev) =>
          prev.map((i) =>
            i.id === editingLocationItem.id
              ? {
                  ...i,
                  number: locationForm.number || i.number,
                  name: locationForm.name,
                  nameMl: locationForm.nameMl || locationForm.name,
                  region: locationForm.region || (i as any).region || "North",
                  orgDistrict: locationForm.orgDistrict || (i as any).orgDistrict || "Kasaragod",
                  mandalam: locationForm.mandalam || i.mandalam,
                  area: locationForm.area || i.area,
                }
              : i
          )
        );
        toast.success(tr("Booth updated", "ബൂത്ത് തിരുത്തി"));
      } else {
        const newItem = {
          id: `BTH-${String(locationBoothsState.length + 1).padStart(4, "0")}`,
          number: locationForm.number || `${locationBoothsState.length + 1}`,
          name: locationForm.name,
          nameMl: locationForm.nameMl || locationForm.name,
          region: locationForm.region || "North",
          orgDistrict: locationForm.orgDistrict || "Kasaragod",
          mandalam: locationForm.mandalam || "Manjeshwar",
          area: locationForm.area || "Manjeshwar Central",
          status: "Active" as const,
        };
        setLocationBoothsState((prev) => [newItem, ...prev]);
        toast.success(tr("Booth created", "ബൂത്ത് സൃഷ്ടിച്ചു"));
      }
    }

    if (locationModalType === "org-levels" && locationForm.name.trim()) {
      const levelName = locationForm.name.trim();
      const newCustomLevel = {
        id: createCustomOrganisationLevelId(levelName),
        name: levelName,
        under: "state" as const,
      };
      const existing = loadCustomOrganisationLevels();
      saveCustomOrganisationLevels([...existing, newCustomLevel]);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("vk_newly_created_org_level", levelName);
      }
    }

    setLocationModalOpen(false);
    if (returnTo) {
      void navigate({ to: returnTo });
    }
  };

  const handleToggleDisableLocationItem = (item: any, type: "org-levels" | "region" | "org-district" | "mandalam" | "area" | "booth") => {
    const nextStatus = item.status === "Active" ? "Inactive" : "Active";
    if (type === "org-levels") {
      setLocationOrgLevels((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)));
    } else if (type === "region") {
      setLocationRegions((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)));
    } else if (type === "org-district") {
      setLocationOrgDistrictsState((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)));
    } else if (type === "mandalam") {
      setLocationMandalamsState((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)));
    } else if (type === "area") {
      setLocationAreasState((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)));
    } else if (type === "booth") {
      setLocationBoothsState((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)));
    }
    toast.success(nextStatus === "Inactive" ? tr("Item disabled", "നിർജ്ജീവമാക്കി") : tr("Item enabled", "സജീവമാക്കി"));
  };

  const handleDeleteLocationItem = (item: any, type: "org-levels" | "region" | "org-district" | "mandalam" | "area" | "booth") => {
    if (type === "org-levels") {
      setLocationOrgLevels((prev) => prev.filter((i) => i.id !== item.id));
    } else if (type === "region") {
      setLocationRegions((prev) => prev.filter((i) => i.id !== item.id));
    } else if (type === "org-district") {
      setLocationOrgDistrictsState((prev) => prev.filter((i) => i.id !== item.id));
    } else if (type === "mandalam") {
      setLocationMandalamsState((prev) => prev.filter((i) => i.id !== item.id));
    } else if (type === "area") {
      setLocationAreasState((prev) => prev.filter((i) => i.id !== item.id));
    } else if (type === "booth") {
      setLocationBoothsState((prev) => prev.filter((i) => i.id !== item.id));
    }
    toast.success(tr("Item deleted", "ഡിലീറ്റ് ചെയ്തു"));
  };

  const filteredLocationOrgLevels = useMemo(() => {
    const q = topSearchQuery.trim().toLowerCase();
    if (!q) return locationOrgLevels;
    return locationOrgLevels.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.nameMl.toLowerCase().includes(q) ||
        item.scope.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q),
    );
  }, [topSearchQuery, locationOrgLevels]);

  const filteredLocationRegions = useMemo(() => {
    const q = topSearchQuery.trim().toLowerCase();
    if (!q) return locationRegions;
    return locationRegions.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.nameMl.toLowerCase().includes(q) ||
        item.districts.toLowerCase().includes(q) ||
        item.hq.toLowerCase().includes(q),
    );
  }, [topSearchQuery, locationRegions]);

  const filteredLocationOrgDistricts = useMemo(() => {
    const q = topSearchQuery.trim().toLowerCase();
    if (!q) return locationOrgDistrictsState;
    return locationOrgDistrictsState.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.nameMl.toLowerCase().includes(q) ||
        item.revDistrict.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q),
    );
  }, [topSearchQuery, locationOrgDistrictsState]);

  const filteredLocationMandalams = useMemo(() => {
    const q = topSearchQuery.trim().toLowerCase();
    if (!q) return locationMandalamsState;
    return locationMandalamsState.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.nameMl.toLowerCase().includes(q) ||
        item.revDistrict.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q),
    );
  }, [topSearchQuery, locationMandalamsState]);

  const filteredLocationAreas = useMemo(() => {
    const q = topSearchQuery.trim().toLowerCase();
    if (!q) return locationAreasState;
    return locationAreasState.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.nameMl.toLowerCase().includes(q) ||
        item.mandalam.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q),
    );
  }, [topSearchQuery, locationAreasState]);

  const filteredLocationBooths = useMemo(() => {
    const q = topSearchQuery.trim().toLowerCase();
    if (!q) return locationBoothsState;
    return locationBoothsState.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.nameMl.toLowerCase().includes(q) ||
        item.mandalam.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q) ||
        item.number.toLowerCase().includes(q),
    );
  }, [topSearchQuery, locationBoothsState]);

  // User management state
  const [usersList, setUsersList] = useState<ManagedUser[]>(() => loadManagedDesktopUsers());
  const [userEditorOpen, setUserEditorOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [viewingUser, setViewingUser] = useState<ManagedUser | null>(null);
  const [userAssignTarget, setUserAssignTarget] = useState<ManagedUser | null>(null);
  const [selectedAssignedRole, setSelectedAssignedRole] = useState<string>("");

  const [userForm, setUserForm] = useState({
    name: "",
    designationEn: "",
    mobile: "",
    email: "",
    districtNameEn: "Thiruvananthapuram",
    assignedRole: "Admin",
    status: "Active" as "Active" | "Inactive",
  });

  const [selectedTableUserIds, setSelectedTableUserIds] = useState<string[]>([]);
  const [statusChangeTarget, setStatusChangeTarget] = useState<"Active" | "Inactive" | null>(null);
  const [selectedTableRoleIds, setSelectedTableRoleIds] = useState<string[]>([]);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
  const [bulkRoleSelected, setBulkRoleSelected] = useState("Sub Admin");

  const toggleSelectAllRoles = () => {
    if (selectedTableRoleIds.length === displayedRoles.length) {
      setSelectedTableRoleIds([]);
    } else {
      setSelectedTableRoleIds(displayedRoles.map((r) => r.id));
    }
  };

  const toggleSelectRole = (id: string) => {
    if (selectedTableRoleIds.includes(id)) {
      setSelectedTableRoleIds(selectedTableRoleIds.filter((item) => item !== id));
    } else {
      setSelectedTableRoleIds([...selectedTableRoleIds, id]);
    }
  };

  const handleBulkEnableRoles = () => {
    if (selectedTableRoleIds.length === 0) return;
    const updatedRoles = roles.map((r) =>
      selectedTableRoleIds.includes(r.id)
        ? { ...r, status: "Active" as ManagedRoleStatus, updatedAt: new Date().toISOString() }
        : r,
    );
    commitRoles(updatedRoles);
    toast.success(
      tr(
        `Enabled ${selectedTableRoleIds.length} selected role(s).`,
        `${selectedTableRoleIds.length} തിരഞ്ഞെടുത്ത റോളുകൾ സജീവമാക്കി.`,
      ),
    );
    setSelectedTableRoleIds([]);
  };

  const handleBulkDisableRoles = () => {
    if (selectedTableRoleIds.length === 0) return;
    const updatedRoles = roles.map((r) =>
      selectedTableRoleIds.includes(r.id)
        ? { ...r, status: "Inactive" as ManagedRoleStatus, updatedAt: new Date().toISOString() }
        : r,
    );
    commitRoles(updatedRoles);
    toast.success(
      tr(
        `Disabled ${selectedTableRoleIds.length} selected role(s).`,
        `${selectedTableRoleIds.length} തിരഞ്ഞെടുത്ത റോളുകൾ നിർജ്ജീവമാക്കി.`,
      ),
    );
    setSelectedTableRoleIds([]);
  };

  const handleBulkDeleteRoles = () => {
    if (selectedTableRoleIds.length === 0) return;
    const count = selectedTableRoleIds.length;
    const confirmed = window.confirm(
      lang === "ml"
        ? `തിരഞ്ഞെടുത്ത ${count} റോളുകൾ ശാശ്വതമായി നീക്കം ചെയ്യണോ?`
        : `Are you sure you want to delete ${count} selected role(s) permanently?`,
    );
    if (!confirmed) return;

    const targetRoles = roles.filter((r) => selectedTableRoleIds.includes(r.id));
    targetRoles.forEach((r) => {
      if (r.system) markManagedRoleDeleted(r.id);
    });

    const updatedRoles = roles.filter((r) => !selectedTableRoleIds.includes(r.id));
    commitRoles(updatedRoles);
    toast.success(
      tr(
        `${count} role(s) deleted successfully.`,
        `${count} റോളുകൾ വിജയകരമായി നീക്കം ചെയ്തു.`,
      ),
    );
    setSelectedTableRoleIds([]);
  };

  const handleActionAssignRole = () => {
    if (selectedTableUserIds.length === 0) return;
    void navigate({
      to: "/admin/settings/assign-role",
      search: {
        userId: selectedTableUserIds[0],
        userIds: selectedTableUserIds.join(","),
      },
    });
  };

  const handleApplyBulkAssignRole = () => {
    if (!bulkRoleSelected) return;
    const updated = usersList.map((u) =>
      selectedTableUserIds.includes(u.id) ? { ...u, assignedRole: bulkRoleSelected } : u,
    );
    commitUsers(updated);
    toast.success(
      tr(
        `Assigned role "${bulkRoleSelected}" to ${selectedTableUserIds.length} user(s).`,
        `"${bulkRoleSelected}" റോൾ ${selectedTableUserIds.length} ഉപയോക്താക്കൾക്ക് നൽകി.`,
      ),
    );
    setBulkAssignOpen(false);
    setSelectedTableUserIds([]);
  };

  const isProtectedAdministratorUser = (user: ManagedUser) => {
    const role = (user.assignedRole || "").trim().toLowerCase();
    return role === "admin" || role === "state admin" || role === "super admin";
  };

  const getBulkStatusCandidates = (target: "Active" | "Inactive") => {
    return usersList.filter((user) => {
      if (!selectedTableUserIds.includes(user.id)) return false;
      const currentStatus = user.status === "Active" || user.status === "Verified" ? "Active" : "Inactive";
      if (currentStatus === target) return false;
      if (target === "Inactive" && isProtectedAdministratorUser(user)) return false;
      return true;
    });
  };

  const handleConfirmBulkStatusChange = () => {
    const target = statusChangeTarget;
    if (!target) return;
    const selectedUsers = usersList.filter((user) => selectedTableUserIds.includes(user.id));
    const candidates = getBulkStatusCandidates(target);
    const skippedCount = selectedUsers.length - candidates.length;
    if (candidates.length === 0) {
      toast.error(
        tr(
          `No eligible users to set to ${target}. ${skippedCount} selected user(s) were skipped.`,
          `${target} ആക്കാൻ യോഗ്യരായ ഉപയോക്താക്കളില്ല. ${skippedCount} ഉപയോക്താക്കളെ ഒഴിവാക്കി.`,
        ),
      );
      setStatusChangeTarget(null);
      return;
    }
    const candidateIds = new Set(candidates.map((user) => user.id));
    commitUsers(
      usersList.map((user) =>
        candidateIds.has(user.id) ? { ...user, status: target } : user,
      ),
    );
    setStatusChangeTarget(null);
    setSelectedTableUserIds([]);
    toast.success(
      tr(
        `${candidates.length} user(s) set to ${target}.${skippedCount ? ` ${skippedCount} skipped.` : ""}`,
        `${candidates.length} ഉപയോക്താക്കളെ ${target} ആക്കി.${skippedCount ? ` ${skippedCount} ഒഴിവാക്കി.` : ""}`,
      ),
    );
  };
  const bulkStatusEligibleCount = statusChangeTarget
    ? getBulkStatusCandidates(statusChangeTarget).length
    : 0;
  const bulkStatusSkippedCount = Math.max(0, selectedTableUserIds.length - bulkStatusEligibleCount);

  const handleBulkMessageUsers = () => {
    const count = selectedTableUserIds.length;
    if (count === 0) return;
    toast.info(
      tr(
        `Sending message to ${count} selected user(s).`,
        `തിരഞ്ഞെടുത്ത ${count} ഉപയോക്താക്കൾക്ക് സന്ദേശം അയയ്ക്കുന്നു.`,
      ),
    );
  };

  const handleBulkDeleteUsers = () => {
    const count = selectedTableUserIds.length;
    if (count === 0) return;
    const confirmed = window.confirm(
      lang === "ml"
        ? `തിരഞ്ഞെടുത്ത ${count} ഉപയോക്താക്കളെ നീക്കം ചെയ്യണോ?`
        : `Are you sure you want to delete ${count} selected user(s)?`,
    );
    if (!confirmed) return;
    commitUsers(usersList.filter((u) => !selectedTableUserIds.includes(u.id)));
    setSelectedTableUserIds([]);
    toast.success(
      tr(
        `${count} user(s) deleted successfully.`,
        `${count} ഉപയോക്താക്കൾ വിജയകരമായി നീക്കം ചെയ്തു.`,
      ),
    );
  };

  const [isUserDatePopoverOpen, setIsUserDatePopoverOpen] = useState(false);
  const [userDateFilter, setUserDateFilter] = useState("all");
  const [userSelectedMonthDate, setUserSelectedMonthDate] = useState<Date>(new Date(2026, 9, 1));
  const [userSelectedPreset, setUserSelectedPreset] = useState<string>("This month");
  const [userDateSelectionMode, setUserDateSelectionMode] = useState<"single" | "range">("single");
  const [userSelectedSingleDate, setUserSelectedSingleDate] = useState<Date>(new Date(2026, 9, 8));

  const handleUserPrevMonth = () => {
    setUserSelectedMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };
  const handleUserNextMonth = () => {
    setUserSelectedMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };
  const handleUserSelectPreset = (preset: string) => {
    setUserSelectedPreset(preset);
    const now = new Date();
    if (preset === "All time") {
      setUserDateFilter("all");
    } else if (preset === "Today") {
      setUserSelectedSingleDate(now);
      setUserDateFilter("today");
    } else if (preset === "Yesterday") {
      const yest = new Date(now.getTime() - 86400000);
      setUserSelectedSingleDate(yest);
      setUserDateFilter("yesterday");
    } else if (preset === "This week") {
      setUserDateFilter("this_week");
    } else if (preset === "Last week") {
      setUserDateFilter("last_week");
    } else if (preset === "This month") {
      setUserSelectedMonthDate(new Date(2026, 9, 1));
      setUserDateFilter("this_month");
    } else if (preset === "Last month") {
      setUserDateFilter("last_month");
    } else if (preset === "This year") {
      setUserDateFilter("this_year");
    } else if (preset === "Last year") {
      setUserDateFilter("last_year");
    }
  };
  const formatUserSingleDateDisplay = (d: Date): string => {
    const dayName = d.toLocaleDateString("en-US", { weekday: "long" });
    const dayNum = String(d.getDate()).padStart(2, "0");
    const monthNum = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${dayName}, ${dayNum}/${monthNum}/${year}`;
  };
  type UsersFilterTab = "status" | "location" | "users" | "sort" | "scheme";
  type UserAppStatusFilter = "all" | "total" | "beneficiary" | "rejected" | "review" | "pending";
  type UserLocationLevel =
    | "state"
    | "region"
    | "org_district"
    | "mandalam"
    | "area"
    | "local_body"
    | "ward"
    | "booth";

  const [isUserFilterSheetOpen, setIsUserFilterSheetOpen] = useState(false);
  const [activeUserFilterTab, setActiveUserFilterTab] = useState<UsersFilterTab>("status");

  // Applied Users Filter & Sort states
  const [userAppStatusFilter, setUserAppStatusFilter] = useState<UserAppStatusFilter>("all");
  const [userLocationLevel, setUserLocationLevel] = useState<UserLocationLevel>("state");
  const [userRegionFilter, setUserRegionFilter] = useState<string>("all");
  const [userOrgDistrictFilter, setUserOrgDistrictFilter] = useState<string>("all");
  const [userMandalamFilter, setUserMandalamFilter] = useState<string>("all");
  const [userAreaFilter, setUserAreaFilter] = useState<string>("all");
  const [userLocalBodyFilter, setUserLocalBodyFilter] = useState<string>("all");
  const [userWardFilter, setUserWardFilter] = useState<string>("all");
  const [userBoothFilter, setUserBoothFilter] = useState<string>("all");
  const [userDesignationFilter, setUserDesignationFilter] = useState<string>("all");
  const [userRoleFilter, setUserRoleFilter] = useState<string>("all");
  const [userAccountStatusFilter, setUserAccountStatusFilter] = useState<string>("all");
  const [userSelectedUserIds, setUserSelectedUserIds] = useState<string[]>([]);
  const [userSchemeDeptFilter, setUserSchemeDeptFilter] = useState<string>("all");
  const [userSchemeCatFilter, setUserSchemeCatFilter] = useState<string>("all");
  const [userSchemeIdFilters, setUserSchemeIdFilters] = useState<string[]>([]);
  const [userManualSortOrderSet, setUserManualSortOrderSet] = useState(false);

  // Draft Users Filter & Sort states (committed only on Apply Filter)
  const [draftUserAppStatusFilter, setDraftUserAppStatusFilter] = useState<UserAppStatusFilter>("all");
  const [draftUserLocationLevel, setDraftUserLocationLevel] = useState<UserLocationLevel>("state");
  const [draftUserRegionFilter, setDraftUserRegionFilter] = useState<string>("all");
  const [draftUserOrgDistrictFilter, setDraftUserOrgDistrictFilter] = useState<string>("all");
  const [draftUserMandalamFilter, setDraftUserMandalamFilter] = useState<string>("all");
  const [draftUserAreaFilter, setDraftUserAreaFilter] = useState<string>("all");
  const [draftUserLocalBodyFilter, setDraftUserLocalBodyFilter] = useState<string>("all");
  const [draftUserWardFilter, setDraftUserWardFilter] = useState<string>("all");
  const [draftUserBoothFilter, setDraftUserBoothFilter] = useState<string>("all");
  const [draftUserDesignationFilter, setDraftUserDesignationFilter] = useState<string>("all");
  const [draftUserRoleFilter, setDraftUserRoleFilter] = useState<string>("all");
  const [draftUserAccountStatusFilter, setDraftUserAccountStatusFilter] = useState<string>("all");
  const [draftUserSelectedUserIds, setDraftUserSelectedUserIds] = useState<string[]>([]);
  const [draftUserGroupBy, setDraftUserGroupBy] = useState<UserGroupKey>("none");
  const [draftUserSchemeDeptFilter, setDraftUserSchemeDeptFilter] = useState<string>("all");
  const [draftUserSchemeCatFilter, setDraftUserSchemeCatFilter] = useState<string>("all");
  const [draftUserSchemeIdFilters, setDraftUserSchemeIdFilters] = useState<string[]>([]);
  const [draftUserManualSortOrderSet, setDraftUserManualSortOrderSet] = useState(false);
  const [userListSearchOpen, setUserListSearchOpen] = useState(false);
  const [userListSearchQuery, setUserListSearchQuery] = useState("");
  const [userSchemeSearchOpen, setUserSchemeSearchOpen] = useState(false);
  const [userSchemeSearchQuery, setUserSchemeSearchQuery] = useState("");

  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [selectedLocalBodies, setSelectedLocalBodies] = useState<string[]>([]);
  const [selectedDesignations, setSelectedDesignations] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedOrgDistricts, setSelectedOrgDistricts] = useState<string[]>([]);
  const [selectedMandalams, setSelectedMandalams] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedBooths, setSelectedBooths] = useState<string[]>([]);

  const toggleSelectAllUsers = () => {
    if (selectedTableUserIds.length === filteredUsers.length) {
      setSelectedTableUserIds([]);
    } else {
      setSelectedTableUserIds(filteredUsers.map((u) => u.id));
    }
  };

  const toggleSelectUser = (id: string) => {
    if (selectedTableUserIds.includes(id)) {
      setSelectedTableUserIds(selectedTableUserIds.filter((item) => item !== id));
    } else {
      setSelectedTableUserIds([...selectedTableUserIds, id]);
    }
  };

  const [visibleColumns, setVisibleColumns] = useState(DEFAULT_USER_COLUMNS);
  const [userColumnOrder, setUserColumnOrder] = useState<UserColumn[]>(DEFAULT_USER_COLUMN_ORDER);
  const [userColumnsLoaded, setUserColumnsLoaded] = useState(false);
  const userColumnStorageKey = `vk-desktop-user-columns-v3:${encodeURIComponent(getAdminSession()?.username?.trim().toLowerCase() || "anonymous")}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(userColumnStorageKey) || "null");
      if (saved && typeof saved === "object") {
        const visibility = { ...DEFAULT_USER_COLUMNS };
        for (const key of DEFAULT_USER_COLUMN_ORDER) if (typeof saved.visible?.[key] === "boolean") visibility[key] = saved.visible[key];
        setVisibleColumns(visibility);
        if (Array.isArray(saved.order)) {
          const order = saved.order.filter((key: unknown): key is UserColumn => typeof key === "string" && DEFAULT_USER_COLUMN_ORDER.includes(key as UserColumn));
          const unique = [...new Set<UserColumn>(order)];
          if (!unique.includes("region")) unique.splice(Math.max(0, unique.indexOf("orgDistrict")), 0, "region");
          setUserColumnOrder([...unique, ...DEFAULT_USER_COLUMN_ORDER.filter((key) => !unique.includes(key))]);
        }
      }
    } catch { /* Use defaults for invalid saved preferences. */ }
    setUserColumnsLoaded(true);
  }, [userColumnStorageKey]);

  useEffect(() => {
    if (!userColumnsLoaded) return;
    try { localStorage.setItem(userColumnStorageKey, JSON.stringify({ visible: visibleColumns, order: userColumnOrder })); } catch { /* Storage may be unavailable. */ }
  }, [userColumnStorageKey, userColumnsLoaded, visibleColumns, userColumnOrder]);

  const USER_COLUMNS_META: { key: keyof typeof visibleColumns; en: string; ml: string }[] = [
    { key: "user", en: "User", ml: "ഉപയോക്താവ്" },
    { key: "role", en: "Role", ml: "റോൾ" },
    { key: "region", en: "Region", ml: "മേഖല" },
    { key: "orgDistrict", en: "Organisational District", ml: "സംഘടനാ ജില്ല" },
    { key: "mandalam", en: "Mandalam", ml: "മണ്ഡലം" },
    { key: "area", en: "Area", ml: "ഏരിയ" },
    { key: "localBody", en: "Local Body", ml: "തദ്ദേശ സ്ഥാപനം" },
    { key: "ward", en: "Ward", ml: "വാർഡ്" },
    { key: "contact", en: "Contact", ml: "ബന്ധപ്പെടുക" },
    { key: "status", en: "Status", ml: "സ്റ്റാറ്റസ്" },
    { key: "applications", en: "Applications", ml: "അപേക്ഷകൾ" },
    { key: "approved", en: "Beneficiaries", ml: "ഗുണഭോക്താക്കൾ" },
    { key: "rejected", en: "Rejected", ml: "നിരസിച്ചത്" },
    { key: "inReview", en: "In Review", ml: "പരിശോധനയിൽ" },
    { key: "pending", en: "Pending", ml: "തീർപ്പുകൽപ്പിക്കാത്തത്" },
    { key: "actions", en: "Actions", ml: "നടപടികൾ" },
  ];

  const [draggedUserColumnIndex, setDraggedUserColumnIndex] = useState<number | null>(null);

  const handleDragStartUserColumn = (index: number) => {
    setDraggedUserColumnIndex(index);
  };

  const handleDragOverUserColumn = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropUserColumn = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedUserColumnIndex === null || draggedUserColumnIndex === dropIndex) return;
    const nextOrder = [...userColumnOrder];
    const [moved] = nextOrder.splice(draggedUserColumnIndex, 1);
    nextOrder.splice(dropIndex, 0, moved);
    setUserColumnOrder(nextOrder);
    setDraggedUserColumnIndex(null);
  };

  const [visibleRoleColumns, setVisibleRoleColumns] = useState({
    role: true,
    description: true,
    users: true,
    status: true,
    actions: true,
  });

  const ROLE_COLUMNS_META: { key: keyof typeof visibleRoleColumns; en: string; ml: string }[] = [
    { key: "role", en: "Role Name", ml: "റോൾ പേര്" },
    { key: "description", en: "Description", ml: "വിവരണം" },
    { key: "users", en: "Users Count", ml: "ഉപയോക്താക്കളുടെ എണ്ണം" },
    { key: "status", en: "Status", ml: "സ്റ്റാറ്റസ്" },
    { key: "actions", en: "Actions", ml: "നടപടികൾ" },
  ];

  const [roleColumnOrder, setRoleColumnOrder] = useState<(keyof typeof visibleRoleColumns)[]>([
    "role",
    "description",
    "users",
    "status",
    "actions",
  ]);

  const [draggedRoleColumnIndex, setDraggedRoleColumnIndex] = useState<number | null>(null);
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);

  const handleDragStartRoleColumn = (index: number) => {
    setDraggedRoleColumnIndex(index);
  };

  const handleDragOverRoleColumn = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropRoleColumn = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedRoleColumnIndex === null || draggedRoleColumnIndex === dropIndex) return;
    const nextOrder = [...roleColumnOrder];
    const [moved] = nextOrder.splice(draggedRoleColumnIndex, 1);
    nextOrder.splice(dropIndex, 0, moved);
    setRoleColumnOrder(nextOrder);
    setDraggedRoleColumnIndex(null);
  };

  const [visibleDesignationColumns, setVisibleDesignationColumns] = useState({
    designation: true,
    orgLevel: true,
    users: false,
    status: true,
    actions: true,
  });

  const DESIGNATION_COLUMNS_META: { key: keyof typeof visibleDesignationColumns; en: string; ml: string }[] = [
    { key: "designation", en: "Designation", ml: "തസ്തിക" },
    { key: "orgLevel", en: "Organisation Level", ml: "സംഘടനാ തലം" },
    { key: "users", en: "Assigned Users", ml: "ഉപയോക്താക്കൾ" },
    { key: "status", en: "Status", ml: "സ്റ്റാറ്റസ്" },
    { key: "actions", en: "Actions", ml: "നടപടികൾ" },
  ];

  const [designationColumnOrder, setDesignationColumnOrder] = useState<(keyof typeof visibleDesignationColumns)[]>([
    "designation",
    "orgLevel",
    "users",
    "status",
    "actions",
  ]);

  const [draggedDesignationColumnIndex, setDraggedDesignationColumnIndex] = useState<number | null>(null);

  const handleDragStartDesignationColumn = (index: number) => {
    setDraggedDesignationColumnIndex(index);
  };

  const handleDragOverDesignationColumn = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropDesignationColumn = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedDesignationColumnIndex === null || draggedDesignationColumnIndex === dropIndex) return;
    const nextOrder = [...designationColumnOrder];
    const [moved] = nextOrder.splice(draggedDesignationColumnIndex, 1);
    nextOrder.splice(dropIndex, 0, moved);
    setDesignationColumnOrder(nextOrder);
    setDraggedDesignationColumnIndex(null);
  };

  const availableDistricts = useMemo(() => {
    const set = new Set<string>();
    usersList.forEach((u) => {
      const val = lang === "ml" ? u.districtNameMl || u.districtNameEn : u.districtNameEn;
      if (val) set.add(val);
    });
    return Array.from(set).sort();
  }, [usersList, lang]);

  const availableLocalBodies = useMemo(() => {
    const set = new Set<string>();
    usersList.forEach((u) => {
      const val =
        lang === "ml"
          ? u.constituencyMl || u.districtNameMl
          : u.constituencyEn || u.districtNameEn;
      if (val) set.add(val);
    });
    return Array.from(set).sort();
  }, [usersList, lang]);

  const availableDesignations = useMemo(() => {
    const set = new Set<string>();
    usersList.forEach((u) => set.add(getUserDesignation(u)));
    return Array.from(set).sort();
  }, [usersList]);

  const availableRegions = useMemo(() => {
    const set = new Set<string>();
    usersList.forEach((u) => set.add(getUserRegion(u)));
    return Array.from(set).sort();
  }, [usersList]);

  const availableOrgDistricts = useMemo(() => {
    const set = new Set<string>();
    usersList.forEach((u) => set.add(getUserOrgDistrict(u)));
    return Array.from(set).sort();
  }, [usersList]);

  const availableMandalams = useMemo(() => {
    const set = new Set<string>();
    usersList.forEach((u) => set.add(getUserMandalam(u)));
    return Array.from(set).sort();
  }, [usersList]);

  const availableAreas = useMemo(() => {
    const set = new Set<string>();
    usersList.forEach((u) => set.add(getUserArea(u)));
    return Array.from(set).sort();
  }, [usersList]);

  const availableBooths = useMemo(() => {
    const set = new Set<string>();
    usersList.forEach((u) => set.add(getUserBooth(u)));
    return Array.from(set).sort();
  }, [usersList]);

  const toggleArrayFilter = (
    current: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    val: string,
  ) => {
    if (current.includes(val)) {
      setter(current.filter((item) => item !== val));
    } else {
      setter([...current, val]);
    }
  };

  const availableDepartmentsList = useMemo(
    () => Array.from(new Set(schemes.map((s) => s.ministry.en))).sort(),
    [],
  );

  const filteredUserSchemeOptions = useMemo(() => {
    return schemes.filter((s) => {
      if (draftUserSchemeDeptFilter !== "all" && s.ministry.en !== draftUserSchemeDeptFilter) return false;
      if (draftUserSchemeCatFilter !== "all" && s.category !== draftUserSchemeCatFilter) return false;
      return true;
    });
  }, [draftUserSchemeDeptFilter, draftUserSchemeCatFilter]);

  const draftUserLocationScoped = useMemo(() => {
    return usersList.filter((u) => {
      if (draftUserOrgDistrictFilter !== "all" && getUserOrgDistrict(u) !== draftUserOrgDistrictFilter) return false;
      return true;
    });
  }, [usersList, draftUserOrgDistrictFilter]);

  const availableWardsForDraftUser = useMemo(() => {
    const set = new Set<string>();
    draftUserLocationScoped.forEach((u) => {
      if (draftUserMandalamFilter !== "all" && getUserMandalam(u) !== draftUserMandalamFilter) return;
      if (draftUserAreaFilter !== "all" && getUserArea(u) !== draftUserAreaFilter) return;
      const w = u.wardEn || u.wardName;
      if (w) set.add(w);
    });
    return Array.from(set).sort();
  }, [draftUserLocationScoped, draftUserMandalamFilter, draftUserAreaFilter]);

  const isNonDefaultUserSort = userSortBy !== "createdAt" || userSortOrder !== "desc";

  const activeFilterCount = [
    userAppStatusFilter !== "all",
    userLocationLevel !== "state",
    userRegionFilter !== "all",
    userOrgDistrictFilter !== "all",
    userMandalamFilter !== "all",
    userAreaFilter !== "all",
    userLocalBodyFilter !== "all",
    userWardFilter !== "all",
    userBoothFilter !== "all",
    userDesignationFilter !== "all",
    userRoleFilter !== "all",
    userAccountStatusFilter !== "all",
    userSelectedUserIds.length > 0,
    userGroupBy !== "none",
    isNonDefaultUserSort,
    userSchemeDeptFilter !== "all",
    userSchemeCatFilter !== "all",
    userSchemeIdFilters.length > 0,
    selectedRoles.length > 0,
    selectedStatuses.length > 0,
    selectedDistricts.length > 0,
    selectedLocalBodies.length > 0,
    selectedDesignations.length > 0,
    selectedRegions.length > 0,
    selectedOrgDistricts.length > 0,
    selectedMandalams.length > 0,
    selectedAreas.length > 0,
    selectedBooths.length > 0,
  ].filter(Boolean).length;

  const isNumericUserSortKey = (key: UserSortKey) =>
    ["applications", "approved", "rejected", "inReview", "pending"].includes(key);

  const openUserFilterDrawer = (tab: UsersFilterTab = "status") => {
    setDraftUserAppStatusFilter(userAppStatusFilter);
    setDraftUserLocationLevel(userLocationLevel);
    setDraftUserRegionFilter(userRegionFilter);
    setDraftUserOrgDistrictFilter(userOrgDistrictFilter);
    setDraftUserMandalamFilter(userMandalamFilter);
    setDraftUserAreaFilter(userAreaFilter);
    setDraftUserLocalBodyFilter(userLocalBodyFilter);
    setDraftUserWardFilter(userWardFilter);
    setDraftUserBoothFilter(userBoothFilter);
    setDraftUserDesignationFilter(userDesignationFilter);
    setDraftUserRoleFilter(userRoleFilter);
    setDraftUserAccountStatusFilter(userAccountStatusFilter);
    setDraftUserSelectedUserIds(userSelectedUserIds);
    setDraftUserGroupBy(userGroupBy);
    setDraftUserSortBy(userSortBy);
    setDraftUserSortOrder(userSortOrder);
    setDraftUserSchemeDeptFilter(userSchemeDeptFilter);
    setDraftUserSchemeCatFilter(userSchemeCatFilter);
    setDraftUserSchemeIdFilters(userSchemeIdFilters);
    setDraftUserManualSortOrderSet(userManualSortOrderSet);
    setUserListSearchOpen(false);
    setUserListSearchQuery("");
    setUserSchemeSearchOpen(false);
    setUserSchemeSearchQuery("");
    setActiveUserFilterTab(tab);
    setIsUserFilterSheetOpen(true);
  };

  const applyUserFilterDrawer = () => {
    const willHaveFilter =
      draftUserAppStatusFilter !== "all" ||
      draftUserLocationLevel !== "state" ||
      draftUserRegionFilter !== "all" ||
      draftUserOrgDistrictFilter !== "all" ||
      draftUserMandalamFilter !== "all" ||
      draftUserAreaFilter !== "all" ||
      draftUserLocalBodyFilter !== "all" ||
      draftUserWardFilter !== "all" ||
      draftUserBoothFilter !== "all" ||
      draftUserDesignationFilter !== "all" ||
      draftUserRoleFilter !== "all" ||
      draftUserAccountStatusFilter !== "all" ||
      draftUserSelectedUserIds.length > 0 ||
      draftUserGroupBy !== "none" ||
      draftUserSchemeDeptFilter !== "all" ||
      draftUserSchemeCatFilter !== "all" ||
      draftUserSchemeIdFilters.length > 0;

    let finalSortOrder = draftUserSortOrder;
    if (!draftUserManualSortOrderSet && isNumericUserSortKey(draftUserSortBy)) {
      finalSortOrder = willHaveFilter ? "desc" : "asc";
    }

    setUserAppStatusFilter(draftUserAppStatusFilter);
    setUserLocationLevel(draftUserLocationLevel);
    setUserRegionFilter(draftUserRegionFilter);
    setUserOrgDistrictFilter(draftUserOrgDistrictFilter);
    setUserMandalamFilter(draftUserMandalamFilter);
    setUserAreaFilter(draftUserAreaFilter);
    setUserLocalBodyFilter(draftUserLocalBodyFilter);
    setUserWardFilter(draftUserWardFilter);
    setUserBoothFilter(draftUserBoothFilter);
    setUserDesignationFilter(draftUserDesignationFilter);
    setUserRoleFilter(draftUserRoleFilter);
    setUserAccountStatusFilter(draftUserAccountStatusFilter);
    setUserSelectedUserIds(draftUserSelectedUserIds);
    setUserGroupBy(draftUserGroupBy);
    setUserSortBy(draftUserSortBy);
    setUserSortOrder(finalSortOrder);
    setUserSchemeDeptFilter(draftUserSchemeDeptFilter);
    setUserSchemeCatFilter(draftUserSchemeCatFilter);
    setUserSchemeIdFilters(draftUserSchemeIdFilters);
    setUserManualSortOrderSet(draftUserManualSortOrderSet);
    setUserPage(1);
    setIsUserFilterSheetOpen(false);
  };

  const resetDraftUserFilters = () => {
    setDraftUserAppStatusFilter("all");
    setDraftUserLocationLevel("state");
    setDraftUserRegionFilter("all");
    setDraftUserOrgDistrictFilter("all");
    setDraftUserMandalamFilter("all");
    setDraftUserAreaFilter("all");
    setDraftUserLocalBodyFilter("all");
    setDraftUserWardFilter("all");
    setDraftUserBoothFilter("all");
    setDraftUserDesignationFilter("all");
    setDraftUserRoleFilter("all");
    setDraftUserAccountStatusFilter("all");
    setDraftUserSelectedUserIds([]);
    setDraftUserGroupBy("none");
    setDraftUserSortBy("createdAt");
    setDraftUserSortOrder("desc");
    setDraftUserSchemeDeptFilter("all");
    setDraftUserSchemeCatFilter("all");
    setDraftUserSchemeIdFilters([]);
    setDraftUserManualSortOrderSet(false);
    setUserListSearchOpen(false);
    setUserListSearchQuery("");
    setUserSchemeSearchOpen(false);
    setUserSchemeSearchQuery("");
  };

  const clearAllUserFilters = () => {
    setUserAppStatusFilter("all");
    setUserLocationLevel("state");
    setUserRegionFilter("all");
    setUserOrgDistrictFilter("all");
    setUserMandalamFilter("all");
    setUserAreaFilter("all");
    setUserLocalBodyFilter("all");
    setUserWardFilter("all");
    setUserBoothFilter("all");
    setUserDesignationFilter("all");
    setUserRoleFilter("all");
    setUserAccountStatusFilter("all");
    setUserSelectedUserIds([]);
    setUserGroupBy("none");
    setUserSortBy("createdAt");
    setUserSortOrder("desc");
    setUserSchemeDeptFilter("all");
    setUserSchemeCatFilter("all");
    setUserSchemeIdFilters([]);
    setUserManualSortOrderSet(false);
    setSelectedRoles([]);
    setSelectedStatuses([]);
    setSelectedDistricts([]);
    setSelectedLocalBodies([]);
    setSelectedDesignations([]);
    setSelectedRegions([]);
    setSelectedOrgDistricts([]);
    setSelectedMandalams([]);
    setSelectedAreas([]);
    setSelectedBooths([]);
    setUserPage(1);
  };

  const commitUsers = (next: ManagedUser[]) => {
    setUsersList(next);
    saveManagedDesktopUsers(next);
  };

  const getUserScheme = (user: ManagedUser, index: number) => {
    const seed = (user.id || user.name).split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return schemes[(seed + index) % schemes.length];
  };

  const filteredUsers = useMemo(() => {
    return usersList.filter((user, idx) => {
      const q = topSearchQuery.trim().toLowerCase();
      if (q) {
        const nameEn = (user.name || "").toLowerCase();
        const nameMl = (user.nameMl || "").toLowerCase();
        const email = (user.email || "").toLowerCase();
        const desEn = (user.designationEn || "").toLowerCase();
        const distEn = (user.districtNameEn || "").toLowerCase();
        const roleName = (user.assignedRole || "").toLowerCase();
        const matchesQ =
          nameEn.includes(q) ||
          nameMl.includes(q) ||
          email.includes(q) ||
          desEn.includes(q) ||
          distEn.includes(q) ||
          roleName.includes(q);
        if (!matchesQ) return false;
      }

      if (userAppStatusFilter !== "all") {
        const metrics = getUserMetrics(user);
        if (userAppStatusFilter === "total" && Number(metrics.applications) <= 0) return false;
        if (userAppStatusFilter === "beneficiary" && Number(metrics.approved) <= 0) return false;
        if (userAppStatusFilter === "rejected" && Number(metrics.rejected) <= 0) return false;
        if (userAppStatusFilter === "review" && Number(metrics.inReview) <= 0) return false;
        if (userAppStatusFilter === "pending" && Number(metrics.pending) <= 0) return false;
      }

      if (userRegionFilter !== "all" && getUserRegion(user) !== userRegionFilter) return false;
      if (userOrgDistrictFilter !== "all" && getUserOrgDistrict(user) !== userOrgDistrictFilter) return false;
      if (userMandalamFilter !== "all" && getUserMandalam(user) !== userMandalamFilter) return false;
      if (userAreaFilter !== "all" && getUserArea(user) !== userAreaFilter) return false;
      if (userLocalBodyFilter !== "all") {
        const userLb =
          lang === "ml"
            ? user.constituencyMl || user.districtNameMl
            : user.constituencyEn || user.districtNameEn;
        if (userLb !== userLocalBodyFilter) return false;
      }
      if (userWardFilter !== "all" && (user.wardEn || user.wardName) !== userWardFilter) return false;
      if (userBoothFilter !== "all" && getUserBooth(user) !== userBoothFilter) return false;

      if (userDesignationFilter !== "all" && getUserDesignation(user) !== userDesignationFilter) return false;
      if (userRoleFilter !== "all" && (user.assignedRole || "Admin") !== userRoleFilter) return false;
      if (userAccountStatusFilter !== "all") {
        const isActive = user.status === "Active" || user.status === "Verified";
        const statusKey = isActive ? "active" : "inactive";
        if (statusKey !== userAccountStatusFilter) return false;
      }

      if (userSelectedUserIds.length > 0 && !userSelectedUserIds.includes(user.id)) return false;

      const userScheme = getUserScheme(user, idx);
      if (userSchemeDeptFilter !== "all" && userScheme.ministry.en !== userSchemeDeptFilter) return false;
      if (userSchemeCatFilter !== "all" && userScheme.category !== userSchemeCatFilter) return false;
      if (userSchemeIdFilters.length > 0 && !userSchemeIdFilters.includes(userScheme.id)) return false;

      if (selectedRoles.length > 0 && !selectedRoles.includes(user.assignedRole || "Admin")) {
        return false;
      }

      if (selectedStatuses.length > 0) {
        const isActive = user.status === "Active" || user.status === "Verified";
        const statusKey = isActive ? "active" : "inactive";
        if (!selectedStatuses.includes(statusKey)) return false;
      }

      if (selectedDistricts.length > 0) {
        const userDist =
          lang === "ml" ? user.districtNameMl || user.districtNameEn : user.districtNameEn;
        if (!selectedDistricts.includes(userDist || "")) return false;
      }

      if (selectedLocalBodies.length > 0) {
        const userLb =
          lang === "ml"
            ? user.constituencyMl || user.districtNameMl
            : user.constituencyEn || user.districtNameEn;
        if (!selectedLocalBodies.includes(userLb || "")) return false;
      }

      if (selectedDesignations.length > 0 && !selectedDesignations.includes(getUserDesignation(user))) {
        return false;
      }

      if (selectedRegions.length > 0 && !selectedRegions.includes(getUserRegion(user))) {
        return false;
      }

      if (selectedOrgDistricts.length > 0 && !selectedOrgDistricts.includes(getUserOrgDistrict(user))) {
        return false;
      }

      if (selectedMandalams.length > 0 && !selectedMandalams.includes(getUserMandalam(user))) {
        return false;
      }

      if (selectedAreas.length > 0 && !selectedAreas.includes(getUserArea(user))) {
        return false;
      }

      if (selectedBooths.length > 0 && !selectedBooths.includes(getUserBooth(user))) {
        return false;
      }

      return true;
    });
  }, [
    usersList,
    topSearchQuery,
    userAppStatusFilter,
    userRegionFilter,
    userOrgDistrictFilter,
    userMandalamFilter,
    userAreaFilter,
    userLocalBodyFilter,
    userWardFilter,
    userBoothFilter,
    userDesignationFilter,
    userRoleFilter,
    userAccountStatusFilter,
    userSelectedUserIds,
    userSchemeDeptFilter,
    userSchemeCatFilter,
    userSchemeIdFilters,
    selectedRoles,
    selectedStatuses,
    selectedDistricts,
    selectedLocalBodies,
    selectedDesignations,
    selectedRegions,
    selectedOrgDistricts,
    selectedMandalams,
    selectedAreas,
    selectedBooths,
    lang,
  ]);

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / 12));
  const sortedUsers = useMemo(() => {
    const collator = new Intl.Collator(lang === "ml" ? "ml" : "en", { sensitivity: "base", numeric: true });
    const hierarchyAliases: Record<string, string> = { district: "organisational district", assembly_constituency: "mandalam", regional: "region", ward: "booth" };
    const hierarchyName = (name: string) => hierarchyAliases[name.trim().toLocaleLowerCase()] || name.trim().toLocaleLowerCase();
    const hierarchy = locationOrgLevels.map((level) => ({ id: hierarchyName(level.name), name: hierarchyName(level.name) }));
    for (const custom of loadCustomOrganisationLevels()) {
      if (hierarchy.some((level) => level.id === custom.id.toLocaleLowerCase() || level.name === custom.name.toLocaleLowerCase())) continue;
      const parent = hierarchy.findIndex((level) => level.id === hierarchyName(custom.under) || level.name === hierarchyName(custom.under));
      if (parent >= 0) hierarchy.splice(parent + 1, 0, { id: custom.id.toLocaleLowerCase(), name: custom.name.toLocaleLowerCase() });
    }
    const getGroupKeyVal = (user: ManagedUser): string => {
      if (userGroupBy === "region") return getUserRegion(user);
      if (userGroupBy === "orgDistrict") return getUserOrgDistrict(user);
      if (userGroupBy === "mandalam") return getUserMandalam(user);
      if (userGroupBy === "area") return getUserArea(user);
      if (userGroupBy === "ward") return user.wardEn || user.wardName || "";
      if (userGroupBy === "orgLevel") return user.orgLevel || "";
      return "";
    };
    const value = (user: ManagedUser): string | number | null => {
      switch (userSortBy) {
        case "name": return (lang === "ml" ? user.nameMl || user.name : user.name)?.trim() || null;
        case "designation": return user.designationEn?.trim() ? userListDesignation(user, lang) : null;
        case "role": return user.assignedRole && !["unassigned", "not assigned"].includes(user.assignedRole.trim().toLowerCase()) ? (user.assignedRole === "Other Specific Role" ? "Specific Role" : user.assignedRole.trim()) : null;
        case "orgLevel": { const level = hierarchyName(user.orgLevel || ""); const index = hierarchy.findIndex((item) => item.id === level || item.name === level); return index < 0 ? null : index; }
        case "region": case "orgDistrict": case "mandalam": case "area": case "localBody": return userLocationValue(user, userSortBy, lang).trim() || null;
        case "ward": { const raw = user.wardNumber ?? (user.wardEn || user.wardName || "").match(/(?:ward\s*)?(\d+)/i)?.[1]; const n = raw == null || String(raw).trim() === "" ? NaN : Number(raw); return Number.isFinite(n) ? n : null; }
        case "status": return user.status ? (user.status === "Active" || user.status === "Verified" ? 0 : 1) : null;
        case "applications": case "approved": case "rejected": case "inReview": case "pending": return Number(getUserMetrics(user)[userSortBy]);
        case "assignment": return user.assignedRole?.trim() && !["unassigned", "not assigned"].includes(user.assignedRole.trim().toLowerCase()) ? 0 : 1;
        case "createdAt": case "updatedAt": { const date = user[userSortBy] || (userSortBy === "createdAt" ? user.joinedDate : undefined); const timestamp = date ? Date.parse(date) : NaN; return Number.isFinite(timestamp) ? timestamp : null; }
      }
    };
    return filteredUsers.map((user, index) => ({ user, index, group: getGroupKeyVal(user), value: value(user) })).sort((a, b) => {
      if (userGroupBy !== "none") {
        const gCmp = collator.compare(a.group, b.group);
        if (gCmp !== 0) return gCmp;
      }
      if (a.value == null || b.value == null) return a.value == null && b.value == null ? a.index - b.index : a.value == null ? 1 : -1;
      const comparison = typeof a.value === "number" && typeof b.value === "number" ? a.value - b.value : collator.compare(String(a.value), String(b.value));
      return (userSortOrder === "asc" ? comparison : -comparison) || a.index - b.index;
    }).map(({ user }) => user);
  }, [filteredUsers, lang, userGroupBy, userSortBy, userSortOrder, locationOrgLevels]);

  const appliedUserFilterChips = useMemo(() => {
    const chips: { id: string; tab: UsersFilterTab; label: string; onRemove: () => void }[] = [];

    const appStatusLabels: Record<UserAppStatusFilter, string> = {
      all: tr("All Statuses", "എല്ലാ നിലകളും"),
      total: tr("Total Applications", "ആകെ അപേക്ഷകൾ"),
      beneficiary: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"),
      rejected: tr("Rejected", "നിരസിച്ചവ"),
      review: tr("In Review", "പരിശോധനയിൽ"),
      pending: tr("Pending", "തീർപ്പുകൽപ്പിക്കാത്തവ"),
    };
    if (userAppStatusFilter !== "all") {
      chips.push({
        id: "status",
        tab: "status",
        label: `${tr("Status", "നില")}: ${appStatusLabels[userAppStatusFilter]}`,
        onRemove: () => setUserAppStatusFilter("all"),
      });
    }

    if (userLocationLevel !== "state") {
      const parts: string[] = [];
      if (userRegionFilter !== "all") parts.push(userRegionFilter);
      if (userOrgDistrictFilter !== "all") parts.push(userOrgDistrictFilter);
      if (userMandalamFilter !== "all") parts.push(userMandalamFilter);
      if (userAreaFilter !== "all") parts.push(userAreaFilter);
      if (userLocalBodyFilter !== "all") parts.push(userLocalBodyFilter);
      if (userWardFilter !== "all") parts.push(userWardFilter);
      if (userBoothFilter !== "all") parts.push(userBoothFilter);
      if (parts.length > 0) {
        chips.push({
          id: "location",
          tab: "location",
          label: `${tr("Location", "സ്ഥലം")}: ${parts.join(" · ")}`,
          onRemove: () => {
            setUserLocationLevel("state");
            setUserRegionFilter("all");
            setUserOrgDistrictFilter("all");
            setUserMandalamFilter("all");
            setUserAreaFilter("all");
            setUserLocalBodyFilter("all");
            setUserWardFilter("all");
            setUserBoothFilter("all");
          },
        });
      }
    }

    if (userDesignationFilter !== "all") {
      chips.push({
        id: "user_desig",
        tab: "users",
        label: `${tr("Designation", "തസ്തിക")}: ${userDesignationFilter}`,
        onRemove: () => setUserDesignationFilter("all"),
      });
    }

    if (userRoleFilter !== "all") {
      chips.push({
        id: "user_role",
        tab: "users",
        label: `${tr("Role", "റോൾ")}: ${userRoleFilter}`,
        onRemove: () => setUserRoleFilter("all"),
      });
    }

    if (userAccountStatusFilter !== "all") {
      chips.push({
        id: "user_status",
        tab: "users",
        label: `${tr("User Status", "ഉപയോക്തൃ നില")}: ${userAccountStatusFilter === "active" ? tr("Active", "സജീവം") : tr("Inactive", "നിഷ്ക്രിയം")}`,
        onRemove: () => setUserAccountStatusFilter("all"),
      });
    }

    if (userSelectedUserIds.length > 0) {
      chips.push({
        id: "user_selected",
        tab: "users",
        label:
          userSelectedUserIds.length === 1
            ? `${tr("User", "ഉപയോക്താവ്")}: ${usersList.find((u) => u.id === userSelectedUserIds[0])?.name || userSelectedUserIds[0]}`
            : `${tr("Users", "ഉപയോക്താക്കൾ")}: ${userSelectedUserIds.length} ${tr("Selected", "തിരഞ്ഞെടുത്തു")}`,
        onRemove: () => setUserSelectedUserIds([]),
      });
    }

    if (userGroupBy !== "none") {
      chips.push({
        id: "group_by",
        tab: "sort",
        label: `${tr("Group By", "ഗ്രൂപ്പ്")}: ${userGroupBy}`,
        onRemove: () => setUserGroupBy("none"),
      });
    }

    if (isNonDefaultUserSort) {
      const opt = USER_SORT_OPTIONS.find((o) => o.key === userSortBy);
      const sortLabel = opt ? tr(opt.en, opt.ml) : userSortBy;
      const orderLabel =
        userSortBy === "name"
          ? userSortOrder === "asc"
            ? tr("A to Z", "A മുതൽ Z")
            : tr("Z to A", "Z മുതൽ A")
          : userSortBy === "createdAt" || userSortBy === "updatedAt"
            ? userSortOrder === "desc"
              ? tr("Newest First", "പുതിയത് ആദ്യം")
              : tr("Oldest First", "പഴയത് ആദ്യം")
          : userSortOrder === "desc"
            ? tr("High to Low", "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്")
            : tr("Low to High", "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്");
      chips.push({
        id: "sort",
        tab: "sort",
        label: `${tr("Sort", "ക്രമീകരണം")}: ${sortLabel} (${orderLabel})`,
        onRemove: () => {
          setUserSortBy("createdAt");
          setUserSortOrder("desc");
          setUserManualSortOrderSet(false);
        },
      });
    }

    if (userSchemeDeptFilter !== "all") {
      chips.push({
        id: "scheme_dept",
        tab: "scheme",
        label: `${tr("Department", "വകുപ്പ്")}: ${userSchemeDeptFilter}`,
        onRemove: () => setUserSchemeDeptFilter("all"),
      });
    }

    if (userSchemeCatFilter !== "all") {
      chips.push({
        id: "scheme_cat",
        tab: "scheme",
        label: `${tr("Category", "വിഭാഗം")}: ${userSchemeCatFilter}`,
        onRemove: () => setUserSchemeCatFilter("all"),
      });
    }

    if (userSchemeIdFilters.length > 0) {
      const labelText =
        userSchemeIdFilters.length === 1
          ? (() => {
              const sObj = schemes.find((s) => s.id === userSchemeIdFilters[0]);
              return sObj ? (lang === "ml" ? sObj.ml : sObj.en) : userSchemeIdFilters[0];
            })()
          : `${userSchemeIdFilters.length} ${tr("schemes", "പദ്ധതികൾ")}`;
      chips.push({
        id: "scheme_id",
        tab: "scheme",
        label: `${tr("Scheme", "പദ്ധതി")}: ${labelText}`,
        onRemove: () => setUserSchemeIdFilters([]),
      });
    }

    return chips;
  }, [
    userAppStatusFilter,
    userLocationLevel,
    userRegionFilter,
    userOrgDistrictFilter,
    userMandalamFilter,
    userAreaFilter,
    userLocalBodyFilter,
    userWardFilter,
    userBoothFilter,
    userDesignationFilter,
    userRoleFilter,
    userAccountStatusFilter,
    userSelectedUserIds,
    userGroupBy,
    isNonDefaultUserSort,
    userSortBy,
    userSortOrder,
    userSchemeDeptFilter,
    userSchemeCatFilter,
    userSchemeIdFilters,
    usersList,
    lang,
  ]);
  const groupOptions: UserGroupKey[] = selectedBooths.length ? ["none"]
    : selectedAreas.length ? ["none", "ward"]
    : selectedMandalams.length ? ["none", "area"]
    : selectedOrgDistricts.length ? ["none", "mandalam"]
    : selectedRegions.length ? ["none", "orgDistrict", "mandalam"]
    : ["none", "region", "orgDistrict", "mandalam"];
  const groupOptionsKey = groupOptions.join(",");
  useEffect(() => {
    if (!groupOptionsKey.split(",").includes(userGroupBy)) {
      setUserGroupBy("none");
      setUserPage(1);
    }
  }, [groupOptionsKey, userGroupBy]);
  const userGroups = useMemo(() => {
    const groups = new Map<string, { label: string; users: ManagedUser[] }>();
    for (const user of sortedUsers) {
      const raw = userGroupBy === "orgLevel" ? (user.orgLevel || "").trim()
        : userGroupBy === "none" ? "" : userGroupBy === "mandalam" ? (user.mandalamEn || getUserMandalam(user)).trim() : userLocationValue(user, userGroupBy, "en").trim();
      const key = raw.toLocaleLowerCase();
      const label = raw ? (userGroupBy === "orgLevel" ? raw : userLocationValue(user, userGroupBy as UserColumn, lang).trim() || raw) : tr("Not Assigned", "നിയോഗിച്ചിട്ടില്ല");
      const group = groups.get(key) || { label, users: [] };
      group.users.push(user);
      groups.set(key, group);
    }
    return Array.from(groups, ([key, group]) => ({ key, ...group })).sort((a, b) => !a.key ? 1 : !b.key ? -1 : a.label.localeCompare(b.label, lang, { numeric: true }));
  }, [sortedUsers, userGroupBy, lang]);
  const paginatedUsers = useMemo(() => {
    const start = (userPage - 1) * 12;
    return sortedUsers.slice(start, start + 12);
  }, [sortedUsers, userPage]);

  // Every accordion starts closed whenever the grouping changes.
  const userGroupSignature = userGroups.map((group) => group.key).join("|");
  useEffect(() => {
    setCollapsedUserGroups(userGroups.map((group) => group.key));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userGroupSignature]);

  const handleExportData = () => {
    if (activeTab === "roles") {
      const headers = "Role ID,Name,Description,Status,Assigned Users,Created At\n";
      const rows = (exportScope === "selected" ? pageRoles.filter((r) => selectedTableRoleIds.includes(r.id)) : pageRoles)
        .map(
          (r) =>
            `"${r.id}","${r.name.replace(/"/g, '""')}","${(r.description || "").replace(/"/g, '""')}","${r.status}",${r.assignedUsers},"${r.createdAt}"`
        )
        .join("\n");
      const blob = new Blob([headers + rows], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "roles_export.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast.success(tr("Roles exported to CSV.", "റോളുകൾ CSV ആയി എക്സ്പോർട്ട് ചെയ്തു."));
    } else {
      const columns = userColumnOrder.filter((key) => key !== "actions" && (exportColumnsMode === "all" || visibleColumns[key]));
      const exportUsers = exportScope === "all" ? usersList : exportScope === "selected" ? usersList.filter((u) => selectedTableUserIds.includes(u.id)) : filteredUsers;
      const definitions = {
        user: { headers: ["User ID", "Name", "Designation"], values: (u: ManagedUser) => [u.id, u.name, u.designationEn] },
        role: { headers: ["Role"], values: (u: ManagedUser) => [u.assignedRole || "Unassigned"] },
        region: { headers: ["Region"], values: (u: ManagedUser) => [userLocationValue(u, "region", lang)] },
        orgDistrict: { headers: ["Organisational District"], values: (u: ManagedUser) => [userLocationValue(u, "orgDistrict", lang)] },
        mandalam: { headers: ["Mandalam"], values: (u: ManagedUser) => [userLocationValue(u, "mandalam", lang)] },
        area: { headers: ["Area"], values: (u: ManagedUser) => [userLocationValue(u, "area", lang)] },
        localBody: { headers: ["Local Body"], values: (u: ManagedUser) => [userLocationValue(u, "localBody", lang)] },
        ward: { headers: ["Ward"], values: (u: ManagedUser) => [userLocationValue(u, "ward", lang)] },
        contact: { headers: ["Mobile"], values: (u: ManagedUser) => [u.mobile] },
        status: { headers: ["Status"], values: (u: ManagedUser) => [u.status] },
        actions: { headers: [], values: (_u: ManagedUser): string[] => [] },
      };
      const csvCell = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
      const headers = columns.flatMap((key) => definitions[key].headers).map(csvCell).join(",");
      const rows = exportUsers.map((u) => columns.flatMap((key) => definitions[key].values(u)).map(csvCell).join(","));
      const blob = new Blob([[headers, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "users_export.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast.success(tr("Users exported to CSV.", "ഉപയോക്താക്കൾ CSV ആയി എക്സ്പോർട്ട് ചെയ്തു."));
    }
  };

  const handleImportData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".csv,.json";
    input.onchange = () => {
      toast.success(
        tr(
          `${activeTab === "roles" ? "Roles" : "Users"} imported successfully.`,
          `${activeTab === "roles" ? "റോളുകൾ" : "ഉപയോക്താക്കൾ"} വിജയകരമായി ഇമ്പോർട്ട് ചെയ്തു.`
        )
      );
    };
    input.click();
  };

  const openCreateUser = () => {
    void navigate({ to: "/admin/settings/new-user", search: { editUserId: undefined } });
  };

  const openEditUser = (user: ManagedUser) => {
    void navigate({ to: "/admin/settings/new-user", search: { editUserId: user.id } });
  };

  const handleSaveUser = () => {
    if (!userForm.name.trim()) {
      toast.error(tr("User name is required.", "ഉപയോക്താവിന്റെ പേര് നിർബന്ധമാണ്."));
      return;
    }
    const now = new Date().toISOString().split("T")[0];
    if (editingUser) {
      const updated = usersList.map((u) =>
        u.id === editingUser.id
          ? {
              ...u,
              name: userForm.name.trim(),
              designationEn: userForm.designationEn.trim(),
              mobile: userForm.mobile.trim(),
              email: userForm.email.trim(),
              districtNameEn: userForm.districtNameEn,
              assignedRole: userForm.assignedRole,
              status: userForm.status,
            }
          : u,
      );
      commitUsers(updated);
      toast.success(tr("User updated successfully.", "ഉപയോക്താവ് വിജയകരമായി അപ്‌ഡേറ്റ് ചെയ്തു."));
    } else {
      const newUser: ManagedUser = {
        id: `USR-${Date.now()}`,
        name: userForm.name.trim(),
        nameMl: userForm.name.trim(),
        category: "bjp_member",
        categoryLabelEn: "BJP Member",
        categoryLabelMl: "ബി.ജെ.പി അംഗം",
        designationEn: userForm.designationEn.trim() || "Party Member",
        designationMl: userForm.designationEn.trim() || "പാർട്ടി അംഗം",
        mobile: userForm.mobile.trim() || "9447000000",
        email: userForm.email.trim() || "user@bjpkerala.org",
        districtId: "tvm",
        districtNameEn: userForm.districtNameEn,
        districtNameMl: userForm.districtNameEn,
        constituencyEn: userForm.districtNameEn,
        constituencyMl: userForm.districtNameEn,
        status: userForm.status,
        joinedDate: now,
        assignedRole: userForm.assignedRole,
      };
      commitUsers([newUser, ...usersList]);
      toast.success(tr("User created successfully.", "ഉപയോക്താവിനെ വിജയകരമായി സൃഷ്ടിച്ചു."));
    }
    setUserEditorOpen(false);
  };

  const handleDeleteUser = (user: ManagedUser) => {
    const confirmed = window.confirm(
      lang === "ml"
        ? `"${user.name}" എന്ന ഉപയോക്താവിനെ നീക്കം ചെയ്യണോ?`
        : `Are you sure you want to delete user "${user.name}"?`,
    );
    if (!confirmed) return;
    commitUsers(usersList.filter((u) => u.id !== user.id));
    toast.success(tr("User deleted successfully.", "ഉപയോക്താവ് വിജയകരമായി നീക്കം ചെയ്തു."));
  };

  const handleToggleUserStatus = (user: ManagedUser) => {
    const nextStatus: "Active" | "Inactive" = user.status === "Active" || user.status === "Verified" ? "Inactive" : "Active";
    const updated: ManagedUser[] = usersList.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u));
    commitUsers(updated);
    toast.success(
      nextStatus === "Inactive"
        ? tr("User status set to Inactive.", "ഉപയോക്താവ് നിർജ്ജീവമാക്കി.")
        : tr("User status set to Active.", "ഉപയോക്താവ് വീണ്ടും സജീവമാക്കി."),
    );
  };

  const handleAssignUserRole = (user: ManagedUser, roleName: string) => {
    const updated: ManagedUser[] = usersList.map((u) => (u.id === user.id ? { ...u, assignedRole: roleName } : u));
    commitUsers(updated);
    toast.success(
      tr(
        `Assigned role "${roleName}" to ${user.name}.`,
        `"${roleName}" റോൾ ${user.name}-ന് നൽകി.`,
      ),
    );
    setUserAssignTarget(null);
  };

  // Desktop only: hide page scrollbar indicator when mounted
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

  // Ensure the three built-in roles used by this page exist and stay ordered.
  useEffect(() => {
    const deleted = new Set(loadDeletedManagedRoleIds());
    const source =
      roles.find((role) => role.id === rolesPageAdminRoleId) ??
      roles.find((role) => role.id === rolesPageSubAdminRoleId);
    if (!source) return;

    const now = new Date().toISOString();
    const next = [...roles];
    let changed = false;

    if (
      !next.some((role) => role.id === rolesPageSubAdminRoleId) &&
      !deleted.has(rolesPageSubAdminRoleId)
    ) {
      next.push({
        ...source,
        id: rolesPageSubAdminRoleId,
        name: "Sub Admin",
        description: "Supports statewide administration and delegated access.",
        administrativePermissions: source.administrativePermissions.filter(
          (permission) => permission !== "delegate_access",
        ),
        status: "Active",
        system: true,
        presetId: undefined,
        assignedUsers: 0,
        assignedWorkerIds: [],
        createdAt: now,
        updatedAt: now,
      });
      changed = true;
    }

    const supportSource = next.find((role) => role.id === rolesPageSubAdminRoleId) ?? source;
    if (!next.some((role) => role.id === supportAdminRoleId) && !deleted.has(supportAdminRoleId)) {
      next.push({
        ...supportSource,
        id: supportAdminRoleId,
        name: "Support Admin",
        description: "Handles citizen requests, support cases and follow-ups.",
        administrativePermissions: [],
        status: "Active",
        system: true,
        presetId: undefined,
        assignedUsers: 0,
        assignedWorkerIds: [],
        createdAt: now,
        updatedAt: now,
      });
      changed = true;
    }

    if (changed) {
      setRoles(next);
      saveManagedRoles(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pageRoles = useMemo(() => {
    const byId = new Map(roles.map((role) => [role.id, role]));
    const builtIn = [
      byId.get(rolesPageAdminRoleId),
      byId.get(rolesPageSubAdminRoleId),
      byId.get(supportAdminRoleId),
    ].filter((role): role is ManagedRole => Boolean(role));
    const customRoles = roles.filter((role) => !role.system);
    const seen = new Set(builtIn.map((role) => role.id));
    return [...builtIn, ...customRoles.filter((role) => !seen.has(role.id))];
  }, [roles]);

  const displayRoleName = (role: ManagedRole) => {
    if (role.id === rolesPageAdminRoleId) return "Admin";
    if (role.id === rolesPageSubAdminRoleId) return "Sub Admin";
    if (role.id === supportAdminRoleId) return "Support Admin";
    return role.name;
  };

  const displayedRoles = useMemo(() => {
    const q = topSearchQuery.trim().toLowerCase();
    if (!q) return pageRoles;
    return pageRoles.filter((role) => {
      const name = displayRoleName(role).toLowerCase();
      const rawName = (role.name || "").toLowerCase();
      const desc = (role.description || "").toLowerCase();
      return name.includes(q) || rawName.includes(q) || desc.includes(q);
    });
  }, [pageRoles, topSearchQuery]);

  const totalRolePages = Math.max(1, Math.ceil(displayedRoles.length / 12));
  const paginatedRoles = useMemo(() => {
    const start = (rolePage - 1) * 12;
    return displayedRoles.slice(start, start + 12);
  }, [displayedRoles, rolePage]);

  const editingRole = roles.find((role) => role.id === editingId) || null;
  const affectedUsers = editingRole?.assignedUsers || 0;

  const stats = useMemo(() => {
    const active = roles.filter((role) => role.status === "Active").length;
    const custom = roles.filter((role) => !role.system).length;
    const assigned = roles.reduce((total, role) => total + role.assignedUsers, 0);
    return { total: roles.length, active, custom, assigned };
  }, [roles]);

  const commitRoles = (nextRoles: ManagedRole[]) => {
    setRoles(nextRoles);
    saveManagedRoles(nextRoles);
  };

  const importRecords = async () => {
    if (!importFile || importBusy) return;
    setImportBusy(true);
    try {
      if (importFile.size > 10 * 1024 * 1024) throw new Error("File exceeds 10 MB.");
      const data = parseTransferCsv(await importFile.text());
      if (data.length < 2) throw new Error("The CSV must contain a header and at least one record.");
      const headers = data[0].map((h) => h.trim().toLowerCase());
      if (new Set(headers).size !== headers.length) throw new Error("Duplicate CSV column names are not allowed.");
      const required = activeTab === "roles" ? ["name"] : ["name", "mobile"];
      if (required.some((name) => !headers.includes(name))) throw new Error(`Required columns: ${required.join(", ")}.`);
      const read = (row: string[], key: string) => (row[headers.indexOf(key)] ?? "").trim();
      let added = 0; let updated = 0; let skipped = 0;
      const now = new Date().toISOString();
      if (activeTab === "roles") {
        const next = [...roles];
        data.slice(1).forEach((row, index) => {
          const name = read(row, "name"); const id = read(row, "role id"); const status = read(row, "status") || "Active";
          if (!name || !["Active", "Inactive"].includes(status)) throw new Error(`Row ${index + 2}: provide a name and status Active or Inactive.`);
          const match = next.findIndex((r) => (id && r.id.toLowerCase() === id.toLowerCase()) || r.name.toLowerCase() === name.toLowerCase());
          if (match >= 0) {
            if (importDuplicateMode === "skip") { skipped++; return; }
            if (next[match].system) throw new Error(`Row ${index + 2}: built-in roles cannot be updated by import.`);
            next[match] = { ...next[match], name, description: read(row, "description"), status: status as ManagedRoleStatus, updatedAt: now }; updated++;
          } else {
            next.push({ id: createRoleId(), name, description: read(row, "description"), assignmentLevels: [], permissions: [], administrativePermissions: [], status: status as ManagedRoleStatus, system: false, assignedUsers: 0, createdAt: now, updatedAt: now }); added++;
          }
        });
        window.localStorage.setItem(managedRoleStorageKey, JSON.stringify(next));
        setRoles(next);
      } else {
        const next = [...usersList];
        data.slice(1).forEach((row, index) => {
          const name = read(row, "name"); const mobile = read(row, "mobile"); const id = read(row, "user id"); const status = read(row, "status") || "Active";
          if (!name || !/^\d{10}$/.test(mobile) || !["Active", "Inactive"].includes(status)) throw new Error(`Row ${index + 2}: provide a name, 10-digit mobile and status Active or Inactive.`);
          if (["rajeev chandrasekhar", "muraleedharan", "suresh gopi"].some((excluded) => name.toLowerCase().includes(excluded))) throw new Error(`Row ${index + 2}: this name cannot be stored in the desktop user list.`);
          const match = next.findIndex((u) => (id && u.id.toLowerCase() === id.toLowerCase()) || u.mobile === mobile);
          const district = read(row, "district"); const area = read(row, "local body"); const designation = read(row, "designation");
          if (match >= 0) {
            if (importDuplicateMode === "skip") { skipped++; return; }
            next[match] = { ...next[match], name, nameMl: name, mobile, designationEn: designation, districtNameEn: district, constituencyEn: area, status: status as ManagedUser["status"] }; updated++;
          } else {
            next.push({ id: crypto.randomUUID(), name, nameMl: name, category: "bjp_member", categoryLabelEn: "BJP Member", categoryLabelMl: "ബി.ജെ.പി അംഗം", designationEn: designation, designationMl: designation, mobile, email: "", districtId: "", districtNameEn: district, districtNameMl: district, constituencyEn: area, constituencyMl: area, status: status as ManagedUser["status"], joinedDate: now.slice(0, 10), assignedRole: "Unassigned" }); added++;
          }
        });
        window.localStorage.setItem(MANAGED_USERS_KEY, JSON.stringify(next));
        setUsersList(next);
      }
      setTransferDialog(null); setImportFile(null);
      toast.success(`Import complete: ${added} added, ${updated} updated, ${skipped} skipped.`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to import the file."); }
    finally { setImportBusy(false); }
  };

  const levelLabel = (level: AssignmentLevel) => {
    const option = assignmentLevels.find((item) => item.id === level);
    return option ? (lang === "ml" ? option.ml : option.en) : level;
  };

  const openCreate = () => {
    setEditingId(null);
    setDraft(emptyRoleDraft);
    setErrors({});
    setExpandedModules({
      schemes: true,
      party_workers: true,
      applications: true,
      help_desk: true,
      applicant_profile: true,
      roles: true,
      designations: true,
    });
    setEditorOpen(true);
  };

  const openEdit = (role: ManagedRole) => {
    const isPageBuiltIn =
      role.id === rolesPageAdminRoleId ||
      role.id === rolesPageSubAdminRoleId ||
      role.id === supportAdminRoleId;
    if (role.system && !isPageBuiltIn) return;
    void navigate({
      to: "/admin/settings/new-role",
      search: { editRoleId: role.id },
    });
  };

  const openDuplicate = (role: ManagedRole) => {
    setViewRole(null);
    setEditingId(null);
    setDraft(draftFromRole(role, nextRoleCopyName(role.name, roles)));
    setErrors({});
    setExpandedModules({
      schemes: true,
      party_workers: true,
      applications: true,
      help_desk: true,
      applicant_profile: true,
      roles: true,
      designations: true,
    });
    setEditorOpen(true);
  };

  const handleDeleteRole = (role: ManagedRole) => {
    const isPageBuiltIn =
      role.id === rolesPageAdminRoleId ||
      role.id === rolesPageSubAdminRoleId ||
      role.id === supportAdminRoleId;
    if (role.system && !isPageBuiltIn) {
      toast.error(
        tr(
          "Built-in system roles are protected and cannot be deleted.",
          "ബിൽറ്റ്-ഇൻ സിസ്റ്റം റോളുകൾ സംരക്ഷിതമാണ്, ഡിലീറ്റ് ചെയ്യാൻ കഴിയില്ല.",
        ),
      );
      return;
    }
    const confirmed = window.confirm(
      lang === "ml"
        ? `"${role.name}" എന്ന റോൾ ശാശ്വതമായി നീക്കം ചെയ്യണോ?`
        : `Are you sure you want to delete "${role.name}" permanently?`,
    );
    if (!confirmed) return;
    if (role.system) markManagedRoleDeleted(role.id);
    commitRoles(roles.filter((r) => r.id !== role.id));
    toast.success(tr("Role deleted successfully.", "റോൾ വിജയകരമായി നീക്കം ചെയ്തു."));
  };

  const handleSaveAssignment = (roleId: string, assignedCount: number) => {
    const updatedRoles = roles.map((r) =>
      r.id === roleId
        ? { ...r, assignedUsers: assignedCount, updatedAt: new Date().toISOString() }
        : r,
    );
    commitRoles(updatedRoles);
    toast.success(
      tr(
        `Role assignment updated (${assignedCount} users assigned).`,
        `റോൾ അസൈൻമെന്റ് അപ്‌ഡേറ്റ് ചെയ്തു (${assignedCount} ഉപയോക്താക്കളെ അസൈൻ ചെയ്തു).`,
      ),
    );
  };

  const saveRole = () => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = draft.name.trim();
    if (!trimmedName) {
      nextErrors.name = tr("Role name is required.", "റോൾ നാമം നിർബന്ധമാണ്.");
    } else if (
      roles.some(
        (role) =>
          role.id !== editingId && role.name.trim().toLowerCase() === trimmedName.toLowerCase(),
      )
    ) {
      nextErrors.name = tr(
        "A role with this name already exists.",
        "ഈ പേരിലുള്ള റോൾ ഇതിനകം നിലവിലുണ്ട്.",
      );
    }
    if (draft.assignmentLevels.length === 0) {
      nextErrors.levels = tr(
        "Select at least one allowed assignment level.",
        "കുറഞ്ഞത് ഒരു അനുവദനീയ അസൈൻമെന്റ് ലെവൽ തിരഞ്ഞെടുക്കുക.",
      );
    }
    if (draft.permissions.length === 0) {
      nextErrors.permissions = tr(
        "Select at least one module permission.",
        "കുറഞ്ഞത് ഒരു മൊഡ്യൂൾ അനുമതി തിരഞ്ഞെടുക്കുക.",
      );
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const now = new Date().toISOString();
    if (editingRole) {
      const updated: ManagedRole = {
        ...editingRole,
        name: trimmedName,
        description: draft.description.trim(),
        assignmentLevels: [...draft.assignmentLevels],
        permissions: [...draft.permissions],
        administrativePermissions: [...draft.administrativePermissions],
        dataAccess: cloneRoleDataAccess(draft.dataAccess),
        status: draft.status,
        updatedAt: now,
      };
      commitRoles(roles.map((role) => (role.id === updated.id ? updated : role)));
      toast.success(
        affectedUsers > 0
          ? tr(
              `Role updated for ${affectedUsers.toLocaleString("en-IN")} affected users.`,
              `ബാധകമായ ${affectedUsers.toLocaleString("en-IN")} ഉപയോക്താക്കൾക്ക് റോൾ അപ്‌ഡേറ്റ് ചെയ്തു.`,
            )
          : tr("Role updated.", "റോൾ അപ്‌ഡേറ്റ് ചെയ്തു."),
      );
    } else {
      const created: ManagedRole = {
        id: createRoleId(),
        name: trimmedName,
        description: draft.description.trim(),
        assignmentLevels: [...draft.assignmentLevels],
        permissions: [...draft.permissions],
        administrativePermissions: [...draft.administrativePermissions],
        dataAccess: cloneRoleDataAccess(draft.dataAccess),
        status: draft.status,
        system: false,
        assignedUsers: 0,
        createdAt: now,
        updatedAt: now,
      };
      commitRoles([created, ...roles]);
      toast.success(tr("Custom role created.", "കസ്റ്റം റോൾ സൃഷ്ടിച്ചു."));
    }
    setEditorOpen(false);
    setEditingId(null);
  };

  const openStatusDialog = (role: ManagedRole) => {
    if (role.system) return;
    setReviewAcknowledged(false);
    setStatusTarget(role);
  };

  const confirmStatusChange = () => {
    if (!statusTarget) return;
    const nextStatus: ManagedRoleStatus = statusTarget.status === "Active" ? "Inactive" : "Active";
    const updated: ManagedRole = {
      ...statusTarget,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    commitRoles(roles.map((role) => (role.id === updated.id ? updated : role)));
    toast.success(
      nextStatus === "Inactive"
        ? tr(
            "Role deactivated. New assignments are blocked.",
            "റോൾ നിർജ്ജീവമാക്കി. പുതിയ അസൈൻമെന്റുകൾ തടയപ്പെട്ടു.",
          )
        : tr("Role reactivated.", "റോൾ വീണ്ടും സജീവമാക്കി."),
    );
    setStatusTarget(null);
  };

  return (
    <div className="space-y-4 [font-family:'Instrument_Sans',sans-serif]">
      <Dialog open={transferDialog !== null} onOpenChange={(open) => { if (!open) setTransferDialog(null); }}>
        <DialogContent className="bg-white text-slate-900 dark:bg-white dark:text-slate-900 [&>button]:rounded-full [&>button]:bg-slate-200 [&>button]:p-2 [&>button]:text-slate-700 [&>button]:opacity-100 [&>button]:hover:bg-slate-300">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-bold">{transferDialog === "export" ? <Download className="h-4 w-4 text-orange-500" /> : <Upload className="h-4 w-4 text-orange-500" />}{transferDialog === "export" ? tr("Export", "എക്സ്പോർട്ട്") : tr("Import", "ഇമ്പോർട്ട്")} {activeTab === "roles" ? tr("Roles", "റോളുകൾ") : tr("Users", "ഉപയോക്താക്കൾ")}</DialogTitle>
            <DialogDescription className={cn("text-slate-600", transferDialog === "export" && activeTab === "users" && "sr-only")}>
              {transferDialog === "export" ? tr("Download records as a CSV file.", "രേഖകൾ CSV ഫയലായി ഡൗൺലോഡ് ചെയ്യുക.") : tr("Upload a CSV file to import records. New roles have no permissions and new users are unassigned.", "രേഖകൾ ഇമ്പോർട്ട് ചെയ്യാൻ CSV ഫയൽ അപ്‌ലോഡ് ചെയ്യുക. പുതിയ റോളുകൾക്ക് അനുമതികൾ ഉണ്ടാകില്ല; പുതിയ ഉപയോക്താക്കൾക്ക് റോൾ നൽകിയിട്ടുണ്ടാകില്ല.")}
            </DialogDescription>
          </DialogHeader>
          {transferDialog === "export" && activeTab === "roles" && (
            <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <legend className="sr-only">{tr("Export Scope", "എക്സ്പോർട്ട് പരിധി")}</legend>
              <span className="font-semibold">{tr("Export Scope", "എക്സ്പോർട്ട് പരിധി")}</span>
              <label className="inline-flex items-center gap-2"><input type="radio" name="export-scope" checked={exportScope === "all"} onChange={() => setExportScope("all")} />{tr("All", "എല്ലാം")}</label>
              <label className="inline-flex items-center gap-2"><input type="radio" name="export-scope" checked={exportScope === "selected"} onChange={() => setExportScope("selected")} disabled={(activeTab === "roles" ? selectedTableRoleIds : selectedTableUserIds).length === 0} />{tr("Selected", "തിരഞ്ഞെടുത്തവ")}</label>
            </fieldset>
          )}
          {transferDialog === "export" && activeTab === "users" && (
            <div className="space-y-4 py-1 text-xs">
              <div><p className="mb-1.5 font-semibold">{tr("Export Scope", "എക്സ്പോർട്ട് പരിധി")}</p>
                <div className={cn("grid gap-2", selectedTableUserIds.length ? "grid-cols-3" : "grid-cols-2")}>
                  {([{ id: "filtered", label: tr("Current Filtered", "ഫിൽട്ടർ ചെയ്തവ"), count: filteredUsers.length }, { id: "all", label: tr("All Users", "എല്ലാ ഉപയോക്താക്കളും"), count: usersList.length }, ...(selectedTableUserIds.length ? [{ id: "selected", label: tr("Selected", "തിരഞ്ഞെടുത്തവ"), count: selectedTableUserIds.length }] : [])]).map((option) => <button key={option.id} type="button" onClick={() => setExportScope(option.id as "filtered" | "all" | "selected")} className={cn("flex items-center justify-between gap-2 rounded-lg border px-3 py-2 font-semibold", exportScope === option.id ? "border-orange-500 bg-orange-50 text-orange-700" : "border-slate-200 bg-white text-slate-900")}>{option.label}<span>{option.count}</span></button>)}
                </div>
              </div>
              <div><p className="mb-1.5 font-semibold">{tr("File Format", "ഫയൽ ഫോർമാറ്റ്")}</p><div className="grid grid-cols-3 gap-2"><button type="button" className="rounded-lg border border-orange-500 bg-orange-50 px-3 py-2 font-semibold text-orange-700">CSV (.csv)</button><button type="button" disabled title="Excel export is not available" className="rounded-lg border border-slate-200 px-3 py-2 text-slate-400">Excel (.xlsx)</button><button type="button" disabled title="PDF export is not available" className="rounded-lg border border-slate-200 px-3 py-2 text-slate-400">PDF (.pdf)</button></div></div>
              <div><p className="mb-1.5 font-semibold">{tr("Columns", "കോളങ്ങൾ")}</p><div className="grid grid-cols-2 gap-2">{(["visible", "all"] as const).map((mode) => <button key={mode} type="button" onClick={() => setExportColumnsMode(mode)} className={cn("rounded-lg border px-3 py-2 text-left font-semibold", exportColumnsMode === mode ? "border-orange-500 bg-orange-50 text-orange-700" : "border-slate-200 bg-white text-slate-900")}>{mode === "visible" ? tr("Visible Columns Only", "ദൃശ്യമായ കോളങ്ങൾ മാത്രം") : tr("All Columns", "എല്ലാ കോളങ്ങളും")}</button>)}</div></div>
            </div>
          )}
          {transferDialog === "import" && (
            <div className="space-y-3 text-xs">
              <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-orange-400">
                <Upload className="h-5 w-5 text-orange-500" />
                <span className="font-bold">{importFile ? importFile.name : tr("Click to choose a file", "ഫയൽ തിരഞ്ഞെടുക്കാൻ ക്ലിക്ക് ചെയ്യുക")}</span>
                <span className="text-slate-500">CSV (Max 10 MB)</span>
                <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => setImportFile(e.target.files?.[0] ?? null)} />
              </label>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <span>{tr("Need the column format?", "കോളം ഫോർമാറ്റ് ആവശ്യമുണ്ടോ?")}</span>
                <button type="button" className="font-bold text-orange-600 hover:underline" onClick={() => {
                  const csv = activeTab === "roles" ? "Role ID,Name,Description,Status\n,Example Role,Example description,Active\n" : "User ID,Name,Designation,Local Body,District,Mobile,Status\n,Example User,Member,Example Area,Example District,9876543210,Active\n";
                  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
                  const link = document.createElement("a"); link.href = url; link.download = `${activeTab}_import_template.csv`; link.click(); URL.revokeObjectURL(url);
                }}>{tr("Download CSV Template", "CSV ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്യുക")}</button>
              </div>
              <div><p className="mb-1.5 font-semibold">{tr("Duplicate Handling", "ഡ്യൂപ്ലിക്കേറ്റ് രേഖകൾ")}</p>
                <div className="grid grid-cols-2 gap-2">{(["skip", "update"] as const).map((mode) => <button key={mode} type="button" onClick={() => setImportDuplicateMode(mode)} className={cn("rounded-lg border px-3 py-2 text-left font-semibold", importDuplicateMode === mode ? "border-orange-500 bg-orange-50 text-orange-700" : "border-slate-200 bg-white text-slate-700")}>{mode === "skip" ? tr("Skip Duplicates", "ഡ്യൂപ്ലിക്കേറ്റുകൾ ഒഴിവാക്കുക") : tr("Update Existing", "നിലവിലുള്ളവ അപ്‌ഡേറ്റ് ചെയ്യുക")}</button>)}</div>
                <p className="mt-2 text-slate-500">{tr("Duplicates match by ID or", "ഡ്യൂപ്ലിക്കേറ്റുകൾ ID അല്ലെങ്കിൽ")} {activeTab === "roles" ? tr("role name.", "റോളിന്റെ പേര് പ്രകാരം കണ്ടെത്തുന്നു.") : tr("mobile number. Existing user roles are preserved.", "മൊബൈൽ നമ്പർ പ്രകാരം കണ്ടെത്തുന്നു. നിലവിലുള്ള റോളുകൾ നിലനിർത്തും.")}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setTransferDialog(null)}>{tr("Cancel", "റദ്ദാക്കുക")}</Button>
            {transferDialog === "export" && <Button type="button" onClick={() => { handleExportData(); setTransferDialog(null); }}>{tr("Export", "എക്സ്പോർട്ട്")}</Button>}
            {transferDialog === "import" && <Button type="button" disabled={!importFile || importBusy} onClick={importRecords}><Upload className="mr-1.5 h-4 w-4" />{tr("Import", "ഇമ്പോർട്ട്")}</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className={cn("overflow-hidden rounded-2xl border border-border bg-card shadow-xs", (activeTab === "roles" || activeTab === "users" || activeTab === "designations") && "md:space-y-2.5 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:shadow-none")}>
        <div className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/80 px-4 py-2 sm:px-5", (activeTab === "roles" || activeTab === "users" || activeTab === "designations") && "md:rounded-none md:border-0 md:bg-transparent md:px-0 md:py-0 md:shadow-none dark:md:shadow-none")}>
          {activeTab === "location" ? (
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <h2 className="text-sm font-extrabold text-foreground px-1">
                {tr("Location Management", "സ്ഥല നിർവ്വഹണം")}
              </h2>
              <div className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/20 p-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setLocationViewMode("list")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer",
                    locationViewMode === "list"
                      ? "bg-primary text-primary-foreground font-extrabold shadow-2xs"
                      : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  )}
                >
                  <ListFilter className="h-3.5 w-3.5" />
                  <span>{tr("List View", "ലിസ്റ്റ് കാഴ്ച")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLocationViewMode("chart")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer",
                    locationViewMode === "chart"
                      ? "bg-primary text-primary-foreground font-extrabold shadow-2xs"
                      : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  )}
                >
                  <Network className="h-3.5 w-3.5" />
                  <span>{tr("Organisational Chart", "സംഘടനാ ചാർട്ട്")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLocationViewMode("user-chart")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer",
                    locationViewMode === "user-chart"
                      ? "bg-primary text-primary-foreground font-extrabold shadow-2xs"
                      : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  )}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>{tr("User Chart", "യൂസർ ചാർട്ട്")}</span>
                </button>
              </div>
            </div>
          ) : activeTab === "designations" ? (
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-sm font-extrabold text-foreground px-1">
                {tr(`Designations (${designationsList.length})`, `തസ്തികകൾ (${designationsList.length})`)}
              </h2>

              {selectedDesignationIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 bg-white dark:bg-card border border-border/80 rounded-full px-3 py-1 text-xs shadow-2xs animate-in fade-in transition-all">
                  <span className="font-extrabold text-foreground text-[11px]">
                    {tr(
                      `${selectedDesignationIds.length}/${filteredDesignations.length} selected`,
                      `${selectedDesignationIds.length}/${filteredDesignations.length} തിരഞ്ഞെടുത്തു`,
                    )}
                  </span>
                  <div className="h-3.5 w-px bg-border mx-0.5" />
                  <button
                    type="button"
                    onClick={handleBulkEnableDesignations}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer transition-colors"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{tr("Enable", "സജീവമാക്കുക")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkDisableDesignations}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-100 cursor-pointer transition-colors"
                  >
                    <X className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    <span>{tr("Disable", "നിർജ്ജീവമാക്കുക")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkDeleteDesignations}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                    <span>{tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 md:min-w-0 md:flex-1 md:flex-nowrap md:overflow-x-auto md:desktop-hide-scrollbar">
              <div className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border/80 bg-white dark:bg-card p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("roles")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                    activeTab === "roles"
                      ? "border-orange-300 dark:border-orange-400 bg-[#FF6900] text-white font-extrabold shadow-2xs"
                      : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {tr(`Roles (${pageRoles.length})`, `റോളുകൾ (${pageRoles.length})`)}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("users")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                    activeTab === "users"
                      ? "border-orange-300 dark:border-orange-400 bg-[#FF6900] text-white font-extrabold shadow-2xs"
                      : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  {tr(`Users (${usersList.length})`, `ഉപയോക്താക്കൾ (${usersList.length})`)}
                </button>
              </div>

              {activeTab === "roles" && selectedTableRoleIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 bg-white dark:bg-card border border-border/80 rounded-full px-3 py-1 text-xs shadow-2xs animate-in fade-in transition-all">
                  <span className="font-extrabold text-foreground text-[11px]">
                    {tr(
                      `${selectedTableRoleIds.length}/${displayedRoles.length} selected`,
                      `${selectedTableRoleIds.length}/${displayedRoles.length} തിരഞ്ഞെടുത്തു`,
                    )}
                  </span>
                  <div className="h-3.5 w-px bg-border mx-0.5" />
                  <button
                    type="button"
                    onClick={handleBulkEnableRoles}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer transition-colors"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{tr("Enable", "സജീവമാക്കുക")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkDisableRoles}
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
                          ? `തിരഞ്ഞെടുത്ത ${selectedTableRoleIds.length} റോളുകൾ എക്സ്പോർട്ട് ചെയ്തു`
                          : `Exported ${selectedTableRoleIds.length} role(s)`,
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                    <span>{tr("Export", "എക്സ്പോർട്ട്")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkDeleteRoles}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                    <span>{tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}</span>
                  </button>
                </div>
              )}

              {activeTab === "users" && selectedTableUserIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 bg-white dark:bg-card border border-border/80 rounded-full px-3 py-1 text-xs shadow-2xs animate-in fade-in transition-all md:flex-nowrap md:shrink-0 md:whitespace-nowrap">
                  <span className="font-extrabold text-foreground text-[11px]">
                    {tr(
                      `${selectedTableUserIds.length}/${filteredUsers.length} selected`,
                      `${selectedTableUserIds.length}/${filteredUsers.length} തിരഞ്ഞെടുത്തു`,
                    )}
                  </span>
                  <div className="h-3.5 w-px bg-border mx-0.5" />
                  <button
                    type="button"
                    onClick={handleActionAssignRole}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <UserPlus className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                    <span>{tr("Assign Role", "റോൾ നൽകുക")}</span>
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        disabled={selectedTableUserIds.length === 0}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                        <span>
                          {selectedTableUserIds.length > 1
                            ? tr("Status", "നില")
                            : tr("Change Status", "നില മാറ്റുക")}
                        </span>
                        <ChevronDown className="h-3 w-3 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-40 text-xs font-semibold">
                      <DropdownMenuItem
                        onClick={() => setStatusChangeTarget("Active")}
                        className="gap-2 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {tr("Active", "സജീവം")}
                        </span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setStatusChangeTarget("Inactive")}
                        className="gap-2 cursor-pointer"
                      >
                        <CircleMinus className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                        <span className="font-bold text-rose-700 dark:text-rose-400">
                          {tr("Inactive", "നിർജ്ജീവം")}
                        </span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <button
                    type="button"
                    onClick={() =>
                      toast.success(
                        lang === "ml"
                          ? `തിരഞ്ഞെടുത്ത ${selectedTableUserIds.length} ഉപയോക്താക്കളുടെ വിവരങ്ങൾ എക്സ്പോർട്ട് ചെയ്തു`
                          : `Exported ${selectedTableUserIds.length} user(s)`,
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                    <span>{tr("Export", "എക്സ്പോർട്ട്")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkMessageUsers}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-card px-2.5 py-0.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
                    <span>
                      {selectedTableUserIds.length > 1
                        ? tr("Message", "സന്ദേശം")
                        : tr("Message User", "യൂസർക്ക് സന്ദേശം")}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkDeleteUsers}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                    <span>{tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}</span>
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-1.5 md:flex-nowrap md:shrink-0">
            {activeTab === "designations" && (
              <select
                value={selectedOrgLevelFilter}
                onChange={(e) => setSelectedOrgLevelFilter(e.target.value)}
                className="h-8 rounded-md border border-border bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer"
              >
                <option value="All">{tr("All Levels", "എല്ലാ തലങ്ങളും")}</option>
                {ORG_LEVEL_OPTIONS_LIST.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {tr(opt.en, opt.ml)}
                  </option>
                ))}
              </select>
            )}


            {/* Date Filter Button & Popup (Desktop) */}
            {activeTab === "users" && (
              <div className="hidden md:inline-flex h-8 items-center gap-1 rounded-md border border-[#FF6900]/30 bg-white dark:bg-slate-800 dark:border-slate-700 px-2 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-2xs shrink-0">
                <button
                  type="button"
                  onClick={handleUserPrevMonth}
                  title={tr("Previous Month", "മുൻപത്തെ മാസം")}
                  className="p-0.5 hover:bg-[#FF6900]/10 dark:hover:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-800 cursor-pointer transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <Sheet open={isUserDatePopoverOpen} onOpenChange={setIsUserDatePopoverOpen}>
                  <button
                    type="button"
                    onClick={() => setIsUserDatePopoverOpen(true)}
                    className="inline-flex items-center gap-1 px-1 py-0.5 hover:text-[#FF6900] cursor-pointer rounded transition-colors"
                    title={tr("Open Date Filter Popup", "തീയതി ഫിൽട്ടർ പോപ്പപ്പ് കാണിക്കുക")}
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#FF6900] shrink-0" />
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {userSelectedMonthDate.toLocaleDateString(lang === "ml" ? "ml-IN" : "en-US", {
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                    <ChevronDown className="h-3 w-3 text-slate-400 ml-0.5" />
                  </button>
                <SheetContent
                  side="right"
                  className="w-[540px] sm:w-[560px] max-w-[95vw] p-6 flex flex-col justify-between h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 space-y-4 [&>button.absolute]:hidden"
                >
                  {/* Sheet Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-[#FF6900]/10 text-[#FF6900] shrink-0 mt-0.5">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          {tr("Date filter", "തീയതി ഫിൽട്ടർ")}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {tr(
                            "Choose a preset, single date, or date range.",
                            "പ്രീസെറ്റ്, ഒറ്റ തീയതി അല്ലെങ്കിൽ തീയതി പരിധി തിരഞ്ഞെടുക്കുക.",
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsUserDatePopoverOpen(false)}
                      className="text-[#FF6900]/70 hover:text-[#FF6900] p-1 rounded-full cursor-pointer transition-colors"
                    >
                      <XCircle className="h-6 w-6" />
                    </button>
                  </div>

                  {/* Presets Pills in 2 Rows */}
                  <div className="space-y-2">
                    <div className="flex flex-nowrap items-center gap-1.5">
                      {["All time", "Today", "Yesterday", "This week", "Last week"].map((preset) => {
                        const isActive = userSelectedPreset === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleUserSelectPreset(preset)}
                            className={cn(
                              "px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap shrink-0",
                              isActive
                                ? "bg-[#FF6900] text-white font-bold border-[#FF6900] shadow-xs"
                                : "border-[#FF6900]/20 bg-[#FF6900]/[0.04] dark:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#FF6900]/10",
                            )}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex flex-nowrap items-center gap-1.5">
                      {["This month", "Last month", "This year", "Last year"].map((preset) => {
                        const isActive = userSelectedPreset === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleUserSelectPreset(preset)}
                            className={cn(
                              "px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap shrink-0",
                              isActive
                                ? "bg-[#FF6900] text-white font-bold border-[#FF6900] shadow-xs"
                                : "border-[#FF6900]/20 bg-[#FF6900]/[0.04] dark:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#FF6900]/10",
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
                      {tr("Select date", "തീയതി തിരഞ്ഞെടുക്കുക")}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setUserDateSelectionMode("single")}
                        className={cn(
                          "pb-0.5 font-bold transition-colors cursor-pointer",
                          userDateSelectionMode === "single"
                            ? "text-[#FF6900] border-b-2 border-[#FF6900]"
                            : "text-slate-400 hover:text-slate-600",
                        )}
                      >
                        {tr("Single Date", "ഒറ്റ തീയതി")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserDateSelectionMode("range")}
                        className={cn(
                          "pb-0.5 font-bold transition-colors cursor-pointer",
                          userDateSelectionMode === "range"
                            ? "text-[#FF6900] border-b-2 border-[#FF6900]"
                            : "text-slate-400 hover:text-slate-600",
                        )}
                      >
                        {tr("Date Range", "തീയതി പരിധി")}
                      </button>
                    </div>
                  </div>

                  {/* Calendar Card Container */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {userSelectedMonthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                      </span>
                      <div className="flex items-center gap-2 text-slate-500">
                        <button
                          type="button"
                          onClick={handleUserPrevMonth}
                          className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleUserNextMonth}
                          className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400">
                      {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                        <div key={i} className="py-1">
                          {d}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 text-center gap-y-1 text-xs">
                      {(() => {
                        const firstDayIdx = new Date(
                          userSelectedMonthDate.getFullYear(),
                          userSelectedMonthDate.getMonth(),
                          1,
                        ).getDay();
                        const totalDays = new Date(
                          userSelectedMonthDate.getFullYear(),
                          userSelectedMonthDate.getMonth() + 1,
                          0,
                        ).getDate();
                        const cells: (number | null)[] = [];
                        for (let i = 0; i < firstDayIdx; i++) cells.push(null);
                        for (let d = 1; d <= totalDays; d++) cells.push(d);

                        return cells.map((day, idx) => {
                          if (!day) return <div key={`empty-${idx}`} />;
                          const cellDate = new Date(
                            userSelectedMonthDate.getFullYear(),
                            userSelectedMonthDate.getMonth(),
                            day,
                          );
                          const isSelected = userSelectedSingleDate.toDateString() === cellDate.toDateString();

                          return (
                            <div key={day} className="py-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setUserSelectedSingleDate(cellDate);
                                  setUserSelectedPreset("");
                                  setUserDateFilter("single_date");
                                }}
                                className={cn(
                                  "h-7 w-7 rounded-full text-xs transition-all cursor-pointer flex items-center justify-center mx-auto",
                                  isSelected
                                    ? "bg-[#FF6900] text-white font-bold shadow-xs"
                                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium",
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
                      {formatUserSingleDateDisplay(userSelectedSingleDate)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsUserDatePopoverOpen(false)}
                        className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        {tr("Cancel", "റദ്ദാക്കുക")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (userSelectedPreset === "All time") setUserDateFilter("all");
                          else if (userSelectedPreset === "Today") setUserDateFilter("today");
                          else if (userSelectedPreset === "Yesterday") setUserDateFilter("yesterday");
                          else if (userSelectedPreset === "This week") setUserDateFilter("this_week");
                          else if (userSelectedPreset === "Last week") setUserDateFilter("last_week");
                          else if (userSelectedPreset === "This month") setUserDateFilter("this_month");
                          else if (userSelectedPreset === "Last month") setUserDateFilter("last_month");
                          else if (userSelectedPreset === "This year") setUserDateFilter("this_year");
                          else if (userSelectedPreset === "Last year") setUserDateFilter("last_year");
                          else setUserDateFilter("single_date");
                          setIsUserDatePopoverOpen(false);
                        }}
                        className="rounded-full bg-[#FF6900] hover:bg-[#e55e00] px-5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer"
                      >
                        {tr("Done", "പൂർത്തിയായി")}
                      </button>
                    </div>
                  </div>
                </SheetContent>
                </Sheet>

                <button
                  type="button"
                  onClick={handleUserNextMonth}
                  title={tr("Next Month", "അടുത്ത മാസം")}
                  className="p-0.5 hover:bg-[#FF6900]/10 dark:hover:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-800 cursor-pointer transition-colors"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Manage Columns Button */}
            <button
              type="button"
              onClick={() => setIsManageColumnsOpen(true)}
              title={tr("Column Settings", "കോളം സെറ്റിംഗ്സ്")}
              aria-label={tr("Column Settings", "കോളം സെറ്റിംഗ്സ്")}
              className={cn("inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-[#FF6900]/30 hover:bg-muted hover:text-foreground cursor-pointer shrink-0", (activeTab === "roles" || activeTab === "users" || activeTab === "designations") && "md:bg-white dark:md:bg-slate-800")}
            >
              <Columns3 className={cn("h-4 w-4", activeTab === "users" && "text-[#FF6900]")} />
            </button>

            {activeTab === "users" && (
              <>
                <button
                  type="button"
                  onClick={() => openUserFilterDrawer("status")}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors cursor-pointer shrink-0",
                    activeFilterCount > 0
                      ? "border-[#FF6900] bg-[#FF6900]/10 text-[#FF6900] font-bold"
                      : "border-border bg-background text-foreground hover:bg-muted",
                    "md:bg-white dark:md:bg-slate-800",
                  )}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF6900]" />
                  <span>{tr("Filter", "ഫിൽട്ടർ")}</span>
                  {activeFilterCount > 0 && (
                    <span className="ml-0.5 inline-flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-[#FF6900] text-[10px] font-bold text-white leading-none">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <Sheet open={isUserFilterSheetOpen} onOpenChange={setIsUserFilterSheetOpen}>
                  <SheetContent
                    side="right"
                    hideCloseButton
                    className="w-full sm:w-[600px] sm:max-w-[600px] flex flex-col h-full p-0 gap-0 bg-white dark:bg-slate-900 border-l border-border z-50"
                  >
                    {/* Fixed Header */}
                    <SheetHeader className="px-5 py-4 border-b border-border bg-white dark:bg-slate-900 flex flex-row items-center justify-between space-y-0 shrink-0">
                      <SheetTitle className="text-base font-extrabold flex items-center gap-2 text-foreground">
                        <SlidersHorizontal className="h-4 w-4 text-[#FF6900] shrink-0" />
                        <span>{tr("Filter & Sort Users", "ഉപയോക്തൃ ഫിൽട്ടറും ക്രമീകരണവും")}</span>
                        {activeFilterCount > 0 && (
                          <span className="inline-flex h-5 min-w-5 px-1.5 items-center justify-center rounded-full bg-[#FF6900] text-[11px] font-extrabold text-white shrink-0">
                            {activeFilterCount}
                          </span>
                        )}
                      </SheetTitle>
                      <SheetDescription className="sr-only">
                        {tr("Filter and sort users.", "ഉപയോക്താക്കളെ ഫിൽട്ടർ ചെയ്യുകയും ക്രമീകരിക്കുകയും ചെയ്യുക.")}
                      </SheetDescription>
                      <button
                        type="button"
                        onClick={() => setIsUserFilterSheetOpen(false)}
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
                        aria-label="User filter categories"
                        className="w-[33%] bg-slate-50 dark:bg-slate-800/40 border-r border-border flex flex-col shrink-0"
                      >
                        {(
                          [
                            { id: "status", label: tr("Status", "നില"), icon: CheckCircle2 },
                            { id: "location", label: tr("Location", "സ്ഥലം"), icon: MapPin },
                            { id: "users", label: tr("Users", "ഉപയോക്താക്കൾ"), icon: Users },
                            { id: "sort", label: tr("Sort", "ക്രമീകരണം"), icon: ArrowUpDown },
                            { id: "scheme", label: tr("Scheme", "പദ്ധതി"), icon: FileText },
                          ] as const
                        ).map((tab) => {
                          const IconComponent = tab.icon;
                          const isActive = activeUserFilterTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setActiveUserFilterTab(tab.id)}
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
                        {activeUserFilterTab === "status" && (
                          <div className="space-y-2">
                            <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                              {tr("Application Status", "അപേക്ഷാ നില")}
                            </h3>
                            <div role="radiogroup" className="space-y-1">
                              {(
                                [
                                  { id: "all", label: tr("All Statuses", "എല്ലാ നിലകളും"), color: null },
                                  { id: "total", label: tr("Total Applications", "ആകെ അപേക്ഷകൾ"), color: null },
                                  { id: "beneficiary", label: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ"), color: "bg-emerald-500" },
                                  { id: "rejected", label: tr("Rejected", "നിരസിച്ചവ"), color: "bg-red-500" },
                                  { id: "review", label: tr("In Review", "പരിശോധനയിൽ"), color: "bg-blue-500" },
                                  { id: "pending", label: tr("Pending", "തീർപ്പുകൽപ്പിക്കാത്തവ"), color: "bg-[#ff5500]" },
                                ] as const
                              ).map((opt) => {
                                const isSelected = draftUserAppStatusFilter === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    onClick={() => setDraftUserAppStatusFilter(opt.id)}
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

                        {activeUserFilterTab === "location" && (
                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Location Level", "ലൊക്കേഷൻ ലെവൽ")}
                              </label>
                              <DrawerSelect
                                value={draftUserLocationLevel}
                                onChange={(val) => {
                                  const nextLevel = val as UserLocationLevel;
                                  setDraftUserLocationLevel(nextLevel);
                                  if (nextLevel !== "region") setDraftUserRegionFilter("all");
                                  if (nextLevel === "state" || nextLevel === "region") setDraftUserOrgDistrictFilter("all");
                                  if (["state", "region", "org_district"].includes(nextLevel)) setDraftUserMandalamFilter("all");
                                  if (["state", "region", "org_district", "mandalam"].includes(nextLevel)) setDraftUserAreaFilter("all");
                                  if (["state", "region", "org_district", "mandalam", "area"].includes(nextLevel)) setDraftUserLocalBodyFilter("all");
                                  if (["state", "region", "org_district", "mandalam", "area", "local_body"].includes(nextLevel)) setDraftUserWardFilter("all");
                                  if (nextLevel !== "booth") setDraftUserBoothFilter("all");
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

                            {draftUserLocationLevel === "region" && (
                              <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {tr("Region", "മേഖല")}
                                </label>
                                <DrawerSelect
                                  value={draftUserRegionFilter}
                                  onChange={setDraftUserRegionFilter}
                                  options={[
                                    { value: "all", label: tr("All Regions", "എല്ലാ മേഖലകളും") },
                                    ...availableRegions.map((r) => ({ value: r, label: r })),
                                  ]}
                                />
                              </div>
                            )}

                            {["org_district", "mandalam", "area", "local_body", "ward", "booth"].includes(draftUserLocationLevel) && (
                              <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {tr("Organisational District", "സംഘടനാ ജില്ല")}
                                </label>
                                <DrawerSelect
                                  value={draftUserOrgDistrictFilter}
                                  onChange={(val) => {
                                    setDraftUserOrgDistrictFilter(val);
                                    setDraftUserMandalamFilter("all");
                                    setDraftUserAreaFilter("all");
                                    setDraftUserLocalBodyFilter("all");
                                    setDraftUserWardFilter("all");
                                    setDraftUserBoothFilter("all");
                                  }}
                                  options={[
                                    { value: "all", label: tr("All Organisational Districts", "എല്ലാ സംഘടനാ ജില്ലകളും") },
                                    ...availableOrgDistricts.map((od) => ({ value: od, label: od })),
                                  ]}
                                />
                              </div>
                            )}

                            {["mandalam", "area", "local_body", "ward", "booth"].includes(draftUserLocationLevel) && (
                              <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {tr("Assembly Mandalam", "അസംബ്ലി മണ്ഡലം")}
                                </label>
                                <DrawerSelect
                                  value={draftUserMandalamFilter}
                                  onChange={(val) => {
                                    setDraftUserMandalamFilter(val);
                                    setDraftUserAreaFilter("all");
                                    setDraftUserLocalBodyFilter("all");
                                    setDraftUserWardFilter("all");
                                    setDraftUserBoothFilter("all");
                                  }}
                                  options={[
                                    { value: "all", label: tr("All Mandalams", "എല്ലാ മണ്ഡലങ്ങളും") },
                                    ...availableMandalams.map((m) => ({ value: m, label: m })),
                                  ]}
                                />
                              </div>
                            )}

                            {["area", "local_body", "ward", "booth"].includes(draftUserLocationLevel) && (
                              <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {tr("Area", "ഏരിയ")}
                                </label>
                                <DrawerSelect
                                  value={draftUserAreaFilter}
                                  onChange={(val) => {
                                    setDraftUserAreaFilter(val);
                                    setDraftUserLocalBodyFilter("all");
                                    setDraftUserWardFilter("all");
                                    setDraftUserBoothFilter("all");
                                  }}
                                  options={[
                                    { value: "all", label: tr("All Areas", "എല്ലാ ഏരിയകളും") },
                                    ...availableAreas.map((a) => ({ value: a, label: a })),
                                  ]}
                                />
                              </div>
                            )}

                            {["local_body", "ward", "booth"].includes(draftUserLocationLevel) && (
                              <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {tr("Local Body", "തദ്ദേശ സ്ഥാപനം")}
                                </label>
                                <DrawerSelect
                                  value={draftUserLocalBodyFilter}
                                  onChange={(val) => {
                                    setDraftUserLocalBodyFilter(val);
                                    setDraftUserWardFilter("all");
                                    setDraftUserBoothFilter("all");
                                  }}
                                  options={[
                                    { value: "all", label: tr("All Local Bodies", "എല്ലാ തദ്ദേശ സ്ഥാപനങ്ങളും") },
                                    ...availableLocalBodies.map((lb) => ({ value: lb, label: lb })),
                                  ]}
                                />
                              </div>
                            )}

                            {["ward", "booth"].includes(draftUserLocationLevel) && (
                              <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {tr("Ward", "വാർഡ്")}
                                </label>
                                <DrawerSelect
                                  value={draftUserWardFilter}
                                  onChange={(val) => {
                                    setDraftUserWardFilter(val);
                                    setDraftUserBoothFilter("all");
                                  }}
                                  options={[
                                    { value: "all", label: tr("All Wards", "എല്ലാ വാർഡുകളും") },
                                    ...availableWardsForDraftUser.map((w) => ({ value: w, label: w })),
                                  ]}
                                />
                              </div>
                            )}

                            {draftUserLocationLevel === "booth" && (
                              <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {tr("Booth", "ബൂത്ത്")}
                                </label>
                                <DrawerSelect
                                  value={draftUserBoothFilter}
                                  onChange={setDraftUserBoothFilter}
                                  options={[
                                    { value: "all", label: tr("All Booths", "എല്ലാ ബൂത്തുകളും") },
                                    ...availableBooths.map((b) => ({ value: b, label: b })),
                                  ]}
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {activeUserFilterTab === "users" && (
                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Designation", "തസ്തിക")}
                              </label>
                              <DrawerSelect
                                value={draftUserDesignationFilter}
                                onChange={(val) => {
                                  setDraftUserDesignationFilter(val);
                                  setDraftUserSelectedUserIds([]);
                                }}
                                options={[
                                  { value: "all", label: tr("All designations", "എല്ലാ തസ്തികകളും") },
                                  ...availableDesignations.map((d) => ({ value: d, label: d })),
                                ]}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Roles", "റോളുകൾ")}
                              </label>
                              <DrawerSelect
                                value={draftUserRoleFilter}
                                onChange={(val) => {
                                  setDraftUserRoleFilter(val);
                                  setDraftUserSelectedUserIds([]);
                                }}
                                options={[
                                  { value: "all", label: tr("All roles", "എല്ലാ റോളുകളും") },
                                  ...["Admin", ...DESKTOP_ROLES].map((r) => ({ value: r, label: r })),
                                ]}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("User Status", "ഉപയോക്തൃ നില")}
                              </label>
                              <DrawerSelect
                                value={draftUserAccountStatusFilter}
                                onChange={(val) => {
                                  setDraftUserAccountStatusFilter(val);
                                  setDraftUserSelectedUserIds([]);
                                }}
                                options={[
                                  { value: "all", label: tr("All", "എല്ലാം") },
                                  { value: "active", label: tr("Active", "സജീവം") },
                                  { value: "inactive", label: tr("Inactive", "നിഷ്ക്രിയം") },
                                ]}
                              />
                            </div>

                            {(() => {
                              const eligibleUsers = usersList.filter((u) => {
                                if (draftUserDesignationFilter !== "all" && getUserDesignation(u) !== draftUserDesignationFilter) return false;
                                if (draftUserRoleFilter !== "all" && (u.assignedRole || "Admin") !== draftUserRoleFilter) return false;
                                if (draftUserAccountStatusFilter !== "all") {
                                  const isActive = u.status === "Active" || u.status === "Verified";
                                  const key = isActive ? "active" : "inactive";
                                  if (key !== draftUserAccountStatusFilter) return false;
                                }
                                return true;
                              });
                              const visibleUsers = userListSearchQuery.trim()
                                ? eligibleUsers.filter(
                                    (u) =>
                                      (u.name || "").toLowerCase().includes(userListSearchQuery.toLowerCase()) ||
                                      (u.nameMl || "").toLowerCase().includes(userListSearchQuery.toLowerCase()) ||
                                      getUserDesignation(u).toLowerCase().includes(userListSearchQuery.toLowerCase())
                                  )
                                : eligibleUsers;
                              const allUsersSelected =
                                visibleUsers.length > 0 &&
                                visibleUsers.every((u) => draftUserSelectedUserIds.includes(u.id));

                              return (
                                <div className="space-y-2 pt-2 border-t border-border">
                                  <div className="flex items-center justify-between">
                                    <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                      {tr("Select Users", "ഉപയോക്താക്കളെ തിരഞ്ഞെടുക്കുക")}
                                    </label>
                                    <span className="text-[11px] font-semibold text-muted-foreground">
                                      {draftUserSelectedUserIds.length === 0
                                        ? tr("All", "എല്ലാം")
                                        : `${draftUserSelectedUserIds.length}/${eligibleUsers.length}`}
                                    </span>
                                  </div>

                                  <div className="rounded-lg border border-border divide-y divide-border/60 bg-white dark:bg-slate-900 max-h-[660px] overflow-y-auto">
                                    <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-border/60">
                                      {userListSearchOpen ? (
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                          <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                          <input
                                            type="text"
                                            value={userListSearchQuery}
                                            onChange={(e) => setUserListSearchQuery(e.target.value)}
                                            placeholder={tr("Search users...", "ഉപയോക്താക്കളെ തിരയുക...")}
                                            autoFocus
                                            className="flex-1 min-w-0 h-7 text-xs bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
                                          />
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setUserListSearchQuery("");
                                              setUserListSearchOpen(false);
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
                                              if (allUsersSelected) {
                                                setDraftUserSelectedUserIds([]);
                                              } else {
                                                setDraftUserSelectedUserIds(visibleUsers.map((u) => u.id));
                                              }
                                            }}
                                            className="flex-1 text-left text-xs py-0.5 cursor-pointer text-[#FF6900] dark:text-orange-400 font-bold"
                                          >
                                            {tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                          </button>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() => setUserListSearchOpen(true)}
                                              className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                                              aria-label={tr("Search users", "ഉപയോക്താക്കളെ തിരയുക")}
                                            >
                                              <Search className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (allUsersSelected) {
                                                  setDraftUserSelectedUserIds([]);
                                                } else {
                                                  setDraftUserSelectedUserIds(visibleUsers.map((u) => u.id));
                                                }
                                              }}
                                              className={cn(
                                                "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer",
                                                allUsersSelected
                                                  ? "border-[#FF6900] bg-[#FF6900] text-white"
                                                  : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                                              )}
                                              aria-label={tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                            >
                                              {allUsersSelected && <Check className="h-3 w-3 stroke-[3]" />}
                                            </button>
                                          </div>
                                        </>
                                      )}
                                    </div>

                                    {visibleUsers.length === 0 ? (
                                      <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                                        {tr("No matching users", "പൊരുത്തപ്പെടുന്ന ഉപയോക്താക്കളില്ല")}
                                      </div>
                                    ) : (
                                      visibleUsers.map((u) => {
                                        const isChecked = draftUserSelectedUserIds.includes(u.id);
                                        return (
                                          <button
                                            key={u.id}
                                            type="button"
                                            onClick={() => {
                                              if (isChecked) {
                                                setDraftUserSelectedUserIds(draftUserSelectedUserIds.filter((id) => id !== u.id));
                                              } else {
                                                setDraftUserSelectedUserIds([...draftUserSelectedUserIds, u.id]);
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
                                                <span className="text-xs block truncate">
                                                  {lang === "ml" ? u.nameMl || u.name : u.name}
                                                </span>
                                                <span className="text-[10px] text-muted-foreground block truncate">
                                                  {getUserDesignation(u)}
                                                </span>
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
                              );
                            })()}
                          </div>
                        )}

                        {activeUserFilterTab === "sort" && (
                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Group By", "ഗ്രൂപ്പ് ചെയ്യുക")}
                              </label>
                              <DrawerSelect
                                value={draftUserGroupBy}
                                onChange={(val) => setDraftUserGroupBy(val as UserGroupKey)}
                                options={[
                                  { value: "none", label: tr("No Grouping", "ഗ്രൂപ്പിംഗ് ഇല്ല") },
                                  ...(draftUserLocationLevel === "state"
                                    ? (["region", "orgDistrict", "mandalam"] as UserGroupKey[])
                                    : draftUserLocationLevel === "region"
                                      ? (["orgDistrict", "mandalam"] as UserGroupKey[])
                                      : draftUserLocationLevel === "org_district"
                                        ? (["mandalam"] as UserGroupKey[])
                                        : draftUserLocationLevel === "mandalam"
                                          ? (["area"] as UserGroupKey[])
                                          : []
                                  ).map((option) => ({
                                    value: option,
                                    label:
                                      option === "region"
                                        ? tr("Region", "മേഖല")
                                        : option === "orgDistrict"
                                          ? tr("Organisational District", "സംഘടനാ ജില്ല")
                                          : option === "mandalam"
                                            ? tr("Assembly Mandalam", "നിയമസഭാ മണ്ഡലം")
                                            : tr("Area", "ഏരിയ"),
                                  })),
                                ]}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Sort By", "ക്രമീകരിക്കേണ്ട ഫീൽഡ്")}
                              </label>
                              <DrawerSelect
                                value={draftUserSortBy}
                                onChange={(val) => {
                                  const key = val as UserSortKey;
                                  setDraftUserSortBy(key);
                                  setDraftUserManualSortOrderSet(false);
                                  setDraftUserSortOrder(defaultUserSortOrder(key));
                                }}
                                options={[
                                  { value: "createdAt", label: tr("Recently Added", "അടുത്തിടെ ചേർത്തത്") },
                                  { value: "name", label: tr("User Name", "ഉപയോക്താവിന്റെ പേര്") },
                                  { value: "applications", label: tr("Applications", "അപേക്ഷകൾ") },
                                  { value: "approved", label: tr("Beneficiaries", "ഗുണഭോക്താക്കൾ") },
                                  { value: "rejected", label: tr("Rejected", "നിരസിച്ചത്") },
                                  { value: "inReview", label: tr("In Review", "പരിശോധനയിൽ") },
                                  { value: "pending", label: tr("Pending", "തീർപ്പുകൽപ്പിക്കാത്തത്") },
                                ]}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Sort Order", "ക്രമം")}
                              </label>
                              <div role="radiogroup" className="space-y-1">
                                {(draftUserSortBy === "name"
                                  ? [
                                      { value: "asc" as UserSortOrder, label: tr("A to Z", "A മുതൽ Z വരെ"), Icon: ArrowUp },
                                      { value: "desc" as UserSortOrder, label: tr("Z to A", "Z മുതൽ A വരെ"), Icon: ArrowDown },
                                    ]
                                  : draftUserSortBy === "createdAt" || draftUserSortBy === "updatedAt"
                                    ? [
                                        { value: "desc" as UserSortOrder, label: tr("Newest First", "പുതിയത് ആദ്യം"), Icon: ArrowDown },
                                        { value: "asc" as UserSortOrder, label: tr("Oldest First", "പഴയത് ആദ്യം"), Icon: ArrowUp },
                                      ]
                                  : [
                                      { value: "desc" as UserSortOrder, label: tr("High to Low", "കൂടിയതിൽ നിന്ന് കുറഞ്ഞതിലേക്ക്"), Icon: ArrowDown },
                                      { value: "asc" as UserSortOrder, label: tr("Low to High", "കുറഞ്ഞതിൽ നിന്ന് കൂടിയതിലേക്ക്"), Icon: ArrowUp },
                                    ]
                                ).map((option) => {
                                  const selected = draftUserSortOrder === option.value;
                                  const Icon = option.Icon;
                                  return (
                                    <button
                                      key={option.value}
                                      type="button"
                                      role="radio"
                                      aria-checked={selected}
                                      onClick={() => {
                                        setDraftUserSortOrder(option.value);
                                        setDraftUserManualSortOrderSet(true);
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

                        {activeUserFilterTab === "scheme" && (
                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                                {tr("Department", "വകുപ്പ്")}
                              </label>
                              <DrawerSelect
                                value={draftUserSchemeDeptFilter}
                                onChange={(val) => {
                                  setDraftUserSchemeDeptFilter(val);
                                  setDraftUserSchemeIdFilters([]);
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
                                value={draftUserSchemeCatFilter}
                                onChange={(val) => {
                                  setDraftUserSchemeCatFilter(val);
                                  setDraftUserSchemeIdFilters([]);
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
                                  {draftUserSchemeIdFilters.length === 0
                                    ? tr("All", "എല്ലാം")
                                    : `${draftUserSchemeIdFilters.length}/${filteredUserSchemeOptions.length}`}
                                </span>
                              </div>
                              {(() => {
                                const visibleSchemes = userSchemeSearchQuery.trim()
                                  ? filteredUserSchemeOptions.filter((s) =>
                                      (lang === "ml" ? s.ml : s.en)
                                        .toLowerCase()
                                        .includes(userSchemeSearchQuery.toLowerCase())
                                    )
                                  : filteredUserSchemeOptions;
                                const allSchemesSelected =
                                  visibleSchemes.length > 0 &&
                                  visibleSchemes.every((s) => draftUserSchemeIdFilters.includes(s.id));

                                return (
                                  <div className="rounded-lg border border-border divide-y divide-border/60 bg-white dark:bg-slate-900 max-h-[600px] overflow-y-auto">
                                    <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-border/60">
                                      {userSchemeSearchOpen ? (
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                          <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                          <input
                                            type="text"
                                            value={userSchemeSearchQuery}
                                            onChange={(e) => setUserSchemeSearchQuery(e.target.value)}
                                            placeholder={tr("Search scheme...", "പദ്ധതി തിരയുക...")}
                                            autoFocus
                                            className="flex-1 min-w-0 h-7 text-xs bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
                                          />
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setUserSchemeSearchQuery("");
                                              setUserSchemeSearchOpen(false);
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
                                                setDraftUserSchemeIdFilters([]);
                                              } else {
                                                setDraftUserSchemeIdFilters(visibleSchemes.map((s) => s.id));
                                              }
                                            }}
                                            className="flex-1 text-left text-xs py-0.5 cursor-pointer text-[#FF6900] dark:text-orange-400 font-bold"
                                          >
                                            {tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
                                          </button>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() => setUserSchemeSearchOpen(true)}
                                              className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                                              aria-label={tr("Search schemes", "പദ്ധതികൾ തിരയുക")}
                                            >
                                              <Search className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (allSchemesSelected) {
                                                  setDraftUserSchemeIdFilters([]);
                                                } else {
                                                  setDraftUserSchemeIdFilters(visibleSchemes.map((s) => s.id));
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
                                        const isChecked = draftUserSchemeIdFilters.includes(s.id);
                                        return (
                                          <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => {
                                              if (isChecked) {
                                                setDraftUserSchemeIdFilters(draftUserSchemeIdFilters.filter((id) => id !== s.id));
                                              } else {
                                                setDraftUserSchemeIdFilters([...draftUserSchemeIdFilters, s.id]);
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
                        onClick={resetDraftUserFilters}
                        className="h-9 px-3.5 text-xs font-bold border-orange-300 dark:border-orange-700 bg-white dark:bg-slate-900 text-[#EA580C] dark:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{tr("Reset All", "റീസെറ്റ് ചെയ്യുക")}</span>
                      </Button>
                      <Button
                        type="button"
                        onClick={applyUserFilterDrawer}
                        className="h-9 px-4 text-xs font-bold bg-[#FF6900] hover:bg-[#FF6900]/90 text-white cursor-pointer"
                      >
                        {tr("Apply Filter", "ഫിൽട്ടർ പ്രയോഗിക്കുക")}
                      </Button>
                    </SheetFooter>
                  </SheetContent>
                </Sheet>
              </>
            )}

            {activeTab === "roles" ? (
              <div className="flex items-center gap-2 pr-3">
                <Link
                  to="/admin/settings/new-role"
                  search={{ editRoleId: undefined }}
                  aria-label={tr("Create New Role", "പുതിയ റോൾ സൃഷ്ടിക്കുക")}
                  title={tr("Create New Role", "പുതിയ റോൾ സൃഷ്ടിക്കുക")}
                  className="h-9 w-9 rounded-full bg-[#FF6900] text-white hover:bg-[#FF6900]/90 shadow-xs inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" />
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      title={tr("More Actions", "കൂടുതൽ പ്രവർത്തനങ്ങൾ")}
                      aria-label={tr("More Actions", "കൂടുതൽ പ്രവർത്തനങ്ങൾ")}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-foreground cursor-pointer shrink-0"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 text-xs font-semibold">
                    <DropdownMenuItem onClick={() => { setExportScope("all"); setTransferDialog("export"); }} className="gap-2 cursor-pointer">
                      <Download className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{tr("Export", "എക്സ്പോർട്ട്")}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTransferDialog("import")} className="gap-2 cursor-pointer">
                      <Upload className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{tr("Import", "ഇമ്പോർട്ട്")}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : activeTab === "users" ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={openCreateUser}
                  className="h-9 w-9 rounded-full bg-[#FF6900] text-white hover:bg-[#FF6900]/90 p-0 text-xs font-bold shadow-xs inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" />
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      title={tr("More Actions", "കൂടുതൽ പ്രവർത്തനങ്ങൾ")}
                      aria-label={tr("More Actions", "കൂടുതൽ പ്രവർത്തനങ്ങൾ")}
                      className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-foreground cursor-pointer shrink-0"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 text-xs font-semibold">
                    <DropdownMenuItem onClick={() => { setExportScope("filtered"); setExportColumnsMode("visible"); setTransferDialog("export"); }} className="gap-2 cursor-pointer">
                      <Download className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{tr("Export", "എക്സ്പോർട്ട്")}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTransferDialog("import")} className="gap-2 cursor-pointer">
                      <Upload className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{tr("Import", "ഇമ്പോർട്ട്")}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : activeTab === "designations" ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleOpenCreateDesignation}
                  className="h-8 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 text-xs font-bold shadow-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>{tr("Create New Designation", "പുതിയ തസ്തിക സൃഷ്ടിക്കുക")}</span>
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      title={tr("More Actions", "കൂടുതൽ പ്രവർത്തനങ്ങൾ")}
                      aria-label={tr("More Actions", "കൂടുതൽ പ്രവർത്തനങ്ങൾ")}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-foreground cursor-pointer shrink-0"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 text-xs font-semibold">
                    <DropdownMenuItem onClick={handleExportData} className="gap-2 cursor-pointer">
                      <Download className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{tr("Export", "എക്സ്പോർട്ട്")}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleImportData} className="gap-2 cursor-pointer">
                      <Upload className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{tr("Import", "ഇമ്പോർട്ട്")}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : activeTab === "location" ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="h-8 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-3.5 text-xs font-bold shadow-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{tr("Create Location", "ലൊക്കേഷൻ നിർമ്മിക്കുക")}</span>
                    <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem
                    onClick={() => handleOpenLocationModal("org-levels")}
                    className="cursor-pointer gap-2 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5 text-primary" />
                    {tr("Organisation Level", "സംഘടനാ തലം")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleOpenLocationModal("region")}
                    className="cursor-pointer gap-2 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5 text-primary" />
                    {tr("Region", "മേഖല")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleOpenLocationModal("org-district")}
                    className="cursor-pointer gap-2 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5 text-primary" />
                    {tr("Organisation District", "സംഘടനാ ജില്ല")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleOpenLocationModal("mandalam")}
                    className="cursor-pointer gap-2 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5 text-primary" />
                    {tr("Mandalam", "മണ്ഡലം")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleOpenLocationModal("area")}
                    className="cursor-pointer gap-2 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5 text-primary" />
                    {tr("Area", "ഏരിയ")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleOpenLocationModal("booth")}
                    className="cursor-pointer gap-2 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5 text-primary" />
                    {tr("Booth", "ബൂത്ത്")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </div>

        {activeTab === "location" ? (
          locationViewMode === "chart" ? (
            <OrganisationalChart
              tr={tr}
              lang={lang}
              onEditLocation={(type, item) => handleOpenLocationModal(type as any, item)}
            />
          ) : locationViewMode === "user-chart" ? (
            <UserChart tr={tr} lang={lang} />
          ) : (
            <div>
              <div className="border-b border-border bg-muted/20 p-2.5 sm:px-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: "org-levels", en: `Organisation Levels (${filteredLocationOrgLevels.length})`, ml: `സംഘടനാ തലങ്ങൾ (${filteredLocationOrgLevels.length})` },
                    { id: "region", en: `Region (${filteredLocationRegions.length})`, ml: `മേഖല (${filteredLocationRegions.length})` },
                    { id: "org-district", en: `Organisation District (${filteredLocationOrgDistricts.length})`, ml: `സംഘടനാ ജില്ല (${filteredLocationOrgDistricts.length})` },
                    { id: "mandalam", en: `Mandalam (${filteredLocationMandalams.length})`, ml: `മണ്ഡലം (${filteredLocationMandalams.length})` },
                    { id: "area", en: `Area (${filteredLocationAreas.length})`, ml: `ഏരിയ / കേന്ദ്രം (${filteredLocationAreas.length})` },
                    { id: "booth", en: `Booth (${filteredLocationBooths.length})`, ml: `ബൂത്ത് (${filteredLocationBooths.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setLocationSubTab(tab.id as any)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
                        locationSubTab === tab.id
                          ? "bg-primary text-primary-foreground shadow-2xs font-extrabold"
                          : "bg-background text-muted-foreground border border-border/80 hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {tr(tab.en, tab.ml)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto desktop-hide-scrollbar">
            {locationSubTab === "org-levels" && (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3">{tr("LEVEL NAME", "തലത്തിന്റെ പേര്")}</th>
                    <th className="p-3">{tr("SCOPE", "പരിധി")}</th>
                    <th className="p-3">{tr("STATUS", "സ്റ്റാറ്റസ്")}</th>
                    <th className="p-3 text-right">{tr("ACTIONS", "നടപടികൾ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-semibold">
                  {filteredLocationOrgLevels.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-muted-foreground text-xs font-semibold">
                        {tr("No location items found.", "സ്ഥല വിവരങ്ങൾ ഒന്നും കണ്ടെത്തിയില്ല.")}
                      </td>
                    </tr>
                  ) : (
                    filteredLocationOrgLevels.map((lvl) => (
                      <tr key={lvl.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-bold text-foreground">
                          {lang === "ml" ? lvl.nameMl : lvl.name}
                        </td>
                        <td className="p-3 text-muted-foreground">{lvl.scope}</td>
                        <td className="p-3">
                          {lvl.status === "Active" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 border border-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {tr("Active", "സജീവം")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 border border-slate-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              {tr("Inactive", "നിർജ്ജീവം")}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary cursor-pointer"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                  onClick={() => handleOpenLocationModal("org-levels", lvl)}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  {tr("Edit", "തിരുത്തുക")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleToggleDisableLocationItem(lvl, "org-levels")}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  {lvl.status === "Active" ? (
                                    <>
                                      <X className="h-3.5 w-3.5 text-amber-600" />
                                      {tr("Disable", "നിർജ്ജീവമാക്കുക")}
                                    </>
                                  ) : (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                                      {tr("Enable", "സജീവമാക്കുക")}
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteLocationItem(lvl, "org-levels")}
                                  className="cursor-pointer gap-2 text-xs font-medium text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {locationSubTab === "region" && (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3">{tr("REGION NAME", "മേഖലയുടെ പേര്")}</th>
                    <th className="p-3">{tr("SCOPE", "പരിധി")}</th>
                    <th className="p-3">{tr("STATUS", "സ്റ്റാറ്റസ്")}</th>
                    <th className="p-3 text-right">{tr("ACTIONS", "നടപടികൾ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-semibold">
                  {filteredLocationRegions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-muted-foreground text-xs font-semibold">
                        {tr("No regions found.", "മേഖലകൾ ഒന്നും കണ്ടെത്തിയില്ല.")}
                      </td>
                    </tr>
                  ) : (
                    filteredLocationRegions.map((reg) => (
                      <tr key={reg.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-bold text-foreground">
                          {lang === "ml" ? reg.nameMl : reg.name}
                        </td>
                        <td className="p-3 text-muted-foreground">{(reg as any).scope || reg.districts}</td>
                        <td className="p-3">
                          {reg.status === "Active" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 border border-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {tr("Active", "സജീവം")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 border border-slate-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              {tr("Inactive", "നിർജ്ജീവം")}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary cursor-pointer"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                  onClick={() => handleOpenLocationModal("region", reg)}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  {tr("Edit", "തിരുത്തുക")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleToggleDisableLocationItem(reg, "region")}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  {reg.status === "Active" ? (
                                    <>
                                      <X className="h-3.5 w-3.5 text-amber-600" />
                                      {tr("Disable", "നിർജ്ജീവമാക്കുക")}
                                    </>
                                  ) : (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                                      {tr("Enable", "സജീവമാക്കുക")}
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteLocationItem(reg, "region")}
                                  className="cursor-pointer gap-2 text-xs font-medium text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {locationSubTab === "org-district" && (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3">{tr("ORGANISATION DISTRICT NAME", "സംഘടനാ ജില്ല")}</th>
                    <th className="p-3">{tr("REGION", "മേഖല")}</th>
                    <th className="p-3">{tr("STATUS", "സ്റ്റാറ്റസ്")}</th>
                    <th className="p-3 text-right">{tr("ACTIONS", "നടപടികൾ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-semibold">
                  {filteredLocationOrgDistricts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-muted-foreground text-xs font-semibold">
                        {tr("No organisation districts found.", "സംഘടനാ ജില്ലകൾ ഒന്നും കണ്ടെത്തിയില്ല.")}
                      </td>
                    </tr>
                  ) : (
                    filteredLocationOrgDistricts.map((od) => (
                      <tr key={od.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-bold text-foreground">
                          {lang === "ml" ? od.nameMl : od.name}
                        </td>
                        <td className="p-3 text-muted-foreground font-medium">
                          {(od as any).region === "North"
                            ? tr("Northern Region", "വടക്കൻ മേഖല")
                            : (od as any).region === "Central"
                            ? tr("Central Region", "മധ്യ മേഖല")
                            : tr("Southern Region", "തെക്കൻ മേഖല")}
                        </td>
                        <td className="p-3">
                          {od.status === "Active" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 border border-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {tr("Active", "സജീവം")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 border border-slate-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              {tr("Inactive", "നിർജ്ജീവം")}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary cursor-pointer"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                  onClick={() => handleOpenLocationModal("org-district", od)}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  {tr("Edit", "തിരുത്തുക")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleToggleDisableLocationItem(od, "org-district")}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  {od.status === "Active" ? (
                                    <>
                                      <X className="h-3.5 w-3.5 text-amber-600" />
                                      {tr("Disable", "നിർജ്ജീവമാക്കുക")}
                                    </>
                                  ) : (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                                      {tr("Enable", "സജീവമാക്കുക")}
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteLocationItem(od, "org-district")}
                                  className="cursor-pointer gap-2 text-xs font-medium text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {locationSubTab === "mandalam" && (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3">{tr("MANDALAM NAME", "മണ്ഡലം")}</th>
                    <th className="p-3">{tr("REGION", "മേഖല")}</th>
                    <th className="p-3">{tr("DISTRICT", "ജില്ല")}</th>
                    <th className="p-3">{tr("STATUS", "സ്റ്റാറ്റസ്")}</th>
                    <th className="p-3 text-right">{tr("ACTIONS", "നടപടികൾ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-semibold">
                  {filteredLocationMandalams.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-muted-foreground text-xs font-semibold">
                        {tr("No mandalams found.", "മണ്ഡലങ്ങൾ ഒന്നും കണ്ടെത്തിയില്ല.")}
                      </td>
                    </tr>
                  ) : (
                    filteredLocationMandalams.map((m) => (
                      <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-bold text-foreground">
                          {lang === "ml" ? m.nameMl : m.name}
                        </td>
                        <td className="p-3 text-muted-foreground font-medium">
                          {(m as any).region === "North"
                            ? tr("Northern Region", "വടക്കൻ മേഖല")
                            : (m as any).region === "Central"
                            ? tr("Central Region", "മധ്യ മേഖല")
                            : tr("Southern Region", "തെക്കൻ മേഖല")}
                        </td>
                        <td className="p-3 text-muted-foreground font-medium">
                          {(m as any).orgDistrict || m.revDistrict}
                        </td>
                        <td className="p-3">
                          {m.status === "Active" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 border border-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {tr("Active", "സജീവം")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 border border-slate-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              {tr("Inactive", "നിർജ്ജീവം")}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary cursor-pointer"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                  onClick={() => handleOpenLocationModal("mandalam", m)}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  {tr("Edit", "തിരുത്തുക")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleToggleDisableLocationItem(m, "mandalam")}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  {m.status === "Active" ? (
                                    <>
                                      <X className="h-3.5 w-3.5 text-amber-600" />
                                      {tr("Disable", "നിർജ്ജീവമാക്കുക")}
                                    </>
                                  ) : (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                                      {tr("Enable", "സജീവമാക്കുക")}
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteLocationItem(m, "mandalam")}
                                  className="cursor-pointer gap-2 text-xs font-medium text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {locationSubTab === "area" && (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3">{tr("AREA NAME", "ഏരിയ")}</th>
                    <th className="p-3">{tr("REGION", "മേഖല")}</th>
                    <th className="p-3">{tr("ORGANISATION DISTRICT", "സംഘടനാ ജില്ല")}</th>
                    <th className="p-3">{tr("MANDALAM", "മണ്ഡലം")}</th>
                    <th className="p-3">{tr("STATUS", "സ്റ്റാറ്റസ്")}</th>
                    <th className="p-3 text-right">{tr("ACTIONS", "നടപടികൾ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-semibold">
                  {filteredLocationAreas.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-muted-foreground text-xs font-semibold">
                        {tr("No areas found.", "ഏരിയകൾ ഒന്നും കണ്ടെത്തിയില്ല.")}
                      </td>
                    </tr>
                  ) : (
                    filteredLocationAreas.map((a) => (
                      <tr key={a.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-bold text-foreground">
                          {lang === "ml" ? a.nameMl : a.name}
                        </td>
                        <td className="p-3 text-muted-foreground">{(a as any).region || "South"}</td>
                        <td className="p-3 text-muted-foreground">{(a as any).orgDistrict || "Trivandrum City"}</td>
                        <td className="p-3 text-muted-foreground">
                          {lang === "ml" ? a.mandalamMl || a.mandalam : a.mandalam}
                        </td>
                        <td className="p-3">
                          {a.status === "Active" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 border border-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {tr("Active", "സജീവം")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 border border-slate-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              {tr("Inactive", "നിർജ്ജീവം")}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary cursor-pointer"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                  onClick={() => handleOpenLocationModal("area", a)}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  {tr("Edit", "തിരുത്തുക")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleToggleDisableLocationItem(a, "area")}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  {a.status === "Active" ? (
                                    <>
                                      <X className="h-3.5 w-3.5 text-amber-600" />
                                      {tr("Disable", "നിർജ്ജീവമാക്കുക")}
                                    </>
                                  ) : (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                                      {tr("Enable", "സജീവമാക്കുക")}
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteLocationItem(a, "area")}
                                  className="cursor-pointer gap-2 text-xs font-medium text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {locationSubTab === "booth" && (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3">{tr("BOOTH NAME", "ബൂത്ത് പേര്")}</th>
                    <th className="p-3">{tr("REGION", "മേഖല")}</th>
                    <th className="p-3">{tr("ORGANISATION DISTRICT", "സംഘടനാ ജില്ല")}</th>
                    <th className="p-3">{tr("MANDALAM", "മണ്ഡലം")}</th>
                    <th className="p-3">{tr("AREA", "ഏരിയ")}</th>
                    <th className="p-3">{tr("STATUS", "സ്റ്റാറ്റസ്")}</th>
                    <th className="p-3 text-right">{tr("ACTIONS", "നടപടികൾ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-semibold">
                  {filteredLocationBooths.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted-foreground text-xs font-semibold">
                        {tr("No booths found.", "ബൂത്തുകൾ ഒന്നും കണ്ടെത്തിയില്ല.")}
                      </td>
                    </tr>
                  ) : (
                    filteredLocationBooths.map((b) => (
                      <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-bold text-foreground">
                          {lang === "ml" ? b.nameMl : b.name}
                        </td>
                        <td className="p-3 text-muted-foreground">{(b as any).region || "South"}</td>
                        <td className="p-3 text-muted-foreground">{(b as any).orgDistrict || "Trivandrum City"}</td>
                        <td className="p-3 text-muted-foreground">{b.mandalam}</td>
                        <td className="p-3 text-muted-foreground">{b.area}</td>
                        <td className="p-3">
                          {b.status === "Active" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 border border-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {tr("Active", "സജീവം")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 border border-slate-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              {tr("Inactive", "നിർജ്ജീവം")}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary cursor-pointer"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                  onClick={() => handleOpenLocationModal("booth", b)}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  {tr("Edit", "തിരുത്തുക")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleToggleDisableLocationItem(b, "booth")}
                                  className="cursor-pointer gap-2 text-xs font-medium"
                                >
                                  {b.status === "Active" ? (
                                    <>
                                      <X className="h-3.5 w-3.5 text-amber-600" />
                                      {tr("Disable", "നിർജ്ജീവമാക്കുക")}
                                    </>
                                  ) : (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                                      {tr("Enable", "സജീവമാക്കുക")}
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteLocationItem(b, "booth")}
                                  className="cursor-pointer gap-2 text-xs font-medium text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )
    ) : activeTab === "roles" ? (
          <div className="rounded-xl border border-border bg-card overflow-hidden md:rounded-2xl md:shadow-[0_4px_14px_rgba(15,23,42,0.1)] dark:md:shadow-[0_4px_16px_rgba(0,0,0,0.25)]">
            <div className="overflow-x-auto desktop-hide-scrollbar">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                <tr>
                  <th className="p-3 w-10">
                    <Checkbox
                      checked={displayedRoles.length > 0 && selectedTableRoleIds.length === displayedRoles.length}
                      onCheckedChange={toggleSelectAllRoles}
                    />
                  </th>
                  {roleColumnOrder.map((colKey) => {
                    if (!visibleRoleColumns[colKey]) return null;
                    const meta = ROLE_COLUMNS_META.find((c) => c.key === colKey);
                    if (!meta) return null;
                    return (
                      <th
                        key={colKey}
                        className={`p-3 ${colKey === "users" || colKey === "actions" ? "text-right" : ""}`}
                      >
                        {tr(meta.en.toUpperCase(), meta.ml)}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-semibold">
                {paginatedRoles.map((role) => (
                  <tr
                    key={role.id}
                    className={cn(
                      "transition-colors hover:bg-muted/40",
                      selectedTableRoleIds.includes(role.id) && "bg-primary/5",
                    )}
                  >
                    <td className="p-3">
                      <Checkbox
                        checked={selectedTableRoleIds.includes(role.id)}
                        onCheckedChange={() => toggleSelectRole(role.id)}
                      />
                    </td>
                    {roleColumnOrder.map((colKey) => {
                      if (!visibleRoleColumns[colKey]) return null;
                      switch (colKey) {
                        case "role":
                          return (
                            <td key="role" className="min-w-40 p-3">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className={cn(
                                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                                    role.system
                                      ? "bg-primary/10 text-primary"
                                      : "bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-300",
                                  )}
                                >
                                  {role.system ? (
                                    <ShieldCheck className="h-4 w-4" />
                                  ) : (
                                    <UserCog className="h-4 w-4" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="font-bold text-foreground">{displayRoleName(role)}</p>
                                </div>
                              </div>
                            </td>
                          );
                        case "description":
                          return (
                            <td key="description" className="max-w-md p-3 text-muted-foreground">
                              {role.description || "—"}
                            </td>
                          );
                        case "users":
                          return (
                            <td key="users" className="whitespace-nowrap p-3 text-right font-sans tabular-nums text-foreground">
                              {role.assignedUsers.toLocaleString("en-IN")}
                            </td>
                          );
                        case "status":
                          return (
                            <td key="status" className="p-3">
                              <span
                                className={cn(
                                  "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-extrabold leading-none",
                                  role.status === "Active"
                                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
                                    : "border-rose-500/20 bg-rose-500/10 text-rose-600",
                                )}
                              >
                                {role.status === "Active"
                                  ? tr("Active", "സജീവം")
                                  : tr("Inactive", "നിർജ്ജീവം")}
                              </span>
                            </td>
                          );
                        case "actions":
                          return (
                            <td key="actions" className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button
                                      type="button"
                                      aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                      className="h-7 w-7 inline-flex items-center justify-center rounded-full border border-orange-200/70 dark:border-slate-700 bg-orange-50/50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-orange-100/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                    >
                                      <MoreVertical className="h-4 w-4" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-44">
                                    <DropdownMenuItem
                                      onClick={() => openEdit(role)}
                                      className="cursor-pointer gap-2 text-xs font-medium"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                      {tr("Edit", "തിരുത്തുക")}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => setAssignTarget(role)}
                                      className="cursor-pointer gap-2 text-xs font-medium"
                                    >
                                      <UserPlus className="h-3.5 w-3.5 text-primary" />
                                      {tr("Assign", "അസൈൻ ചെയ്യുക")}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => openDuplicate(role)}
                                      className="cursor-pointer gap-2 text-xs font-medium"
                                    >
                                      <Copy className="h-3.5 w-3.5" />
                                      {tr("Duplicate", "പകർത്തുക")}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => handleDeleteRole(role)}
                                      className="cursor-pointer gap-2 text-xs font-medium text-destructive focus:text-destructive"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      {tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}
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
                ))}
              </tbody>
            </table>
          </div>

          {/* Roles Pagination Footer */}
          {displayedRoles.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 px-4 py-3 text-xs text-muted-foreground font-semibold bg-muted/10">
              <div>
                {lang === "ml"
                  ? `${displayedRoles.length} റോളുകളിൽ ${Math.min((rolePage - 1) * 12 + 1, displayedRoles.length)} മുതൽ ${Math.min(rolePage * 12, displayedRoles.length)} വരെ കാണിക്കുന്നു`
                  : `Showing ${Math.min((rolePage - 1) * 12 + 1, displayedRoles.length)} to ${Math.min(rolePage * 12, displayedRoles.length)} of ${displayedRoles.length} roles`}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={rolePage === 1}
                  onClick={() => setRolePage((p) => Math.max(1, p - 1))}
                  className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {lang === "ml" ? "മുൻപത്തെ" : "Previous"}
                </button>

                <div className="flex items-center gap-1 px-1">
                  {getPageNumbers(rolePage, totalRolePages).map((page, idx) =>
                    page === "..." ? (
                      <span key={`ellipsis-role-${idx}`} className="px-1 text-slate-400 font-bold">
                        ...
                      </span>
                    ) : (
                      <button
                        key={`role-page-${page}`}
                        type="button"
                        onClick={() => setRolePage(Number(page))}
                        className={`h-7 w-7 rounded-md text-xs font-bold transition-all cursor-pointer ${
                          rolePage === page
                            ? "bg-[#FF6900] text-white shadow-xs"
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
                  disabled={rolePage === totalRolePages}
                  onClick={() => setRolePage((p) => Math.min(totalRolePages, p + 1))}
                  className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {lang === "ml" ? "അടുത്തത്" : "Next"}
                </button>
              </div>
            </div>
          )}
          </div>
        ) : activeTab === "users" ? (
          <div className="space-y-2.5">
            {appliedUserFilterChips.length > 0 && (
              <div className="flex items-center justify-between gap-2.5 rounded-full border border-border bg-card px-2.5 py-1 shadow-2xs">
                <div className="flex items-center gap-1.5 overflow-x-auto desktop-hide-scrollbar min-w-0 flex-1">
                  {appliedUserFilterChips.map((chip) => (
                    <div
                      key={chip.id}
                      onClick={() => openUserFilterDrawer(chip.tab)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openUserFilterDrawer(chip.tab);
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
                    onClick={() => openUserFilterDrawer("sort")}
                    title={tr("Sort", "ക്രമീകരിക്കുക")}
                    aria-label={tr("Sort", "ക്രമീകരിക്കുക")}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-white dark:bg-slate-800 text-primary hover:bg-primary/10 transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={clearAllUserFilters}
                    className="shrink-0 text-xs font-bold text-primary hover:underline cursor-pointer whitespace-nowrap pr-1"
                  >
                    {tr("Clear All", "എല്ലാം മായ്ക്കുക")}
                  </button>
                </div>
              </div>
            )}
          <div className="rounded-xl border border-border bg-card overflow-hidden md:rounded-2xl md:shadow-[0_4px_14px_rgba(15,23,42,0.1)] dark:md:shadow-[0_4px_16px_rgba(0,0,0,0.25)]">
            <div className="overflow-x-auto">
            <table className="w-full min-w-max text-left text-xs">
              <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                <tr>
                  <th className="p-3 w-10">
                    <Checkbox
                      checked={filteredUsers.length > 0 && selectedTableUserIds.length === filteredUsers.length}
                      onCheckedChange={toggleSelectAllUsers}
                    />
                  </th>
                  {userColumnOrder.map((colKey) => {
                    if (!visibleColumns[colKey]) return null;
                    const meta = USER_COLUMNS_META.find((c) => c.key === colKey);
                    if (!meta) return null;
                    const sortKey: UserSortKey | undefined = desktopSortEnabled ? ({ user: "name", role: "role", region: "region", orgDistrict: "orgDistrict", mandalam: "mandalam", area: "area", localBody: "localBody", ward: "ward", status: "status", applications: "applications", approved: "approved", rejected: "rejected", inReview: "inReview", pending: "pending" } as Partial<Record<UserColumn, UserSortKey>>)[colKey] : undefined;
                    const isMetricCol = ["applications", "approved", "rejected", "inReview", "pending"].includes(colKey);
                    return (
                      <th
                        key={colKey}
                        className={`p-3 ${isMetricCol ? "text-center" : colKey === "actions" ? "text-right" : ""}`}
                        aria-sort={sortKey && sortKey === userSortBy ? (userSortOrder === "asc" ? "ascending" : "descending") : undefined}
                      >
                        {sortKey ? <button type="button" className={`inline-flex items-center gap-1 hover:text-foreground ${isMetricCol ? "justify-center" : ""}`} onClick={() => { setUserSortBy(sortKey); setUserSortOrder(userSortBy === sortKey ? (userSortOrder === "asc" ? "desc" : "asc") : defaultUserSortOrder(sortKey)); setUserPage(1); }}>{tr(meta.en.toUpperCase(), meta.ml)}<ArrowUpDown className={cn("h-3 w-3", userSortBy === sortKey && "text-primary")} /></button> : tr(meta.en.toUpperCase(), meta.ml)}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-semibold">
                {(userGroupBy === "none" ? [{ key: "flat", label: "", users: paginatedUsers }] : userGroups).map((group) => (
                  <Fragment key={group.key}>
                    {userGroupBy !== "none" && (() => {
                    const groupColumns = userColumnOrder.filter((key) => visibleColumns[key]);
                    const metricsVisible = ["applications", "approved", "rejected", "inReview", "pending"].some((k) => (visibleColumns as Record<string, boolean>)[k]);
                    const totals = group.users.reduce((acc, u) => { const m = getUserMetrics(u); return { applications: acc.applications + m.applications, beneficiaries: acc.beneficiaries + m.approved, rejected: acc.rejected + m.rejected, inReview: acc.inReview + m.inReview, pending: acc.pending + m.pending }; }, { applications: 0, beneficiaries: 0, rejected: 0, inReview: 0, pending: 0 });
                    const cluster = [["applications", totals.applications, "bg-slate-700"], ["beneficiaries", totals.beneficiaries, "bg-emerald-600"], ["rejected", totals.rejected, "bg-red-600"], ["inReview", totals.inReview, "bg-blue-600"], ["pending", totals.pending, "bg-orange-600"]].filter(([key]) => userAppStatusFilter === "all" || key === (userAppStatusFilter === "review" ? "inReview" : userAppStatusFilter === "beneficiary" ? "beneficiaries" : userAppStatusFilter)).map(([key, value, colour]) => (
                      <span key={String(key)} className={cn("inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums text-white", Number(value) === 0 ? "bg-slate-300 dark:bg-slate-700" : String(colour))}>{value}</span>
                    ));
                    return (
                      <tr className="bg-white dark:bg-slate-900 border-b border-border/60">
                        <td className="w-0 py-5" />
                        {groupColumns.map((columnKey, index) => {
                          const metricValue = (totals as Record<string, number>)[columnKey === "approved" ? "beneficiaries" : columnKey];
                          const tone = columnKey === "applications" ? "bg-slate-700" : columnKey === "approved" ? "bg-emerald-600" : columnKey === "rejected" ? "bg-red-600" : columnKey === "inReview" ? "bg-blue-600" : columnKey === "pending" ? "bg-orange-600" : "";
                          const isLast = index === groupColumns.length - 1;
                          return (
                            <td key={`g-${group.key}-${columnKey}`} className="pl-0 pr-3 py-5">
                              {index === 0 ? (
                                <button type="button" aria-expanded={!collapsedUserGroups.includes(group.key)} onClick={() => setCollapsedUserGroups((previous) => previous.includes(group.key) ? previous.filter((key) => key !== group.key) : [...previous, group.key])} className="flex w-full items-center gap-1.5 text-left">
                                  <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform", !collapsedUserGroups.includes(group.key) && "rotate-90 text-[#FF6900]")} aria-hidden="true" />
                                  <Users className="h-4 w-4 shrink-0 text-[#FF6900]" aria-hidden="true" />
                                  <span className="truncate text-[12px] font-semibold text-slate-800 dark:text-slate-100">{group.label}</span>
                                  <span className="text-[11px] font-semibold text-muted-foreground">({group.users.length})</span>
                                </button>
                              ) : metricValue !== undefined && (userAppStatusFilter === "all" || (userAppStatusFilter === "total" && columnKey === "applications") || (userAppStatusFilter === "beneficiary" && columnKey === "approved") || (userAppStatusFilter === "rejected" && columnKey === "rejected") || (userAppStatusFilter === "review" && columnKey === "inReview") || (userAppStatusFilter === "pending" && columnKey === "pending")) ? (
                                <span className={cn("inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums text-white", metricValue === 0 ? "bg-slate-300 dark:bg-slate-700" : tone)}>{metricValue}</span>
                              ) : isLast && !metricsVisible ? (
                                <div className="flex justify-end gap-5 pr-3">{cluster}</div>
                              ) : null}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })()}
                   {!collapsedUserGroups.includes(group.key) && group.users.map((user) => (
                  <tr
                    key={user.id}
                    className={cn(
                      "transition-colors hover:bg-muted/40",
                      userGroupBy !== "none" && "bg-slate-50/60 dark:bg-slate-900/40 border-l-2 border-l-[#FF6900]/40",
                      selectedTableUserIds.includes(user.id) && "bg-primary/5",
                    )}
                  >
                    <td className="p-3">
                      <Checkbox
                        checked={selectedTableUserIds.includes(user.id)}
                        onCheckedChange={() => toggleSelectUser(user.id)}
                      />
                    </td>
                    {userColumnOrder.map((colKey) => {
                      if (!visibleColumns[colKey]) return null;
                      switch (colKey) {
                        case "user":
                          return (
                            <td
                              key="user"
                              className="p-3 cursor-pointer group"
                              onClick={() =>
                                void navigate({
                                  to: "/admin/settings/user-details",
                                  search: { userId: user.id },
                                })
                              }
                            >
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={getUserAvatarUrl(user)}
                                  alt={user.name}
                                  className="h-8 w-8 rounded-full object-cover shrink-0 border border-border/40 group-hover:border-primary/50 transition-colors"
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-foreground whitespace-normal break-words group-hover:text-primary transition-colors">
                                    {lang === "ml" ? user.nameMl || user.name : user.name}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground whitespace-normal break-words">
                                    {userListDesignation(user, lang)}
                                  </p>
                                </div>
                              </div>
                            </td>
                          );
                        case "role":
                          const displayRole = user.assignedRole === "Other Specific Role" ? "Specific Role" : user.assignedRole;
                          return (
                            <td key="role" className="p-3 whitespace-nowrap">
                              {displayRole && displayRole !== "Unassigned" && displayRole !== "Not Assigned" ? (
                                <span className="inline-flex items-center rounded-md border border-border/80 bg-background px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-2xs">
                                  {displayRole}
                                </span>
                              ) : (
                                <span className="text-foreground font-semibold text-xs px-2">
                                  <span aria-label={tr("Unassigned", "റോൾ നൽകിയിട്ടില്ല")}>__</span>
                                </span>
                              )}
                            </td>
                          );
                        case "orgDistrict":
                        case "region":
                        case "mandalam":
                        case "area":
                        case "localBody":
                        case "ward": {
                          const value = userListLocation(user, colKey, lang);
                          return <td key={colKey} className="p-3 text-muted-foreground"><span className="block max-w-[220px] whitespace-normal break-words" title={value || tr("Not available", "ലഭ്യമല്ല")}>{value || "—"}</span></td>;
                        }
                        case "contact":
                          return (
                            <td key="contact" className="p-3 text-muted-foreground whitespace-nowrap">
                              <p className="font-sans tabular-nums text-foreground">{user.mobile}</p>
                            </td>
                          );
                        case "status":
                          return (
                            <td key="status" className="p-3 whitespace-nowrap">
                              <span
                                className={cn(
                                  "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold",
                                  user.status === "Active" || user.status === "Verified"
                                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300"
                                    : "border-rose-500/20 bg-rose-500/10 text-rose-600 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300",
                                )}
                              >
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "mr-1 h-2 w-2 shrink-0 rounded-full",
                                    user.status === "Active" || user.status === "Verified"
                                      ? "bg-emerald-600 dark:bg-emerald-400"
                                      : "bg-rose-600 dark:bg-rose-400",
                                  )}
                                />
                                {user.status === "Active" || user.status === "Verified"
                                  ? tr("Active", "സജീവം")
                                  : tr("Inactive", "നിർജ്ജീവം")}
                              </span>
                            </td>
                          );
                        case "applications": {
                          const metrics = getUserMetrics(user);
                          return (
                            <td key="applications" className="p-3 text-center whitespace-nowrap">
                              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-slate-800 dark:text-slate-100 bg-amber-500/10 dark:bg-amber-500/20 rounded-full">
                                {metrics.applications.toLocaleString()}
                              </span>
                            </td>
                          );
                        }
                        case "approved": {
                          const metrics = getUserMetrics(user);
                          return (
                            <td key="approved" className="p-3 text-center whitespace-nowrap">
                              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-[#00a651] dark:bg-emerald-600 rounded-full shadow-2xs">
                                {metrics.approved.toLocaleString()}
                              </span>
                            </td>
                          );
                        }
                        case "rejected": {
                          const metrics = getUserMetrics(user);
                          return (
                            <td key="rejected" className="p-3 text-center whitespace-nowrap">
                              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-[#e11d48] dark:bg-rose-600 rounded-full shadow-2xs">
                                {metrics.rejected.toLocaleString()}
                              </span>
                            </td>
                          );
                        }
                        case "inReview": {
                          const metrics = getUserMetrics(user);
                          return (
                            <td key="inReview" className="p-3 text-center whitespace-nowrap">
                              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-[#0284c7] dark:bg-sky-500 rounded-full shadow-2xs">
                                {metrics.inReview.toLocaleString()}
                              </span>
                            </td>
                          );
                        }
                        case "pending": {
                          const metrics = getUserMetrics(user);
                          return (
                            <td key="pending" className="p-3 text-center whitespace-nowrap">
                              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-[#d97706] dark:bg-amber-500 rounded-full shadow-2xs">
                                {metrics.pending.toLocaleString()}
                              </span>
                            </td>
                          );
                        }
                        case "actions":
                          return (
                            <td key="actions" className="p-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end">
                                 <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button
                                      type="button"
                                      aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                      className="h-7 w-7 inline-flex items-center justify-center rounded-full border border-orange-200/70 dark:border-slate-700 bg-orange-50/50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-orange-100/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                    >
                                      <MoreVertical className="h-4 w-4" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-52 shadow-md">
                                    <DropdownMenuItem
                                      onClick={() =>
                                        void navigate({
                                          to: "/admin/settings/user-details",
                                          search: { userId: user.id },
                                        })
                                      }
                                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                                    >
                                      <Eye className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                                      {tr("View User Details", "ഉപയോക്താവിന്റെ വിവരങ്ങൾ കാണുക")}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => openEditUser(user)}
                                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                                    >
                                      <Pencil className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                                      {tr("Edit User", "ഉപയോക്താവിനെ തിരുത്തുക")}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        void navigate({
                                          to: "/admin/settings/assign-role",
                                          search: { userId: user.id },
                                        })
                                      }
                                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                                    >
                                      <UserPlus className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                      {tr("Assign Role", "റോൾ നൽകുക")}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        const cleanMobile = user.mobile ? user.mobile.replace(/[^0-9]/g, "").slice(-10) : "";
                                        void navigate({
                                          to: "/admin/whatsapp",
                                          search: cleanMobile ? { phone: cleanMobile } : undefined,
                                        });
                                      }}
                                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                      {tr("Message User", "യൂസർക്ക് സന്ദേശം")}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        const rawDigits = user.mobile?.replace(/[^0-9]/g, "") || "9447012345";
                                        const formattedPhone = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
                                        window.open(`https://wa.me/${formattedPhone}`, "_blank");
                                      }}
                                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                                    >
                                      <svg
                                        viewBox="0 0 24 24"
                                        className="h-3.5 w-3.5 shrink-0"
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
                                      {tr("WhatsApp to User", "യൂസർക്ക് വാട്ട്സ്ആപ്പ്")}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => handleToggleUserStatus(user)}
                                      className="cursor-pointer gap-2.5 text-xs font-semibold"
                                    >
                                      <Power className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                                      {user.status === "Active" || user.status === "Verified"
                                        ? tr("Deactivate user", "ഉപയോക്താവിനെ നിർജ്ജീവമാക്കുക")
                                        : tr("Activate user", "ഉപയോക്താവിനെ സജീവമാക്കുക")}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => handleDeleteUser(user)}
                                      className="cursor-pointer gap-2.5 text-xs font-semibold text-destructive focus:text-destructive"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      {tr("Delete User", "ഉപയോക്താവിനെ ഡിലീറ്റ് ചെയ്യുക")}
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
        ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Users Pagination Footer */}
          {filteredUsers.length > 0 && userGroupBy === "none" && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 px-4 py-3 text-xs text-muted-foreground font-semibold bg-muted/10">
              <div>
                {lang === "ml"
                  ? `${filteredUsers.length} ഉപയോക്താക്കളിൽ ${Math.min((userPage - 1) * 12 + 1, filteredUsers.length)} മുതൽ ${Math.min(userPage * 12, filteredUsers.length)} വരെ കാണിക്കുന്നു`
                  : `Showing ${Math.min((userPage - 1) * 12 + 1, filteredUsers.length)} to ${Math.min(userPage * 12, filteredUsers.length)} of ${filteredUsers.length} users`}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={userPage === 1}
                  onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                  className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {lang === "ml" ? "മുൻപത്തെ" : "Previous"}
                </button>

                <div className="flex items-center gap-1 px-1">
                  {getPageNumbers(userPage, totalUserPages).map((page, idx) =>
                    page === "..." ? (
                      <span key={`ellipsis-user-${idx}`} className="px-1 text-slate-400 font-bold">
                        ...
                      </span>
                    ) : (
                      <button
                        key={`user-page-${page}`}
                        type="button"
                        onClick={() => setUserPage(Number(page))}
                        className={`h-7 w-7 rounded-md text-xs font-bold transition-all cursor-pointer ${
                          userPage === page
                            ? "bg-[#FF6900] text-white shadow-xs"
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
                  disabled={userPage === totalUserPages}
                  onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}
                  className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {lang === "ml" ? "അടുത്തത്" : "Next"}
                </button>
              </div>
            </div>
          )}
          </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            <div className="overflow-x-auto desktop-hide-scrollbar">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-900/70 font-bold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3 w-10">
                      <Checkbox
                        checked={
                          filteredDesignations.length > 0 &&
                          selectedDesignationIds.length === filteredDesignations.length
                        }
                        onCheckedChange={(checked) => handleSelectAllDesignations(!!checked)}
                        aria-label="Select all designations"
                      />
                    </th>
                    {designationColumnOrder.map((colKey) => {
                      if (!visibleDesignationColumns[colKey]) return null;
                      const meta = DESIGNATION_COLUMNS_META.find((c) => c.key === colKey);
                      if (!meta) return null;
                      return (
                        <th
                          key={colKey}
                          className={`p-3 ${colKey === "actions" ? "text-right" : ""}`}
                        >
                          {tr(meta.en.toUpperCase(), meta.ml)}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-semibold">
                  {filteredDesignations.length === 0 ? (
                    <tr>
                      <td
                        colSpan={1 + designationColumnOrder.filter((c) => visibleDesignationColumns[c]).length}
                        className="py-8 text-center text-muted-foreground text-xs font-semibold"
                      >
                        {tr("No designations found.", "തസ്തികകൾ ഒന്നും കണ്ടെത്തിയില്ല.")}
                      </td>
                    </tr>
                  ) : (
                    paginatedDesignations.map((desig, desigIdx) => {
                      const isSelected = selectedDesignationIds.includes(desig.id);
                      const realIndex = designationsList.findIndex((d) => d.id === desig.id);
                      const userCount = getDesignationUserCount(desig.name);
                      const canMoveUp =
                        realIndex > 0 &&
                        designationsList.slice(0, realIndex).some((d) => d.orgLevel === desig.orgLevel);
                      const canMoveDown =
                        realIndex >= 0 &&
                        realIndex < designationsList.length - 1 &&
                        designationsList.slice(realIndex + 1).some((d) => d.orgLevel === desig.orgLevel);
                      return (
                        <tr
                          key={desig.id}
                          className={cn(
                            "hover:bg-muted/30 transition-colors",
                            isSelected && "bg-primary/[0.04]"
                          )}
                        >
                          <td className="p-3 w-10">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) =>
                                handleToggleSingleDesignationSelect(desig.id, !!checked)
                              }
                              aria-label={`Select ${desig.name}`}
                            />
                          </td>
                          {designationColumnOrder.map((colKey) => {
                            if (!visibleDesignationColumns[colKey]) return null;
                            switch (colKey) {
                              case "designation":
                                return (
                                  <td key="designation" className="p-3 font-bold text-foreground">
                                    {desig.name}
                                  </td>
                                );
                              case "orgLevel":
                                return (
                                  <td key="orgLevel" className="p-3">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-900 border border-amber-200">
                                        {desig.orgLevel}
                                      </span>
                                    </div>
                                  </td>
                                );
                              case "users":
                                return (
                                  <td key="users" className="p-3">
                                    <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-extrabold text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                                      <Users className="h-3.5 w-3.5 text-slate-500" />
                                      <span>{userCount.toLocaleString("en-IN")}</span>
                                    </span>
                                  </td>
                                );
                              case "status":
                                return (
                                  <td key="status" className="p-3">
                                    <span
                                      className={cn(
                                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold",
                                        desig.status === "Active"
                                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                          : "bg-slate-100 text-slate-600 border border-slate-200",
                                      )}
                                    >
                                      <span
                                        className={cn(
                                          "h-1.5 w-1.5 rounded-full",
                                          desig.status === "Active" ? "bg-emerald-500" : "bg-slate-400",
                                        )}
                                      />
                                      {desig.status === "Active" ? tr("Active", "സജീവം") : tr("Disabled", "നിർജ്ജീവം")}
                                    </span>
                                  </td>
                                );
                              case "actions":
                                return (
                                  <td key="actions" className="p-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <div className="inline-flex items-center gap-0.5 border border-border/70 rounded-full p-0.5 bg-white dark:bg-slate-800">
                                        <Button
                                          type="button"
                                          size="icon"
                                          variant="ghost"
                                          disabled={!canMoveUp}
                                          onClick={() => handleMoveDesignationUp(realIndex)}
                                          title={tr("Move Up in Rank", "മുകളിലേക്ക് നീക്കുക")}
                                          className="h-6 w-6 rounded-full text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                                        >
                                          <ChevronUp className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                          type="button"
                                          size="icon"
                                          variant="ghost"
                                          disabled={!canMoveDown}
                                          onClick={() => handleMoveDesignationDown(realIndex)}
                                          title={tr("Move Down in Rank", "താഴേക്ക് നീക്കുക")}
                                          className="h-6 w-6 rounded-full text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                                        >
                                          <ChevronDown className="h-3.5 w-3.5" />
                                        </Button>
                                      </div>

                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <button
                                            type="button"
                                            aria-label={tr("More actions", "കൂടുതൽ നടപടികൾ")}
                                            className="h-7 w-7 inline-flex items-center justify-center rounded-full border border-orange-200/70 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-orange-100/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                          >
                                            <MoreVertical className="h-4 w-4" />
                                          </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-44 text-xs">
                                          <DropdownMenuItem
                                            disabled={!canMoveUp}
                                            onClick={() => handleMoveDesignationUp(realIndex)}
                                            className="gap-2 font-semibold cursor-pointer"
                                          >
                                            <ChevronUp className="h-3.5 w-3.5 text-slate-500" />
                                            <span>{tr("Move Up in Rank", "മുകളിലേക്ക് നീക്കുക")}</span>
                                          </DropdownMenuItem>
                                          <DropdownMenuItem
                                            disabled={!canMoveDown}
                                            onClick={() => handleMoveDesignationDown(realIndex)}
                                            className="gap-2 font-semibold cursor-pointer"
                                          >
                                            <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                                            <span>{tr("Move Down in Rank", "താഴേക്ക് നീക്കുക")}</span>
                                          </DropdownMenuItem>
                                          <DropdownMenuSeparator />
                                          <DropdownMenuItem
                                            onClick={() => handleOpenEditDesignation(desig)}
                                            className="gap-2 font-semibold cursor-pointer"
                                          >
                                            <Pencil className="h-3.5 w-3.5 text-slate-500" />
                                            <span>{tr("Edit", "തിരുത്തുക")}</span>
                                          </DropdownMenuItem>
                                          <DropdownMenuItem
                                            onClick={() => handleToggleDesignationStatus(desig)}
                                            className="gap-2 font-semibold cursor-pointer"
                                          >
                                            <Power className="h-3.5 w-3.5 text-slate-500" />
                                            <span>
                                              {desig.status === "Active"
                                                ? tr("Disable", "നിർജ്ജീവമാക്കുക")
                                                : tr("Enable", "സജീവമാക്കുക")}
                                            </span>
                                          </DropdownMenuItem>
                                          <DropdownMenuSeparator />
                                          <DropdownMenuItem
                                            onClick={() => handleDeleteDesignation(desig)}
                                            className="gap-2 font-semibold text-destructive focus:text-destructive cursor-pointer"
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            <span>{tr("Delete", "നീക്കം ചെയ്യുക")}</span>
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
                    })
                  )}
                </tbody>
            </table>
          </div>

          {/* Designations Pagination Footer */}
          {filteredDesignations.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border p-3 text-xs text-muted-foreground font-semibold bg-muted/20">
              <div>
                {lang === "ml"
                  ? `${filteredDesignations.length} തസ്തികകളിൽ ${Math.min((designationPage - 1) * 12 + 1, filteredDesignations.length)} മുതൽ ${Math.min(designationPage * 12, filteredDesignations.length)} വരെ കാണിക്കുന്നു`
                  : `Showing ${Math.min((designationPage - 1) * 12 + 1, filteredDesignations.length)} to ${Math.min(designationPage * 12, filteredDesignations.length)} of ${filteredDesignations.length} designations`}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={designationPage === 1}
                  onClick={() => setDesignationPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {lang === "ml" ? "മുൻപത്തെ" : "Previous"}
                </button>

                <div className="flex items-center gap-1 px-1">
                  {getPageNumbers(designationPage, totalDesignationPages).map((page, idx) =>
                    page === "..." ? (
                      <span key={`ellipsis-desig-${idx}`} className="px-1 text-slate-400 font-bold">
                        ...
                      </span>
                    ) : (
                      <button
                        key={`desig-page-${page}`}
                        type="button"
                        onClick={() => setDesignationPage(Number(page))}
                        className={`h-7 w-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          designationPage === page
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
                  disabled={designationPage === totalDesignationPages}
                  onClick={() => setDesignationPage((p) => Math.min(totalDesignationPages, p + 1))}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {lang === "ml" ? "അടുത്തത്" : "Next"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      </div>



      {/* Create / Edit Designation Dialog */}
      <Dialog open={designationDialogOpen} onOpenChange={setDesignationDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white text-zinc-900 border-border dark:bg-zinc-900 dark:text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-foreground">
              {editingDesignation
                ? tr("Edit Designation", "തസ്തിക തിരുത്തുക")
                : tr("Create New Designation", "പുതിയ തസ്തിക സൃഷ്ടിക്കുക")}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {tr(
                "Provide a designation name, organisation level, and parent designation.",
                "തസ്തികയുടെ നാമവും സംഘടനാ തലവും രക്ഷാ തസ്തികയും നൽകുക."
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <label className="block font-bold text-foreground">
                {tr("Designation Name", "തസ്തിക നാമം")} <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={designationForm.name}
                onChange={(e) => setDesignationForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder={tr("e.g. President", "ഉദാ. പ്രസിഡന്റ്")}
                className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none dark:bg-zinc-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-foreground">
                {tr("Organisation Level", "സംഘടനാ തലം")} <span className="text-destructive">*</span>
              </label>
              <select
                value={designationForm.orgLevel}
                onChange={(e) =>
                  setDesignationForm((prev) => ({
                    ...prev,
                    orgLevel: e.target.value,
                    parentDesignation: "",
                  }))
                }
                className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer dark:bg-zinc-800"
              >
                {ORG_LEVEL_OPTIONS_LIST.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {tr(opt.en, opt.ml)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-foreground">
                {tr("Parent Designation", "രക്ഷാ തസ്തിക (Parent Designation)")}
              </label>
              <select
                value={designationForm.parentDesignation}
                onChange={(e) => setDesignationForm((prev) => ({ ...prev, parentDesignation: e.target.value }))}
                className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer dark:bg-zinc-800"
              >
                <option value="">{tr("None (Top Level Designation)", "ഒന്നുമില്ല (പരമോന്നത തസ്തിക)")}</option>
                {designationsList
                  .filter(
                    (d) =>
                      d.orgLevel === designationForm.orgLevel &&
                      (!editingDesignation || d.id !== editingDesignation.id),
                  )
                  .map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDesignationDialogOpen(false)}
              className="h-9 text-xs font-bold cursor-pointer"
            >
              {tr("Cancel", "റദ്ദാക്കുക")}
            </Button>
            <Button
              type="button"
              onClick={handleSaveDesignation}
              className="h-9 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
            >
              {editingDesignation
                ? tr("Save Changes", "മാറ്റങ്ങൾ സംരക്ഷിക്കുക")
                : tr("Create Designation", "തസ്തിക സൃഷ്ടിക്കുക")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create / Edit Location Dialog */}
      <Dialog open={locationModalOpen} onOpenChange={setLocationModalOpen}>
        <DialogContent className="sm:max-w-md bg-white text-zinc-900 border-border dark:bg-zinc-900 dark:text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-foreground">
              {editingLocationItem
                ? tr("Edit Location Entry", "ലൊക്കേഷൻ വിവരങ്ങൾ തിരുത്തുക")
                : tr(
                    `Create ${
                      locationModalType === "org-levels"
                        ? "Organisation Level"
                        : locationModalType === "region"
                        ? "Region"
                        : locationModalType === "org-district"
                        ? "Organisation District"
                        : locationModalType === "mandalam"
                        ? "Mandalam"
                        : locationModalType === "area"
                        ? "Area"
                        : "Booth"
                    }`,
                    `പുതിയ ${
                      locationModalType === "org-levels"
                        ? "സംഘടനാ തലം"
                        : locationModalType === "region"
                        ? "മേഖല"
                        : locationModalType === "org-district"
                        ? "സംഘടനാ ജില്ല"
                        : locationModalType === "mandalam"
                        ? "മണ്ഡലം"
                        : locationModalType === "area"
                        ? "ഏരിയ"
                        : "ബൂത്ത്"
                    } സൃഷ്ടിക്കുക`,
                  )}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {tr(
                "Enter details for this location entry below.",
                "ഈ ലൊക്കേഷൻ എൻട്രിയുടെ വിവരങ്ങൾ താഴെ നൽകുക.",
              )}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveLocationItem} className="space-y-4 py-2 text-xs">
            {locationModalType === "booth" && (
              <div className="space-y-1.5">
                <label className="block font-bold text-foreground">{tr("Booth Number", "ബൂത്ത് നമ്പർ")}</label>
                <input
                  type="text"
                  value={locationForm.number}
                  onChange={(e) => setLocationForm((p) => ({ ...p, number: e.target.value }))}
                  placeholder="e.g. Booth 104"
                  className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none dark:bg-zinc-800"
                />
              </div>
            )}

            {locationModalType === "org-levels" ? (
              <>
                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Level Name", "തലം പേര്")} <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    value={locationForm.name}
                    onChange={(e) => setLocationForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Sub-District / Sector"
                    required
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none dark:bg-zinc-800"
                  />
                  {locationOrgLevels.some(
                    (lvl) =>
                      lvl.id !== editingLocationItem?.id &&
                      lvl.name.trim().toLowerCase() === locationForm.name.trim().toLowerCase() &&
                      locationForm.name.trim().length > 0
                  ) && (
                    <p className="text-[11px] font-semibold text-destructive">
                      {tr("Level Name already exists in the organization hierarchy", "ഈ പേരിൽ ഒരു തലം നിലവിലുണ്ട്")}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Scope", "പരിധി")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.scope}
                    onChange={(e) => setLocationForm((p) => ({ ...p, scope: e.target.value }))}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    <option value="Statewide">{tr("Statewide", "സംസ്ഥാനതലം")}</option>
                    <option value="Regional">{tr("Regional", "മേഖലാതലം")}</option>
                    <option value="District">{tr("District", "ജില്ലാതലം")}</option>
                    <option value="Local">{tr("Local", "പ്രാദേശികതലം")}</option>
                    <option value="Booth Level">{tr("Booth Level", "ബൂത്ത് തലം")}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Hierarchy Position", "ഹയരാർക്കി സ്ഥാനം")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.hierarchyPos}
                    onChange={(e) => setLocationForm((p) => ({ ...p, hierarchyPos: Number(e.target.value) }))}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    <option value={0}>
                      {tr("1. At Top (Above ", "1. ഉയർന്ന തലത്തിൽ (")}
                      {locationOrgLevels[0]?.name || "State"}
                      {tr(")", ")")}
                    </option>
                    {locationOrgLevels.map((lvl, idx) => {
                      const nextLvl = locationOrgLevels[idx + 1];
                      if (nextLvl) {
                        return (
                          <option key={lvl.id} value={idx + 1}>
                            {idx + 2}. {tr("Insert Between ", "ഇടയിൽ ചേർക്കുക: ")}
                            {lvl.name} {tr("and ", "മറ്റും ")}
                            {nextLvl.name}
                          </option>
                        );
                      }
                      return (
                        <option key={lvl.id} value={idx + 1}>
                          {idx + 2}. {tr("At Bottom (Below ", "താഴെ തലത്തിൽ (")}
                          {lvl.name}
                          {tr(")", ")")}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {(() => {
                  const pos = Number(locationForm.hierarchyPos ?? locationOrgLevels.length);
                  const parentLevel = pos > 0 ? locationOrgLevels[pos - 1]?.name : null;
                  const childLevel = pos < locationOrgLevels.length ? locationOrgLevels[pos]?.name : null;
                  return (
                    <div className="rounded-lg border border-border bg-zinc-50 dark:bg-zinc-800/50 p-3 space-y-2">
                      <div className="font-bold text-muted-foreground text-[11px] uppercase tracking-wider">
                        {tr("Hierarchy Preview", "ഹയരാർക്കി പ്രിവ്യൂ")}
                      </div>
                      <div className="flex items-center gap-2 text-xs flex-wrap font-semibold">
                        <span className="px-2.5 py-1 rounded bg-white dark:bg-zinc-800 border border-border text-muted-foreground">
                          {parentLevel ? parentLevel : tr("Top Level (Root)", "ഉയർന്ന തലം")}
                        </span>
                        <span className="text-primary font-bold">→</span>
                        <span className="px-3 py-1 rounded bg-primary text-primary-foreground font-bold shadow-none">
                          {locationForm.name.trim() || tr("New Level", "പുതിയ തലം")}
                          <span className="ml-1.5 text-[10px] opacity-80">({locationForm.scope})</span>
                        </span>
                        <span className="text-primary font-bold">→</span>
                        <span className="px-2.5 py-1 rounded bg-white dark:bg-zinc-800 border border-border text-muted-foreground">
                          {childLevel ? childLevel : tr("Bottom Level (End)", "താഴ്ന്ന തലം")}
                        </span>
                      </div>
                      <div className="text-[11px] text-muted-foreground pt-1 flex justify-between border-t border-border/50">
                        <span>
                          {tr("Parent Level", "രക്ഷിതാവ് തലം")}: <strong>{parentLevel || tr("None (Root)", "ഒന്നുമില്ല")}</strong>
                        </span>
                        <span>
                          {tr("Child Level", "കീഴ് തലം")}: <strong>{childLevel || tr("None (Terminal)", "ഒന്നുമില്ല")}</strong>
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-800 dark:text-amber-200 space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    {tr("Hierarchy Mapping Protection", "മാപ്പിംഗ് സംരക്ഷണ അറിയിപ്പ്")}
                  </div>
                  <p>
                    {tr(
                      "Saving will insert the new level into the organizational hierarchy. Existing location records, users, roles, permissions, and hierarchy relationships will be preserved.",
                      "രൂപീകരണം നടത്തുമ്പോൾ നിലവിലുള്ള എല്ലാ ലൊക്കേഷൻ വിവരങ്ങളും ഉപയോക്താക്കളെയും റോളുകളെയും അനുമതികളെയും സംരക്ഷിക്കും."
                    )}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">{tr("Name (English)", "പേര് (ഇംഗ്ലീഷ്)")} <span className="text-destructive">*</span></label>
                  <input
                    type="text"
                    value={locationForm.name}
                    onChange={(e) => setLocationForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. South Region / Nemom"
                    required
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none dark:bg-zinc-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">{tr("Name (Malayalam)", "പേര് (മലയാളം)")}</label>
                  <input
                    type="text"
                    value={locationForm.nameMl}
                    onChange={(e) => setLocationForm((p) => ({ ...p, nameMl: e.target.value }))}
                    placeholder="e.g. നെമവും"
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none dark:bg-zinc-800"
                  />
                </div>
              </>
            )}

            {locationModalType === "region" && (
              <div className="space-y-1.5">
                <label className="block font-bold text-foreground">{tr("Scope", "പരിധി")}</label>
                <input
                  type="text"
                  value={locationForm.scope}
                  onChange={(e) => setLocationForm((p) => ({ ...p, scope: e.target.value }))}
                  placeholder={tr("e.g. 10 Organisational Districts (48 Mandalams)", "ഉദാ. 10 സംഘടനാ ജില്ലകൾ (48 മണ്ഡലങ്ങൾ)")}
                  className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none dark:bg-zinc-800"
                />
              </div>
            )}

            {locationModalType === "org-district" && (
              <div className="space-y-1.5">
                <label className="block font-bold text-foreground">
                  {tr("Region", "മേഖല")} <span className="text-destructive">*</span>
                </label>
                <select
                  value={locationForm.region}
                  onChange={(e) => setLocationForm((p) => ({ ...p, region: e.target.value }))}
                  className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                >
                  <option value="North">{tr("Northern Region", "വടക്കൻ മേഖല")}</option>
                  <option value="Central">{tr("Central Region", "മധ്യ മേഖല")}</option>
                  <option value="South">{tr("Southern Region", "തെക്കൻ മേഖല")}</option>
                </select>
              </div>
            )}

            {locationModalType === "mandalam" && (
              <>
                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Region", "മേഖല")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.region}
                    onChange={(e) => {
                      const newRegion = e.target.value;
                      const defaultOrgDistrict =
                        newRegion === "North"
                          ? "Kasaragod"
                          : newRegion === "Central"
                          ? "Palakkad East"
                          : "Alappuzha North";
                      setLocationForm((p) => ({
                        ...p,
                        region: newRegion,
                        orgDistrict: defaultOrgDistrict,
                      }));
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    <option value="North">{tr("Northern Region", "വടക്കൻ മേഖല")}</option>
                    <option value="Central">{tr("Central Region", "മധ്യ മേഖല")}</option>
                    <option value="South">{tr("Southern Region", "തെക്കൻ മേഖല")}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Organisation District", "സംഘടനാ ജില്ല")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.orgDistrict}
                    onChange={(e) => setLocationForm((p) => ({ ...p, orgDistrict: e.target.value }))}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    {(locationForm.region === "North"
                      ? [
                          "Kasaragod",
                          "Kannur North",
                          "Kannur South",
                          "Wayanad",
                          "Kozhikode City",
                          "Kozhikode North",
                          "Kozhikode Rural",
                          "Malappuram Central",
                          "Malappuram East",
                          "Malappuram West",
                        ]
                      : locationForm.region === "Central"
                      ? [
                          "Palakkad East",
                          "Palakkad West",
                          "Thrissur City",
                          "Thrissur North",
                          "Thrissur South",
                          "Ernakulam City",
                          "Ernakulam North",
                          "Ernakulam East",
                          "Idukki North",
                          "Idukki South",
                          "Kottayam East",
                          "Kottayam West",
                        ]
                      : [
                          "Alappuzha North",
                          "Alappuzha South",
                          "Pathanamthitta",
                          "Kollam East",
                          "Kollam West",
                          "Thiruvananthapuram City",
                          "Thiruvananthapuram North",
                          "Thiruvananthapuram South",
                        ]
                    ).map((od) => (
                      <option key={od} value={od}>
                        {od}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {locationModalType === "area" && (
              <>
                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Region", "മേഖല")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.region}
                    onChange={(e) => {
                      const newRegion = e.target.value;
                      const defaultOrgDistrict =
                        newRegion === "North"
                          ? "Kasaragod"
                          : newRegion === "Central"
                          ? "Palakkad East"
                          : "Alappuzha North";
                      const defaultMandalam =
                        newRegion === "North"
                          ? "Manjeshwar"
                          : newRegion === "Central"
                          ? "Mannarkkad"
                          : "Aroor";
                      setLocationForm((p) => ({
                        ...p,
                        region: newRegion,
                        orgDistrict: defaultOrgDistrict,
                        mandalam: defaultMandalam,
                      }));
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    <option value="North">{tr("Northern Region", "വടക്കൻ മേഖല")}</option>
                    <option value="Central">{tr("Central Region", "മധ്യ മേഖല")}</option>
                    <option value="South">{tr("Southern Region", "തെക്കൻ മേഖല")}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Organisation District", "സംഘടനാ ജില്ല")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.orgDistrict}
                    onChange={(e) => {
                      const newDistrict = e.target.value;
                      const matchingMandalam = locationMandalamsState.find(
                        (m) => (m as any).orgDistrict === newDistrict
                      );
                      setLocationForm((p) => ({
                        ...p,
                        orgDistrict: newDistrict,
                        mandalam: matchingMandalam ? matchingMandalam.name : p.mandalam,
                      }));
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    {(locationForm.region === "North"
                      ? [
                          "Kasaragod",
                          "Kannur North",
                          "Kannur South",
                          "Wayanad",
                          "Kozhikode City",
                          "Kozhikode North",
                          "Kozhikode Rural",
                          "Malappuram Central",
                          "Malappuram East",
                          "Malappuram West",
                        ]
                      : locationForm.region === "Central"
                      ? [
                          "Palakkad East",
                          "Palakkad West",
                          "Thrissur City",
                          "Thrissur North",
                          "Thrissur South",
                          "Ernakulam City",
                          "Ernakulam North",
                          "Ernakulam East",
                          "Idukki North",
                          "Idukki South",
                          "Kottayam East",
                          "Kottayam West",
                        ]
                      : [
                          "Alappuzha North",
                          "Alappuzha South",
                          "Pathanamthitta",
                          "Kollam East",
                          "Kollam West",
                          "Thiruvananthapuram City",
                          "Thiruvananthapuram North",
                          "Thiruvananthapuram South",
                        ]
                    ).map((od) => (
                      <option key={od} value={od}>
                        {od}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Mandalam", "മണ്ഡലം")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.mandalam}
                    onChange={(e) => setLocationForm((p) => ({ ...p, mandalam: e.target.value }))}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    {locationMandalamsState
                      .filter((m) => !locationForm.orgDistrict || (m as any).orgDistrict === locationForm.orgDistrict)
                      .map((m) => (
                        <option key={m.id} value={m.name}>
                          {lang === "ml" ? m.nameMl : m.name}
                        </option>
                      ))}
                  </select>
                </div>
              </>
            )}

            {locationModalType === "booth" && (
              <>
                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Region", "മേഖല")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.region}
                    onChange={(e) => {
                      const newRegion = e.target.value;
                      const defaultOrgDistrict =
                        newRegion === "North"
                          ? "Kasaragod"
                          : newRegion === "Central"
                          ? "Palakkad East"
                          : "Alappuzha North";
                      const defaultMandalam =
                        newRegion === "North"
                          ? "Manjeshwar"
                          : newRegion === "Central"
                          ? "Mannarkkad"
                          : "Aroor";
                      const defaultArea =
                        newRegion === "North"
                          ? "Manjeshwar Central"
                          : newRegion === "Central"
                          ? "Mannarkkad Central"
                          : "Aroor Central";
                      setLocationForm((p) => ({
                        ...p,
                        region: newRegion,
                        orgDistrict: defaultOrgDistrict,
                        mandalam: defaultMandalam,
                        area: defaultArea,
                      }));
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    <option value="North">{tr("Northern Region", "വടക്കൻ മേഖല")}</option>
                    <option value="Central">{tr("Central Region", "മധ്യ മേഖല")}</option>
                    <option value="South">{tr("Southern Region", "തെക്കൻ മേഖല")}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Organisation District", "സംഘടനാ ജില്ല")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.orgDistrict}
                    onChange={(e) => {
                      const newDistrict = e.target.value;
                      const matchingMandalam = locationMandalamsState.find(
                        (m) => (m as any).orgDistrict === newDistrict
                      );
                      const mandalamName = matchingMandalam ? matchingMandalam.name : "Manjeshwar";
                      const matchingArea = locationAreasState.find(
                        (a) => (a as any).mandalam === mandalamName
                      );
                      setLocationForm((p) => ({
                        ...p,
                        orgDistrict: newDistrict,
                        mandalam: mandalamName,
                        area: matchingArea ? matchingArea.name : p.area,
                      }));
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    {(locationForm.region === "North"
                      ? [
                          "Kasaragod",
                          "Kannur North",
                          "Kannur South",
                          "Wayanad",
                          "Kozhikode City",
                          "Kozhikode North",
                          "Kozhikode Rural",
                          "Malappuram Central",
                          "Malappuram East",
                          "Malappuram West",
                        ]
                      : locationForm.region === "Central"
                      ? [
                          "Palakkad East",
                          "Palakkad West",
                          "Thrissur City",
                          "Thrissur North",
                          "Thrissur South",
                          "Ernakulam City",
                          "Ernakulam North",
                          "Ernakulam East",
                          "Idukki North",
                          "Idukki South",
                          "Kottayam East",
                          "Kottayam West",
                        ]
                      : [
                          "Alappuzha North",
                          "Alappuzha South",
                          "Pathanamthitta",
                          "Kollam East",
                          "Kollam West",
                          "Thiruvananthapuram City",
                          "Thiruvananthapuram North",
                          "Thiruvananthapuram South",
                        ]
                    ).map((od) => (
                      <option key={od} value={od}>
                        {od}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Mandalam", "മണ്ഡലം")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.mandalam}
                    onChange={(e) => {
                      const newMandalam = e.target.value;
                      const matchingArea = locationAreasState.find(
                        (a) => (a as any).mandalam === newMandalam
                      );
                      setLocationForm((p) => ({
                        ...p,
                        mandalam: newMandalam,
                        area: matchingArea ? matchingArea.name : p.area,
                      }));
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    {locationMandalamsState
                      .filter((m) => !locationForm.orgDistrict || (m as any).orgDistrict === locationForm.orgDistrict)
                      .map((m) => (
                        <option key={m.id} value={m.name}>
                          {lang === "ml" ? m.nameMl : m.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-foreground">
                    {tr("Area / Kendra", "ഏരിയ / കേന്ദ്രം")} <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={locationForm.area}
                    onChange={(e) => setLocationForm((p) => ({ ...p, area: e.target.value }))}
                    className="h-9 w-full rounded-lg border border-border bg-white px-3 font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer text-xs dark:bg-zinc-800"
                  >
                    {locationAreasState
                      .filter((a) => !locationForm.mandalam || (a as any).mandalam === locationForm.mandalam)
                      .map((a) => (
                        <option key={a.id} value={a.name}>
                          {lang === "ml" ? a.nameMl : a.name}
                        </option>
                      ))}
                    {locationAreasState.filter((a) => !locationForm.mandalam || (a as any).mandalam === locationForm.mandalam).length === 0 && (
                      <option value={locationForm.area || "General Area"}>
                        {locationForm.area || "General Area"}
                      </option>
                    )}
                  </select>
                </div>
              </>
            )}

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocationModalOpen(false)}
                className="h-9 text-xs font-bold cursor-pointer shadow-none border-border bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700"
              >
                {tr("Cancel", "റദ്ദാക്കുക")}
              </Button>
              <Button
                type="submit"
                className="h-9 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer shadow-none"
              >
                {editingLocationItem ? tr("Save Changes", "മാറ്റങ്ങൾ സംരക്ഷിക്കുക") : tr("Create Entry", "എൻട്രി സൃഷ്ടിക്കുക")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <RoleEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        editingRole={editingRole}
        affectedUsers={affectedUsers}
        draft={draft}
        setDraft={setDraft}
        errors={errors}
        expandedModules={expandedModules}
        setExpandedModules={setExpandedModules}
        onSave={saveRole}
        lang={lang}
      />

      <RoleViewDialog
        role={viewRole}
        onClose={() => setViewRole(null)}
        onEdit={openEdit}
        lang={lang}
      />

      <AssignRoleDialog
        role={assignTarget}
        onClose={() => setAssignTarget(null)}
        onSave={(count) => assignTarget && handleSaveAssignment(assignTarget.id, count)}
        lang={lang}
      />

      <StatusDialog
        role={statusTarget}
        acknowledged={reviewAcknowledged}
        setAcknowledged={setReviewAcknowledged}
        onClose={() => setStatusTarget(null)}
        onConfirm={confirmStatusChange}
        lang={lang}
      />

      {/* Create / Edit User Dialog */}
      <Dialog open={userEditorOpen} onOpenChange={setUserEditorOpen}>
        <DialogContent
          hideCloseButton
          className="sm:max-w-md bg-white text-slate-900 dark:bg-white dark:text-slate-900"
        >
          <DialogClose className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
          <DialogHeader>
            <DialogTitle>
              {editingUser
                ? tr("Edit User", "ഉപയോക്താവിനെ തിരുത്തുക")
                : tr("Create New User", "പുതിയ ഉപയോക്താവിനെ ചേർക്കുക")}
            </DialogTitle>
            <DialogDescription>
              {tr(
                "Fill in the details for the user account below.",
                "താഴെ നൽകിയിരിക്കുന്ന ഉപയോക്തൃ വിവരങ്ങൾ പൂരിപ്പിക്കുക.",
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div>
              <label className="block font-bold text-foreground mb-1">
                {tr("Full Name", "പൂർണ്ണ നാമം")} *
              </label>
              <input
                type="text"
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                placeholder="e.g. Ramesh Kumar"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-bold text-foreground mb-1">
                {tr("Designation", "പദവി")}
              </label>
              <input
                type="text"
                value={userForm.designationEn}
                onChange={(e) => setUserForm({ ...userForm, designationEn: e.target.value })}
                placeholder="e.g. District Coordinator"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  {tr("Mobile", "മൊബൈൽ")}
                </label>
                <input
                  type="text"
                  value={userForm.mobile}
                  onChange={(e) => setUserForm({ ...userForm, mobile: e.target.value })}
                  placeholder="9447000000"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block font-bold text-foreground mb-1">
                  {tr("Email", "ഇമെയിൽ")}
                </label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  {tr("Assigned Role", "നൽകിയ റോൾ")}
                </label>
                <select
                  value={userForm.assignedRole}
                  onChange={(e) => setUserForm({ ...userForm, assignedRole: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                >
                  <option value="Admin">Admin</option>
                  <option value="Sub Admin">Sub Admin</option>
                  <option value="Support Admin">Support Admin</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-foreground mb-1">
                  {tr("Status", "സ്റ്റാറ്റസ്")}
                </label>
                <select
                  value={userForm.status}
                  onChange={(e) =>
                    setUserForm({ ...userForm, status: e.target.value as "Active" | "Inactive" })
                  }
                  className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
                >
                  <option value="Active">Active (സജീവം)</option>
                  <option value="Inactive">Inactive (നിർജ്ജീവം)</option>
                </select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setUserEditorOpen(false)}>
              {tr("Cancel", "റദ്ദാക്കുക")}
            </Button>
            <Button size="sm" onClick={handleSaveUser}>
              {editingUser ? tr("Save Changes", "സേവ് ചെയ്യുക") : tr("Create User", "സൃഷ്ടിക്കുക")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View User Dialog */}
      <Dialog open={Boolean(viewingUser)} onOpenChange={(open) => !open && setViewingUser(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{tr("User Details", "ഉപയോക്തൃ വിവരങ്ങൾ")}</DialogTitle>
          </DialogHeader>
          {viewingUser && (
            <div className="space-y-3 py-2 text-xs">
              <div className="flex items-center gap-3">
                {viewingUser.avatarUrl ? (
                  <img
                    src={viewingUser.avatarUrl}
                    alt={viewingUser.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-extrabold text-base">
                    {viewingUser.name.charAt(0)}
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-sm text-foreground">{viewingUser.name}</h3>
                  <p className="text-muted-foreground">{viewingUser.designationEn}</p>
                  <span className="inline-flex items-center mt-1 rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                    {viewingUser.assignedRole || "Admin"}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-border/60 rounded-xl border border-border bg-muted/20 p-3 space-y-2">
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">{tr("Mobile", "മൊബൈൽ")}</span>
                  <span className="font-bold font-sans tabular-nums">{viewingUser.mobile}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">{tr("Local Body", "തദ്ദേശ സ്ഥാപനം")}</span>
                  <span className="font-bold">{viewingUser.constituencyEn || viewingUser.districtNameEn}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">{tr("Organisational District", "സംഘടനാ ജില്ല")}</span>
                  <span className="font-bold">{viewingUser.districtNameEn}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">{tr("Status", "സ്റ്റാറ്റസ്")}</span>
                  <span className="font-bold text-emerald-600">{viewingUser.status}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setViewingUser(null)}>
              {tr("Close", "അടയ്ക്കുക")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Role to User Dialog */}
      <Dialog
        open={Boolean(userAssignTarget)}
        onOpenChange={(open) => !open && setUserAssignTarget(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{tr("Assign Role", "റോൾ നൽകുക")}</DialogTitle>
            <DialogDescription>
              {userAssignTarget &&
                tr(
                  `Select a role to assign to ${userAssignTarget.name}.`,
                  `${userAssignTarget.name}-ന് നൽകേണ്ട റോൾ തിരഞ്ഞെടുക്കുക.`,
                )}
            </DialogDescription>
          </DialogHeader>
          <div className="py-2 space-y-2 text-xs">
            <label className="block font-bold text-foreground">
              {tr("Select Role", "റോൾ തിരഞ്ഞെടുക്കുക")}
            </label>
            <select
              value={selectedAssignedRole}
              onChange={(e) => setSelectedAssignedRole(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground focus:border-primary focus:outline-hidden"
            >
              <option value="Admin">Admin</option>
              <option value="Sub Admin">Sub Admin</option>
              <option value="Support Admin">Support Admin</option>
            </select>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setUserAssignTarget(null)}>
              {tr("Cancel", "റദ്ദാക്കുക")}
            </Button>
            <Button
              size="sm"
              onClick={() =>
                userAssignTarget && handleAssignUserRole(userAssignTarget, selectedAssignedRole)
              }
            >
              {tr("Assign Role", "അസൈൻ ചെയ്യുക")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Bulk Assign Role Dialog */}
      <Dialog open={bulkAssignOpen} onOpenChange={setBulkAssignOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {tr("Assign Role to Selected Users", "തിരഞ്ഞെടുത്ത ഉപയോക്താക്കൾക്ക് റോൾ നൽകുക")}
            </DialogTitle>
            <DialogDescription>
              {tr(
                `Select a role to assign to ${selectedTableUserIds.length} selected user(s).`,
                `തിരഞ്ഞെടുത്ത ${selectedTableUserIds.length} ഉപയോക്താക്കൾക്കായി റോൾ തിരഞ്ഞെടുക്കുക.`,
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="py-3 text-xs space-y-3">
            <div>
              <label className="block font-bold text-foreground mb-1">
                {tr("Select Role", "റോൾ തിരഞ്ഞെടുക്കുക")}
              </label>
              <select
                value={bulkRoleSelected}
                onChange={(e) => setBulkRoleSelected(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground focus:border-primary focus:outline-hidden"
              >
                <option value="Admin">Admin</option>
                <option value="Sub Admin">Sub Admin</option>
                <option value="Support Admin">Support Admin</option>
                <option value="Other Role">Other Role</option>
              </select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBulkAssignOpen(false)}
            >
              {tr("Cancel", "റദ്ദാക്കുക")}
            </Button>
            <Button
              type="button"
              onClick={handleApplyBulkAssignRole}
              className="bg-primary text-primary-foreground font-bold hover:bg-primary/90"
            >
              {tr("Apply Role", "റോൾ നൽകുക")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Change User Status Confirmation */}
      <Dialog
        open={statusChangeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setStatusChangeTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {statusChangeTarget === "Active" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <CircleMinus className="h-5 w-5 text-rose-600 dark:text-rose-500" />
              )}
              {statusChangeTarget === "Active"
                ? tr("Set Users Active", "ഉപയോക്താക്കളെ സജീവമാക്കുക")
                : tr("Set Users Inactive", "ഉപയോക്താക്കളെ നിർജ്ജീവമാക്കുക")}
            </DialogTitle>
            <DialogDescription className="text-slate-600">
              {tr(
                `${bulkStatusEligibleCount} of ${selectedTableUserIds.length} selected user(s) will be set to ${statusChangeTarget || ""}.`,
                `തിരഞ്ഞെടുത്ത ${selectedTableUserIds.length} ഉപയോക്താക്കളിൽ ${bulkStatusEligibleCount} പേരെ ${statusChangeTarget || ""} ആക്കും.`,
              )}
            </DialogDescription>
          </DialogHeader>
          {bulkStatusSkippedCount > 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
              {tr(
                `${bulkStatusSkippedCount} user(s) will be skipped because they already have this status or are protected administrator accounts.`,
                `${bulkStatusSkippedCount} ഉപയോക്താക്കളെ ഒഴിവാക്കും — അവർക്ക് ഇതേ നിലയുണ്ട് അല്ലെങ്കിൽ അവർ സംരക്ഷിത അഡ്മിൻ അക്കൗണ്ടുകളാണ്.`,
              )}
            </p>
          )}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setStatusChangeTarget(null)}>
              {tr("Cancel", "റദ്ദാക്കുക")}
            </Button>
            <Button
              type="button"
              onClick={handleConfirmBulkStatusChange}
              disabled={bulkStatusEligibleCount === 0}
              className="bg-primary text-primary-foreground font-bold hover:bg-primary/90"
            >
              {statusChangeTarget === "Active"
                ? tr("Set Active", "സജീവമാക്കുക")
                : tr("Set Inactive", "നിർജ്ജീവമാക്കുക")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Right Side Popup Sheet for Manage Columns */}
      <Sheet open={isManageColumnsOpen} onOpenChange={setIsManageColumnsOpen}>
        <SheetContent side="right" className={cn("w-full sm:max-w-md flex flex-col h-full p-0 gap-0 bg-white border-l border-border z-50", activeTab === "users" && "dark:bg-slate-900")}>
          <SheetHeader className={cn("p-5 border-b border-border bg-white text-left space-y-1", activeTab === "users" && "dark:bg-slate-900")}>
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
                {activeTab === "users"
                  ? tr("Users Table Columns", "യൂസർ ടേബിൾ കോളങ്ങൾ")
                  : activeTab === "designations"
                  ? tr("Designations Table Columns", "തസ്തിക ടേബിൾ കോളങ്ങൾ")
                  : tr("Roles Table Columns", "റോൾ ടേബിൾ കോളങ്ങൾ")}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (activeTab === "users") {
                    setVisibleColumns({ ...DEFAULT_USER_COLUMNS });
                    setUserColumnOrder([...DEFAULT_USER_COLUMN_ORDER]);
                  } else if (activeTab === "designations") {
                    setVisibleDesignationColumns({
                      designation: true,
                      orgLevel: true,
                      users: true,
                      status: true,
                      actions: true,
                    });
                    setDesignationColumnOrder(DESIGNATION_COLUMNS_META.map((c) => c.key));
                  } else {
                    setVisibleRoleColumns({
                      role: true,
                      description: true,
                      users: true,
                      status: true,
                      actions: true,
                    });
                    setRoleColumnOrder(ROLE_COLUMNS_META.map((c) => c.key));
                  }
                }}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                {activeTab === "users" ? tr("Reset to Default", "സ്ഥിരസ്ഥിതിയിലേക്ക് മാറ്റുക") : tr("Show All", "എല്ലാം കാണിക്കുക")}
              </button>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-5 space-y-2">
            {activeTab === "users"
              ? userColumnOrder.map((colKey, index) => {
                  const meta = USER_COLUMNS_META.find((c) => c.key === colKey);
                  if (!meta) return null;
                  const isChecked = visibleColumns[colKey];
                  return (
                    <div
                      key={colKey}
                      draggable
                      onDragStart={() => handleDragStartUserColumn(index)}
                      onDragOver={handleDragOverUserColumn}
                      onDrop={(e) => handleDropUserColumn(e, index)}
                      className={`flex items-center gap-3 rounded-xl border border-border/70 p-3 text-xs bg-white dark:bg-slate-800 transition-all hover:border-primary/40 hover:shadow-2xs ${
                        draggedUserColumnIndex === index ? "opacity-40 bg-muted" : ""
                      }`}
                    >
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0" />
                      <Checkbox
                        id={`sheet-col-user-${colKey}`}
                        checked={isChecked}
                        onCheckedChange={(c) =>
                          setVisibleColumns((prev) => ({ ...prev, [colKey]: Boolean(c) }))
                        }
                      />
                      <label
                        htmlFor={`sheet-col-user-${colKey}`}
                        className="flex-1 text-xs font-bold text-foreground cursor-pointer select-none truncate"
                      >
                        {tr(meta.en, meta.ml)}
                      </label>
                    </div>
                  );
                })
              : activeTab === "designations"
              ? designationColumnOrder.map((colKey, index) => {
                  const meta = DESIGNATION_COLUMNS_META.find((c) => c.key === colKey);
                  if (!meta) return null;
                  const isChecked = visibleDesignationColumns[colKey];
                  return (
                    <div
                      key={colKey}
                      draggable
                      onDragStart={() => handleDragStartDesignationColumn(index)}
                      onDragOver={handleDragOverDesignationColumn}
                      onDrop={(e) => handleDropDesignationColumn(e, index)}
                      className={`flex items-center gap-3 rounded-xl border border-border/70 p-3 text-xs bg-white transition-all hover:border-primary/40 hover:shadow-2xs ${
                        draggedDesignationColumnIndex === index ? "opacity-40 bg-muted" : ""
                      }`}
                    >
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0" />
                      <Checkbox
                        id={`sheet-col-desig-${colKey}`}
                        checked={isChecked}
                        onCheckedChange={(c) =>
                          setVisibleDesignationColumns((prev) => ({ ...prev, [colKey]: Boolean(c) }))
                        }
                      />
                      <label
                        htmlFor={`sheet-col-desig-${colKey}`}
                        className="flex-1 text-xs font-bold text-foreground cursor-pointer select-none truncate"
                      >
                        {tr(meta.en, meta.ml)}
                      </label>
                    </div>
                  );
                })
              : roleColumnOrder.map((colKey, index) => {
                  const meta = ROLE_COLUMNS_META.find((c) => c.key === colKey);
                  if (!meta) return null;
                  const isChecked = visibleRoleColumns[colKey];
                  return (
                    <div
                      key={colKey}
                      draggable
                      onDragStart={() => handleDragStartRoleColumn(index)}
                      onDragOver={handleDragOverRoleColumn}
                      onDrop={(e) => handleDropRoleColumn(e, index)}
                      className={`flex items-center gap-3 rounded-xl border border-border/70 p-3 text-xs bg-white transition-all hover:border-primary/40 hover:shadow-2xs ${
                        draggedRoleColumnIndex === index ? "opacity-40 bg-muted" : ""
                      }`}
                    >
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0" />
                      <Checkbox
                        id={`sheet-col-role-${colKey}`}
                        checked={isChecked}
                        onCheckedChange={(c) =>
                          setVisibleRoleColumns((prev) => ({ ...prev, [colKey]: Boolean(c) }))
                        }
                      />
                      <label
                        htmlFor={`sheet-col-role-${colKey}`}
                        className="flex-1 text-xs font-bold text-foreground cursor-pointer select-none truncate"
                      >
                        {tr(meta.en, meta.ml)}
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
              {tr("Done", "ശരി")}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone = "primary",
}: {
  label: string;
  value: number;
  tone?: "primary" | "emerald";
}) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2.5 shadow-xs">
      <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-0.5 font-display text-lg font-extrabold",
          tone === "emerald" ? "text-emerald-600 dark:text-emerald-400" : "text-foreground",
        )}
      >
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function RoleRow({
  role,
  lang,
  onView,
  onEdit,
  onDuplicate,
  onAssign,
  onDelete,
  onToggleStatus,
  levelLabel,
}: {
  role: ManagedRole;
  lang: "en" | "ml";
  onView: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onAssign: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
  levelLabel: (level: AssignmentLevel) => string;
}) {
  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);
  const modulePerms = getRoleModulePermissions(role, lang);

  return (
    <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-start sm:gap-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            role.system
              ? "bg-primary/10 text-primary"
              : "bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-300",
          )}
        >
          {role.system ? <ShieldCheck className="h-4 w-4" /> : <UserCog className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="truncate text-[13px] font-extrabold text-foreground">{role.name}</h4>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wide",
                role.system
                  ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  : "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
              )}
            >
              {role.system ? tr("System", "സിസ്റ്റം") : tr("Custom", "കസ്റ്റം")}
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[9px] font-black",
                role.status === "Active"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
              )}
            >
              {role.status === "Active" ? tr("Active", "സജീവം") : tr("Inactive", "നിർജ്ജീവം")}
            </span>
          </div>

          <p className="line-clamp-1 text-[11px] text-muted-foreground">
            {role.description || tr("No description added.", "വിവരണം ചേർത്തിട്ടില്ല.")}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3 w-3 text-primary" />
              {tr(
                `${role.assignedUsers.toLocaleString("en-IN")} assigned`,
                `${role.assignedUsers.toLocaleString("en-IN")} അസൈൻ ചെയ്തു`,
              )}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1">
              <Layers className="h-3 w-3 text-primary" />
              <span className="truncate">
                {role.assignmentLevels.map(levelLabel).join(" · ") ||
                  tr("No levels", "ലെവലുകൾ ഇല്ല")}
              </span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Check className="h-3 w-3 text-primary" />
              {tr(`${role.permissions.length} actions`, `${role.permissions.length} പ്രവർത്തനങ്ങൾ`)}
            </span>
            {role.administrativePermissions.length > 0 ? (
              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <Lock className="h-3 w-3" />
                {tr("Admin authority", "അഡ്മിൻ അധികാരം")}
              </span>
            ) : null}
          </div>

          {/* Explicit Module Permissions Display */}
          <div className="pt-2 border-t border-border/50">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-1">
              {tr("Module Permissions", "മൊഡ്യൂൾ അനുമതികൾ")}
            </p>
            {modulePerms.length === 0 ? (
              <span className="text-[10.5px] italic text-muted-foreground">
                {tr("No module permissions enabled", "മൊഡ്യൂൾ അനുമതികൾ ലഭ്യമല്ല")}
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {modulePerms.map((mod) => (
                  <span
                    key={mod.id}
                    className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/30 px-2 py-0.5 text-[10.5px] font-semibold text-foreground"
                  >
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-bold">{mod.name}:</span>
                    <span className="text-muted-foreground font-normal">
                      {mod.isFullAccess
                        ? tr("Full Access", "പൂർണ്ണ അനുമതി")
                        : mod.activeActions.join(", ")}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
        {/* Direct Edit Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onEdit}
          disabled={role.system}
          title={
            role.system
              ? tr("Built-in roles are protected", "ബിൽറ്റ്-ഇൻ റോളുകൾ സംരക്ഷിതമാണ്")
              : tr("Edit role", "റോൾ തിരുത്തുക")
          }
          className="h-8 gap-1.5 text-xs font-semibold"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>{tr("Edit", "തിരുത്തുക")}</span>
        </Button>

        {/* 3-dot Dropdown Button for Assign, Duplicate, Delete */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              title={tr("More options", "കൂടുതൽ ഓപ്ഷനുകൾ")}
              aria-label={tr("More options", "കൂടുതൽ ഓപ്ഷനുകൾ")}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={onAssign}
              className="cursor-pointer gap-2 text-xs font-medium"
            >
              <UserPlus className="h-3.5 w-3.5 text-primary" />
              <span>{tr("Assign", "അസൈൻ ചെയ്യുക")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onDuplicate}
              className="cursor-pointer gap-2 text-xs font-medium"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{tr("Duplicate", "പകർത്തുക")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onView} className="cursor-pointer gap-2 text-xs font-medium">
              <Eye className="h-3.5 w-3.5" />
              <span>{tr("View details", "വിശദാംശങ്ങൾ കാണുക")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onToggleStatus}
              disabled={role.system}
              className="cursor-pointer gap-2 text-xs font-medium"
            >
              <Power className="h-3.5 w-3.5" />
              <span>
                {role.status === "Active"
                  ? tr("Deactivate", "നിർജ്ജീവമാക്കുക")
                  : tr("Reactivate", "സജീവമാക്കുക")}
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDelete}
              disabled={role.system}
              className="cursor-pointer gap-2 text-xs font-medium text-destructive focus:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{tr("Delete", "ഡിലീറ്റ് ചെയ്യുക")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

function AssignRoleDialog({
  role,
  onClose,
  onSave,
  lang,
}: {
  role: ManagedRole | null;
  onClose: () => void;
  onSave: (assignedCount: number) => void;
  lang: "en" | "ml";
}) {
  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);
  const [search, setSearch] = useState("");
  const [desktopUsers, setDesktopUsers] = useState<ManagedUser[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  const [selectedDesignations, setSelectedDesignations] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedOrgDistricts, setSelectedOrgDistricts] = useState<string[]>([]);
  const [selectedMandalams, setSelectedMandalams] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedBooths, setSelectedBooths] = useState<string[]>([]);

  const availDesignations = useMemo(() => {
    const set = new Set<string>();
    desktopUsers.forEach((u) => set.add(getUserDesignation(u)));
    return Array.from(set).sort();
  }, [desktopUsers]);

  const availRegions = useMemo(() => {
    const set = new Set<string>();
    desktopUsers.forEach((u) => set.add(getUserRegion(u)));
    return Array.from(set).sort();
  }, [desktopUsers]);

  const availOrgDistricts = useMemo(() => {
    const set = new Set<string>();
    desktopUsers.forEach((u) => set.add(getUserOrgDistrict(u)));
    return Array.from(set).sort();
  }, [desktopUsers]);

  const availMandalams = useMemo(() => {
    const set = new Set<string>();
    desktopUsers.forEach((u) => set.add(getUserMandalam(u)));
    return Array.from(set).sort();
  }, [desktopUsers]);

  const availAreas = useMemo(() => {
    const set = new Set<string>();
    desktopUsers.forEach((u) => set.add(getUserArea(u)));
    return Array.from(set).sort();
  }, [desktopUsers]);

  const availBooths = useMemo(() => {
    const set = new Set<string>();
    desktopUsers.forEach((u) => set.add(getUserBooth(u)));
    return Array.from(set).sort();
  }, [desktopUsers]);

  const drawerActiveFilterCount =
    selectedDesignations.length +
    selectedRegions.length +
    selectedOrgDistricts.length +
    selectedMandalams.length +
    selectedAreas.length +
    selectedBooths.length;

  useEffect(() => {
    if (role) {
      const users = loadManagedDesktopUsers();
      setDesktopUsers(users);

      const currentRoleName =
        role.id === rolesPageAdminRoleId
          ? "Admin"
          : role.id === rolesPageSubAdminRoleId
          ? "Sub Admin"
          : role.id === supportAdminRoleId
          ? "Support Admin"
          : role.name;

      const preSelected = users
        .filter((u) => u.assignedRole?.toLowerCase() === currentRoleName.toLowerCase())
        .map((u) => u.id);

      if (preSelected.length > 0) {
        setSelectedUserIds(preSelected);
      } else {
        setSelectedUserIds(users.slice(0, Math.min(role.assignedUsers, users.length)).map((u) => u.id));
      }
    }
  }, [role]);

  if (!role) return null;

  const roleDisplayName =
    role.id === rolesPageAdminRoleId
      ? "Admin"
      : role.id === rolesPageSubAdminRoleId
      ? "Sub Admin"
      : role.id === supportAdminRoleId
      ? "Support Admin"
      : role.name;

  const filteredUsers = desktopUsers.filter((u) => {
    const q = search.trim().toLowerCase();
    if (q) {
      const matchesQ =
        u.name.toLowerCase().includes(q) ||
        (u.nameMl && u.nameMl.includes(q)) ||
        u.designationEn.toLowerCase().includes(q) ||
        (u.designationMl && u.designationMl.toLowerCase().includes(q)) ||
        (u.constituencyEn && u.constituencyEn.toLowerCase().includes(q)) ||
        (u.districtNameEn && u.districtNameEn.toLowerCase().includes(q));
      if (!matchesQ) return false;
    }

    if (selectedDesignations.length > 0 && !selectedDesignations.includes(getUserDesignation(u))) return false;
    if (selectedRegions.length > 0 && !selectedRegions.includes(getUserRegion(u))) return false;
    if (selectedOrgDistricts.length > 0 && !selectedOrgDistricts.includes(getUserOrgDistrict(u))) return false;
    if (selectedMandalams.length > 0 && !selectedMandalams.includes(getUserMandalam(u))) return false;
    if (selectedAreas.length > 0 && !selectedAreas.includes(getUserArea(u))) return false;
    if (selectedBooths.length > 0 && !selectedBooths.includes(getUserBooth(u))) return false;

    return true;
  });

  const allFilteredSelected =
    filteredUsers.length > 0 &&
    filteredUsers.every((u) => selectedUserIds.includes(u.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const filteredIds = new Set(filteredUsers.map((u) => u.id));
      setSelectedUserIds((prev) => prev.filter((id) => !filteredIds.has(id)));
    } else {
      const merged = new Set([...selectedUserIds, ...filteredUsers.map((u) => u.id)]);
      setSelectedUserIds(Array.from(merged));
    }
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSaveAssignment = () => {
    const allUsers = loadManagedDesktopUsers();
    const updatedUsers = allUsers.map((u) => {
      if (selectedUserIds.includes(u.id)) {
        return { ...u, assignedRole: roleDisplayName };
      }
      if (u.assignedRole === roleDisplayName && !selectedUserIds.includes(u.id)) {
        return { ...u, assignedRole: "Sub Admin" };
      }
      return u;
    });
    saveManagedDesktopUsers(updatedUsers);
    onSave(selectedUserIds.length);
    onClose();
  };

  const handleSkipAssignment = () => {
    const allUsers = loadManagedDesktopUsers();
    let changed = false;
    const updatedUsers = allUsers.map((u) => {
      if (u.assignedRole === roleDisplayName) {
        changed = true;
        return { ...u, assignedRole: "Sub Admin" };
      }
      return u;
    });
    if (changed) {
      saveManagedDesktopUsers(updatedUsers);
    }
    onSave(0);
    onClose();
  };

  return (
    <Sheet open={Boolean(role)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent side="right" className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0 bg-white">
        <SheetHeader className="p-5 border-b border-border bg-white text-left space-y-1">
          <SheetTitle className="text-base font-bold flex items-center gap-2 text-foreground">
            <UserPlus className="h-5 w-5 text-primary" />
            <span>
              {tr(
                `Assign Users to "${roleDisplayName}"`,
                `"${roleDisplayName}" റോളിലേക്ക് ഉപയോക്താക്കളെ അസൈൻ ചെയ്യുക`,
              )}
            </span>
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            {tr(
              "Select desktop users to assign this role. Multi-selection enabled.",
              "ഈ റോൾ നൽകാനായി ഉപയോക്താക്കളെ തിരഞ്ഞെടുക്കുക (ഒന്നിലധികം പേരെ തിരഞ്ഞെടുക്കാം).",
            )}
          </SheetDescription>

          <div className="relative mt-3 flex items-center gap-2 pt-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr(
                  "Search users by name or designation...",
                  "പേരിലോ തസ്തികയിലോ തിരയുക...",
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
                      : "border-border bg-background text-foreground hover:bg-muted",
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
              <DropdownMenuContent align="end" className="w-72 p-3 text-xs space-y-3 max-h-96 overflow-y-auto">
                <div className="flex items-center justify-between pb-1.5 border-b border-border">
                  <span className="font-bold text-foreground text-xs">{tr("Filter Users", "ഉപയോക്താക്കളെ ഫിൽട്ടർ ചെയ്യുക")}</span>
                  {drawerActiveFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDesignations([]);
                        setSelectedRegions([]);
                        setSelectedOrgDistricts([]);
                        setSelectedMandalams([]);
                        setSelectedAreas([]);
                        setSelectedBooths([]);
                      }}
                      className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                    >
                      {tr("Reset All", "റീസെറ്റ് ചെയ്യുക")}
                    </button>
                  )}
                </div>

                {/* Designation Filter Dropdown */}
                <FilterDropdownSelector
                  title={tr("Designation", "തസ്തിക")}
                  placeholder={tr("Select Designation", "തസ്തിക തിരഞ്ഞെടുക്കുക")}
                  options={availDesignations}
                  selectedValues={selectedDesignations}
                  onChange={setSelectedDesignations}
                  tr={tr}
                />

                {/* Region Filter Dropdown */}
                <FilterDropdownSelector
                  title={tr("Region", "മേഖല")}
                  placeholder={tr("Select Region", "മേഖല തിരഞ്ഞെടുക്കുക")}
                  options={availRegions}
                  selectedValues={selectedRegions}
                  onChange={setSelectedRegions}
                  tr={tr}
                />

                {/* Org District Filter Dropdown */}
                <FilterDropdownSelector
                  title={tr("Org District", "സംഘടനാ ജില്ല")}
                  placeholder={tr("Select Org District", "സംഘടനാ ജില്ല തിരഞ്ഞെടുക്കുക")}
                  options={availOrgDistricts}
                  selectedValues={selectedOrgDistricts}
                  onChange={setSelectedOrgDistricts}
                  tr={tr}
                />

                {/* Mandalam Filter Dropdown */}
                <FilterDropdownSelector
                  title={tr("Mandalam", "മണ്ഡലം")}
                  placeholder={tr("Select Mandalam", "മണ്ഡലം തിരഞ്ഞെടുക്കുക")}
                  options={availMandalams}
                  selectedValues={selectedMandalams}
                  onChange={setSelectedMandalams}
                  tr={tr}
                />

                {/* Area Filter Dropdown */}
                <FilterDropdownSelector
                  title={tr("Area", "ഏരിയ")}
                  placeholder={tr("Select Area", "ഏരിയ തിരഞ്ഞെടുക്കുക")}
                  options={availAreas}
                  selectedValues={selectedAreas}
                  onChange={setSelectedAreas}
                  tr={tr}
                />

                {/* Booth Filter Dropdown */}
                <FilterDropdownSelector
                  title={tr("Booth", "ബൂത്ത്")}
                  placeholder={tr("Select Booth", "ബൂത്ത് തിരഞ്ഞെടുക്കുക")}
                  options={availBooths}
                  selectedValues={selectedBooths}
                  onChange={setSelectedBooths}
                  tr={tr}
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </SheetHeader>

        <div className="flex items-center justify-between px-5 py-2.5 bg-white border-b border-border text-xs shrink-0">
          <span className="font-semibold text-muted-foreground">
            {tr(
              `${selectedUserIds.length} of ${desktopUsers.length} users selected`,
              `${selectedUserIds.length} / ${desktopUsers.length} ഉപയോക്താക്കൾ`,
            )}
          </span>
          <button
            type="button"
            onClick={toggleSelectAll}
            className="text-primary font-bold hover:underline cursor-pointer text-xs"
          >
            {allFilteredSelected
              ? tr("Deselect All", "എല്ലാം ഒഴിവാക്കുക")
              : tr("Select All", "എല്ലാം തിരഞ്ഞെടുക്കുക")}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-white">
          {filteredUsers.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              {tr("No matching users found.", "ഉപയോക്താക്കളെ കണ്ടെത്തിയില്ല.")}
            </div>
          ) : (
            filteredUsers.map((user) => {
              const isChecked = selectedUserIds.includes(user.id);
              return (
                <div
                  key={user.id}
                  onClick={() => toggleUserSelection(user.id)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer select-none",
                    isChecked
                      ? "border-primary/50 bg-white shadow-2xs ring-1 ring-primary/20"
                      : "border-border/60 bg-white hover:bg-slate-50/60",
                  )}
                >
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={() => toggleUserSelection(user.id)}
                    className="pointer-events-none"
                  />
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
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
                      {lang === "ml" ? user.designationMl : user.designationEn}
                      {(user.constituencyEn || user.districtNameEn) && (
                        <span className="text-muted-foreground/80 font-medium">
                          {" • "}
                          {lang === "ml"
                            ? `${user.constituencyMl || user.districtNameMl}${user.districtNameMl ? `, ${user.districtNameMl}` : ""}`
                            : `${user.constituencyEn || user.districtNameEn}${user.districtNameEn ? `, ${user.districtNameEn}` : ""}`}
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
            onClick={handleSkipAssignment}
            className="h-9 px-3.5 text-xs font-semibold cursor-pointer bg-white"
          >
            {tr("Skip", "ഒഴിവാക്കുക")}
          </Button>
          <Button
            type="button"
            onClick={handleSaveAssignment}
            className="h-9 px-4 text-xs font-bold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            {tr("Assign & Save", "അസൈൻ ചെയ്ത് സേവ് ചെയ്യുക")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function StatusDialog({
  role,
  acknowledged,
  setAcknowledged,
  onClose,
  onConfirm,
  lang,
}: {
  role: ManagedRole | null;
  acknowledged: boolean;
  setAcknowledged: (value: boolean) => void;
  onClose: () => void;
  onConfirm: () => void;
  lang: "en" | "ml";
}) {
  const tr = (en: string, ml: string) => (lang === "ml" ? ml : en);
  return (
    <Dialog open={Boolean(role)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        {role ? (
          <>
            <DialogHeader className="border-b border-border/80 px-5 py-4 pr-12 text-left">
              <div
                className={cn(
                  "mb-2 flex h-10 w-10 items-center justify-center rounded-xl",
                  role.status === "Active"
                    ? "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300"
                    : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300",
                )}
              >
                {role.status === "Active" ? (
                  <Power className="h-5 w-5" />
                ) : (
                  <RotateCcw className="h-5 w-5" />
                )}
              </div>
              <DialogTitle className="text-base">
                {role.status === "Active"
                  ? tr("Deactivate role?", "റോൾ നിർജ്ജീവമാക്കണോ?")
                  : tr("Reactivate role?", "റോൾ വീണ്ടും സജീവമാക്കണോ?")}
              </DialogTitle>
              <DialogDescription className="text-[11.5px] leading-relaxed">
                <span className="font-bold text-foreground">{role.name}</span>{" "}
                {role.status === "Active"
                  ? tr("will stop accepting new assignments.", "പുതിയ അസൈൻമെന്റുകൾ സ്വീകരിക്കില്ല.")
                  : tr(
                      "will become available for new assignments.",
                      "പുതിയ അസൈൻമെന്റുകൾക്ക് ലഭ്യമാകും.",
                    )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 px-5 py-4 text-[11.5px] text-muted-foreground">
              {role.status === "Active" ? (
                <>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                    <div className="flex items-center gap-2 font-bold">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {tr(
                        `${role.assignedUsers.toLocaleString("en-IN")} users currently use this role`,
                        `ഈ റോൾ ഇപ്പോൾ ${role.assignedUsers.toLocaleString("en-IN")} ഉപയോക്താക്കൾ ഉപയോഗിക്കുന്നു`,
                      )}
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed">
                      {tr(
                        "New assignments are blocked immediately. Existing assignments stay in place but must be reviewed and reassigned where required.",
                        "പുതിയ അസൈൻമെന്റുകൾ ഉടൻ തടയും. നിലവിലുള്ള അസൈൻമെന്റുകൾ തുടരും, എന്നാൽ അവ അവലോകനം ചെയ്ത് ആവശ്യമെങ്കിൽ പുനഃഅസൈൻ ചെയ്യണം.",
                      )}
                    </p>
                  </div>
                  {role.assignedUsers > 0 ? (
                    <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-border p-3 hover:bg-muted/30">
                      <Checkbox
                        checked={acknowledged}
                        onCheckedChange={(checked) => setAcknowledged(checked === true)}
                        className="mt-0.5"
                      />
                      <span className="font-semibold text-foreground">
                        {tr(
                          `I will review the ${role.assignedUsers.toLocaleString("en-IN")} affected users and reassign them where required.`,
                          `ബാധകമായ ${role.assignedUsers.toLocaleString("en-IN")} ഉപയോക്താക്കളെ അവലോകനം ചെയ്ത് ആവശ്യമെങ്കിൽ പുനഃഅസൈൻ ചെയ്യും.`,
                        )}
                      </span>
                    </label>
                  ) : null}
                </>
              ) : (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                  {tr(
                    "The role will be selectable for new worker assignments again. Existing assignments are unchanged.",
                    "റോൾ വീണ്ടും പുതിയ പ്രവർത്തക അസൈൻമെന്റുകൾക്ക് തിരഞ്ഞെടുക്കാം. നിലവിലുള്ള അസൈൻമെന്റുകൾ മാറില്ല.",
                  )}
                </p>
              )}
            </div>
            <DialogFooter className="gap-2 border-t border-border/80 px-5 py-3 sm:space-x-0">
              <Button type="button" variant="outline" onClick={onClose}>
                {tr("Cancel", "റദ്ദാക്കുക")}
              </Button>
              <Button
                type="button"
                variant={role.status === "Active" ? "destructive" : "default"}
                disabled={role.status === "Active" && role.assignedUsers > 0 && !acknowledged}
                onClick={onConfirm}
              >
                {role.status === "Active"
                  ? tr("Deactivate role", "റോൾ നിർജ്ജീവമാക്കുക")
                  : tr("Reactivate role", "റോൾ സജീവമാക്കുക")}
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
