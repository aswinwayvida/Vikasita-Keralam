import React, { useState, useEffect } from "react";
import {
  Menu,
  Bell,
  X,
  ChevronRight,
  ShieldCheck,
  Settings,
  Globe,
  Home,
  FileText,
  Users,
  Layers,
  ListTodo,
  Users2,
  Headphones,
  HeartHandshake,
  User,
  HelpCircle,
  LogOut,
  LogIn,
  Info,
  PhoneCall,
  Search,
  Moon,
  Sun,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { AdminMobileTab } from "./AdminMobileAppBottomNav";

interface AdminMobileAppHeaderProps {
  onNavigateTab?: (tab: AdminMobileTab) => void;
  onOpenApplicants?: () => void;
  onOpenPartyWorkers?: () => void;
  onOpenReports?: () => void;
  onOpenSettings?: () => void;
  onOpenNotifications?: () => void;
  userRole?: "state_admin" | "party_worker";
  onSwitchRole?: (role: "state_admin" | "party_worker") => void;
  onLogout?: () => void;
  isGuest?: boolean;
  onLoginClick?: () => void;
  onOpenAbout?: () => void;
  onOpenContact?: () => void;
  onOpenBeneficiaries?: () => void;
  onMenuOpenChange?: (isOpen: boolean) => void;
}

export function AdminMobileAppHeader({
  onNavigateTab,
  onOpenApplicants,
  onOpenPartyWorkers,
  onOpenReports,
  onOpenSettings,
  onOpenNotifications,
  userRole = "state_admin",
  onSwitchRole,
  onLogout,
  isGuest = false,
  onLoginClick,
  onOpenAbout,
  onOpenContact,
  onOpenBeneficiaries,
  onMenuOpenChange,
}: AdminMobileAppHeaderProps = {}) {
  const { lang, setLang } = useLang();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const setMenuOpen = (open: boolean) => {
    setIsMenuOpen(open);
    if (onMenuOpenChange) {
      onMenuOpenChange(open);
    }
  };
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [guestSearchQuery, setGuestSearchQuery] = useState("");

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  useEffect(() => {
    const checkDark = () => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const toggleDarkMode = () => {
    if (document.documentElement.classList.contains("dark")) {
      document.documentElement.classList.remove("dark");
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      setIsDarkMode(true);
    }
  };

  return (
    <header className="relative z-40 w-full bg-[#FFFDF9] dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800/60 shadow-2xs">
      {/* Standard Header Bar Height (60px / h-15) */}
      <div className="flex h-15 items-center justify-between px-2.5">
        {/* Left Side: 3-line Menu Button & Logo */}
        <div className="flex items-center gap-0.5 min-w-0 flex-1 mr-1">
          <button
            onClick={() => {
              setMenuOpen(true);
              setIsProfileOpen(false);
            }}
            className="flex p-0.5 items-center justify-center rounded-md text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all shrink-0 focus:outline-none cursor-pointer"
            aria-label="Open Navigation Menu"
          >
            <Menu className="h-6 w-6 text-slate-900 dark:text-white stroke-[2.2]" />
          </button>

          {/* Brand Logo */}
          <div className="flex items-center min-w-0 shrink">
            <img
              src="/images/vikasita-logo.png"
              alt="Vikasita Keralam"
              className="h-11 sm:h-12 w-auto object-contain max-w-[210px] sm:max-w-[240px] shrink-0 drop-shadow-2xs dark:hidden block"
            />
            <img
              src="/images/vikasita-logo-dark.png"
              alt="Vikasita Keralam"
              className="h-11 sm:h-12 w-auto object-contain max-w-[210px] sm:max-w-[240px] shrink-0 drop-shadow-2xs hidden dark:block mix-blend-screen"
            />
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Language Switcher Pill */}
          <button
            onClick={() => setLang(lang === "ml" ? "en" : "ml")}
            className="flex h-9 px-2.5 items-center justify-center rounded-full border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-extrabold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition-all shadow-2xs shrink-0 focus:outline-none cursor-pointer"
            aria-label="Switch Language"
            title={lang === "ml" ? "Switch to English" : "മലയാളത്തിലേക്ക് മാറ്റുക"}
          >
            {lang === "ml" ? "മല" : "EN"}
          </button>

          {isGuest ? (
            /* Log in Button for Guest Mode */
            <button
              onClick={onLoginClick}
              className="flex h-9 px-3 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-black active:scale-95 transition-all shadow-sm shrink-0 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{lang === "ml" ? "ലോഗിൻ" : "Log in"}</span>
            </button>
          ) : (
            <>
              {/* Notification Bell Button */}
              <div className="relative shrink-0">
                <button
                  onClick={() => {
                    if (onOpenNotifications) {
                      onOpenNotifications();
                    }
                    setMenuOpen(false);
                    setIsProfileOpen(false);
                  }}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition-all shadow-2xs focus:outline-none shrink-0 cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4 text-slate-700 dark:text-slate-200 stroke-[2]" />
                  <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-orange-500 text-[8.5px] font-black text-white border border-white dark:border-slate-900 shadow-2xs">
                    4
                  </span>
                </button>
              </div>

              {/* User Profile Circle Control */}
              <div className="relative shrink-0">
                <button
                  onClick={() => {
                    setIsProfileOpen(!isProfileOpen);
                    setMenuOpen(false);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-300/80 dark:border-slate-700 bg-[#FFEDD5] text-[#F97316] hover:bg-orange-200 active:scale-95 transition-all shadow-2xs focus:outline-none shrink-0 overflow-hidden cursor-pointer"
                  aria-label="User Profile"
                  title={userRole === "party_worker" ? "Dhyan M S Profile" : "Jayasurya Profile"}
                >
                  <img
                    src={
                      userRole === "party_worker"
                        ? "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                        : "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80"
                    }
                    alt={userRole === "party_worker" ? "Dhyan M S" : "Jayasurya"}
                    className="h-full w-full object-cover rounded-full"
                  />
                </button>

                {/* Profile Popover */}
                {isProfileOpen && (
                  <div className="absolute right-0 top-14 z-50 w-[250px] rounded-2xl border border-amber-200/80 bg-white dark:bg-slate-900 p-3.5 shadow-2xl space-y-3 animate-in fade-in-50 zoom-in-95 text-foreground">
                    <div className="flex items-center gap-2.5 border-b border-amber-100 dark:border-slate-800 pb-3">
                      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFEDD5] text-[#F97316] font-bold shadow-2xs overflow-hidden shrink-0">
                        <img
                          src={
                            userRole === "party_worker"
                              ? "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                              : "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80"
                          }
                          alt={userRole === "party_worker" ? "Dhyan M S" : "Jayasurya"}
                          className="h-full w-full object-cover rounded-xl"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        {userRole === "party_worker" ? (
                          <div className="space-y-0.5">
                            {/* Line 1: Name + Role Badge */}
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <h3 className="text-[15px] font-semibold text-[#0a0f1d] dark:text-slate-100 leading-tight">
                                Dhyan M S
                              </h3>
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 border border-orange-200/80 dark:border-orange-800/60 whitespace-nowrap">
                                {lang === "ml" ? "ഏരിയ പ്രസിഡന്റ്" : "Area President"}
                              </span>
                            </div>
                            {/* Line 2: Location */}
                            <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400 leading-tight truncate">
                              {lang === "ml"
                                ? "കഴക്കൂട്ടം, തിരുവനന്തപുരം"
                                : "Kazhakkoottam, Trivandrum"}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <h3 className="font-bold text-xs text-foreground">Jayasurya</h3>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-tight">
                              {lang === "ml" ? "സംസ്ഥാന ഭരണം" : "State Admin"}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1 text-xs">
                      {/* Role Switcher Option */}
                      <button
                        type="button"
                        onClick={() => {
                          if (onSwitchRole) {
                            onSwitchRole(
                              userRole === "state_admin" ? "party_worker" : "state_admin",
                            );
                          }
                          setIsProfileOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-foreground hover:bg-amber-50 dark:hover:bg-slate-800 font-medium transition-all cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Users2 className="h-4 w-4 text-[#F97316]" />
                          <span>{lang === "ml" ? "റോൾ മാറ്റുക" : "Switch View"}</span>
                        </span>
                        <span className="text-[9.5px] font-bold uppercase bg-orange-100 dark:bg-orange-950/60 text-[#F97316] px-2 py-0.5 rounded-md border border-orange-200 dark:border-orange-800">
                          {userRole === "state_admin"
                            ? lang === "ml"
                              ? "ഉപയോക്താവ്"
                              : "User"
                            : lang === "ml"
                              ? "അഡ്മിൻ"
                              : "ADMIN"}
                        </span>
                      </button>

                      <button
                        onClick={() => setLang(lang === "ml" ? "en" : "ml")}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-foreground hover:bg-amber-50 dark:hover:bg-slate-800 font-medium transition-all cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />{" "}
                          {lang === "ml" ? "ഭാഷ" : "Language"}
                        </span>
                        <span className="text-[10px] font-bold uppercase bg-[#FFEDD5] text-[#F97316] px-2 py-0.5 rounded-md">
                          {lang === "ml" ? "മലയാളം" : "English"}
                        </span>
                      </button>

                      {/* Dark Mode Toggle Option */}
                      <button
                        type="button"
                        onClick={toggleDarkMode}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-foreground hover:bg-amber-50 dark:hover:bg-slate-800 font-medium transition-all cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          {isDarkMode ? (
                            <Moon className="h-4 w-4 text-purple-500 dark:text-purple-400" />
                          ) : (
                            <Sun className="h-4 w-4 text-amber-500" />
                          )}
                          <span>{lang === "ml" ? "ഡാർക്ക് മോഡ്" : "Dark Mode"}</span>
                        </span>
                        <span
                          className={`text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-md border transition-colors ${
                            isDarkMode
                              ? "bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {isDarkMode ? (lang === "ml" ? "ഓൺ" : "ON") : (lang === "ml" ? "ഓഫ്" : "OFF")}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          if (onOpenSettings) onOpenSettings();
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-foreground hover:bg-amber-50 dark:hover:bg-slate-800 font-medium transition-all cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Settings className="h-4 w-4 text-muted-foreground" />{" "}
                          {lang === "ml" ? "ക്രമീകരണങ്ങൾ" : "Settings"}
                        </span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          if (onLogout) {
                            onLogout();
                          } else {
                            try {
                              localStorage.removeItem("vk-admin-session");
                              sessionStorage.clear();
                            } catch (e) {
                              console.error(e);
                            }
                            window.location.replace("/");
                          }
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 font-medium transition-all cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <LogOut className="h-4 w-4 text-red-500" />{" "}
                          {lang === "ml" ? "ലോഗ് ഔട്ട്" : "Log out"}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Guest Mobile Navigation Sidebar Drawer (DesignLib style) */}
      {isGuest && isMenuOpen && (
        <div className="absolute top-0 left-0 w-full h-[680px] z-50 flex bg-slate-900/60 animate-in fade-in duration-150">
          <div className="w-[85%] max-w-[300px] h-full bg-white dark:bg-slate-900 p-4 flex flex-col justify-between shadow-2xl border-r border-slate-200 dark:border-slate-800 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div className="space-y-4">
              {/* Header Logo & Close Button */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <img
                  src="/images/vikasita-logo.png"
                  alt="Vikasita Keralam"
                  className="h-12 sm:h-14 w-auto max-w-[220px] object-contain drop-shadow-2xs dark:hidden block"
                />
                <img
                  src="/images/vikasita-logo-dark.png"
                  alt="Vikasita Keralam"
                  className="h-12 sm:h-14 w-auto max-w-[220px] object-contain drop-shadow-2xs hidden dark:block mix-blend-screen"
                />
                <button
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Close Menu"
                >
                  <X className="h-5.5 w-5.5 stroke-[2.2]" />
                </button>
              </div>

              {/* GENERAL Section (DesignLib style) */}
              <div className="space-y-1">
                <div className="px-1 py-1 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {lang === "ml" ? "പ്രധാന മെനു" : "GENERAL"}
                </div>

                {/* 1. Home */}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onNavigateTab) onNavigateTab("overview");
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800/80 font-bold text-xs transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-3">
                    <Home className="h-4.5 w-4.5 text-[#243D95] stroke-[2]" />
                    <span>{lang === "ml" ? "ഹോം" : "Home"}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                </button>

                {/* 2. About Us */}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onOpenAbout) onOpenAbout();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800/80 font-bold text-xs transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-3">
                    <Info className="h-4.5 w-4.5 text-[#243D95] stroke-[2]" />
                    <span>{lang === "ml" ? "ഞങ്ങളെക്കുറിച്ച്" : "About Us"}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                </button>

                {/* 3. Contact Us */}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onOpenContact) onOpenContact();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800/80 font-bold text-xs transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-3">
                    <PhoneCall className="h-4.5 w-4.5 text-[#243D95] stroke-[2]" />
                    <span>{lang === "ml" ? "ബന്ധപ്പെടുക" : "Contact Us"}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

              {/* SERVICES & ACCESS Section */}
              <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="px-1 py-1 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {lang === "ml" ? "സേവനങ്ങൾ" : "SERVICES & ACCESS"}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onNavigateTab) onNavigateTab("schemes");
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800/80 font-bold text-xs transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-3">
                    <Layers className="h-4.5 w-4.5 text-[#243D95] stroke-[2]" />
                    <span>{lang === "ml" ? "പദ്ധതികൾ കാണുക" : "Explore Schemes"}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

            {/* Sidebar Footer */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 text-center space-y-1">
              <div className="text-[10px] text-slate-400 dark:text-slate-500 inline-flex items-center justify-center gap-1">
                <span>Powered by</span>
                <strong className="font-bold text-slate-600 dark:text-slate-300">
                  Wayvida
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Logged-in Full Mobile Navigation Drawer */}
      {!isGuest && isMenuOpen && (
        <div className="absolute top-0 left-0 w-full h-[680px] z-50 flex bg-slate-900/60 animate-in fade-in duration-150">
          <div className="w-[85%] max-w-[320px] h-full bg-white dark:bg-slate-900 p-4 flex flex-col justify-between shadow-2xl border-r border-slate-200 dark:border-slate-800 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div className="space-y-3.5">
              {/* Logo & Close Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
                <img
                  src="/images/vikasita-logo.png"
                  alt="Vikasita Keralam"
                  className="h-12 sm:h-14 w-auto max-w-[220px] object-contain drop-shadow-2xs dark:hidden block"
                />
                <img
                  src="/images/vikasita-logo-dark.png"
                  alt="Vikasita Keralam"
                  className="h-12 sm:h-14 w-auto max-w-[220px] object-contain drop-shadow-2xs hidden dark:block mix-blend-screen"
                />
                <button
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Close Menu"
                >
                  <X className="h-5 w-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Drawer Links */}
              <nav className="space-y-1 text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onNavigateTab) onNavigateTab("overview");
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800 font-bold transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Home className="h-4 w-4 text-[#243D95]" />{" "}
                    {lang === "ml" ? "ഡാഷ്‌ബോർഡ്" : "Dashboard"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onOpenApplicants) onOpenApplicants();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800 font-bold transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Users className="h-4 w-4 text-[#243D95]" />{" "}
                    {lang === "ml" ? "അപേക്ഷകർ" : "Applicants"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onOpenPartyWorkers) onOpenPartyWorkers();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800 font-bold transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Users2 className="h-4 w-4 text-[#243D95]" />{" "}
                    {lang === "ml" ? "ഉപയോക്താക്കൾ" : "Users"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onNavigateTab) onNavigateTab("schemes");
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800 font-bold transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Layers className="h-4 w-4 text-[#243D95]" />{" "}
                    {lang === "ml" ? "പദ്ധതികൾ" : "Schemes"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onNavigateTab) onNavigateTab("applications");
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800 font-bold transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-[#243D95]" />{" "}
                    {lang === "ml" ? "അപേക്ഷകൾ" : "Applications"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onOpenBeneficiaries) onOpenBeneficiaries();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800 font-bold transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <HeartHandshake className="h-4 w-4 text-[#243D95]" />{" "}
                    {lang === "ml" ? "ഗുണഭോക്താക്കൾ" : "Beneficiaries"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onNavigateTab) onNavigateTab("helpdesk");
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800 font-bold transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Headphones className="h-4 w-4 text-[#243D95]" />{" "}
                    {lang === "ml" ? "അഭ്യർത്ഥനകൾ" : "Requests"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onOpenSettings) onOpenSettings();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#243D95]/10 dark:hover:bg-slate-800 font-bold transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Settings className="h-4 w-4 text-[#243D95]" />{" "}
                    {lang === "ml" ? "ക്രമീകരണങ്ങൾ" : "Settings"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>
              </nav>
            </div>

            {/* Bottom Info Footer */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 rounded-xl border border-orange-200/80 bg-orange-50/40 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-800/40">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-full ring-2 ring-orange-300 p-0.5 bg-orange-100 shrink-0 overflow-hidden">
                  <img
                    src={
                      userRole === "party_worker"
                        ? "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                        : "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80"
                    }
                    alt={userRole === "party_worker" ? "Dhyan M S" : "Jayasurya"}
                    className="h-full w-full object-cover rounded-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  {userRole === "party_worker" ? (
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <h3 className="text-[13px] font-semibold text-[#0a0f1d] dark:text-slate-100 leading-tight">
                          Dhyan M S
                        </h3>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 border border-orange-200/80 dark:border-orange-800/60 whitespace-nowrap">
                          {lang === "ml" ? "ഏരിയ പ്രസിഡന്റ്" : "Area President"}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight truncate">
                        {lang === "ml" ? "കഴക്കൂട്ടം, തിരുവനന്തപുരം" : "Kazhakkoottam, Trivandrum"}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="font-bold text-[13px] text-slate-900 dark:text-white leading-tight">
                        Jayasurya
                      </h3>
                      <span className="mt-0.5 inline-flex max-w-full items-center gap-1 rounded-full border border-orange-200 bg-orange-100 px-2 py-0.5 text-[9px] font-bold text-orange-600 dark:border-orange-800 dark:bg-orange-950/80 dark:text-orange-400">
                        <ShieldCheck className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">
                          {lang === "ml" ? "സംസ്ഥാന പ്രസിഡന്റ്" : "State President"}
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="border-t border-slate-200/80 dark:border-slate-800 pt-2.5 pb-1.5 text-center space-y-1">
                <div className="text-[11.5px] text-slate-400 dark:text-slate-500 font-medium flex items-center justify-center gap-1">
                  <span>Powered by</span>
                  <strong className="font-bold text-slate-700 dark:text-slate-200">
                    Wayvida
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
