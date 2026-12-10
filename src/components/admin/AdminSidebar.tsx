import { Link, useRouterState } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import officialLotus from "@/assets/bjp-official-lotus.png";
import {
  Award,
  Building2,
  Database,
  FileText,
  HeartHandshake,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Activity,
  Headphones,  AlertCircle,
} from "lucide-react";

export function AdminSidebar() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const pathLower = path.toLowerCase();
  const search = useRouterState({ select: (state) => state.location.search as { tab?: string } });
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const groups = [
    {
      label: "Dashboard Menu",
      items: [
        { to: "/admin", icon: LayoutDashboard, label: "Dashboard", exact: true },
        { to: "/admin/applications", icon: FileText, label: "Applications" },
        { to: "/admin/help-requests", icon: Headphones, label: "Help Requests" },
        { to: "/admin/beneficiaries-list", icon: UserCheck, label: "Beneficiaries" },
        { to: "/admin/Applicants", icon: HeartHandshake, label: "Applicants" },
        { to: "/admin/volunteers", icon: Users, label: "Users" },
        { to: "/admin/schemes", icon: Sparkles, label: "Schemes" },
      ],
    },
    {
      label: "Operations",
      items: [
        { to: "/admin/whatsapp", icon: MessageCircle, label: "Chat" },
        { to: "/admin/recent-activity", icon: Activity, label: "Recent Activity" },
        { to: "/admin/needs-attention", icon: AlertCircle, label: "Needs Attention" },
      ],
    },
    {
      label: "Settings",
      items: [
        {
          to: "/admin/settings",
          icon: ShieldCheck,
          label: "Roles and Control",
          search: { tab: "roles" },
        },
        {
          to: "/admin/settings",
          icon: Award,
          label: "Designations",
          search: { tab: "designations" },
        },
        {
          to: "/admin/settings",
          icon: MapPin,
          label: "Organisational Charts",
          search: { tab: "location" },
        },
        {
          to: "/admin/settings/master-data",
          icon: Database,
          label: "Master Data",
        },
      ],
    },
  ] as const;

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border px-2 py-2.5">
        <Link
          to="/admin"
          onClick={handleLinkClick}
          className="flex min-h-9 items-center gap-2.5 rounded-lg px-1.5"
        >
          <img
            src={officialLotus}
            alt="BJP official lotus"
            className="h-8 w-8 shrink-0 object-contain object-left"
          />
          {(!collapsed || isMobile) && (
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-bold text-sidebar-foreground">
                Vikasita Keralam
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                Admin panel
              </span>
            </span>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="py-1.5">
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[10px] font-semibold uppercase tracking-[0.14em]">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const exact = "exact" in item && item.exact;
                  const isRolesLink = item.label === "Roles and Control";
                  const isDesignationsLink = item.label === "Designations";
                  const isLocationLink = item.label === "Organisational Charts";
                  const active = isRolesLink
                    ? (path === item.to ||
                        path === "/admin/settings/new-role" ||
                        path.startsWith("/admin/settings_/")) &&
                      search.tab !== "designations" &&
                      search.tab !== "location"
                    : isDesignationsLink
                      ? path === item.to && search.tab === "designations"
                      : isLocationLink
                        ? path === item.to && search.tab === "location"
                        : exact
                          ? pathLower === item.to.toLowerCase()
                          : pathLower === item.to.toLowerCase() || pathLower.startsWith(`${item.to.toLowerCase()}/`);
                  const itemSearch = "search" in item ? item.search : undefined;
                  return (
                    <SidebarMenuItem key={`${item.to}-${item.label}`}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.label}
                        className="h-9 rounded-lg"
                      >
                        <Link
                          to={item.to}
                          search={itemSearch}
                          onClick={handleLinkClick}
                          className="flex items-center gap-3"
                        >
                          <item.icon className="h-4 w-4" />
                          {(!collapsed || isMobile) && (
                            <span className="truncate text-sm">{item.label}</span>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
