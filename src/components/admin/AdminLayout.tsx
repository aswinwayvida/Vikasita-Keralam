import type { ReactNode } from "react";
import { useEffect } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopBar } from "./AdminTopBar";
import { SaffronTopBar } from "@/components/public/SaffronTopBar";

export function AdminLayout({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.body.dataset.desktopAdmin = "true";
    return () => { delete document.body.dataset.desktopAdmin; };
  }, []);
  return (
    <div
      className="admin-desktop-layout min-h-screen bg-background"
      style={{
        "--primary": "#FF6900",
        "--color-primary": "#FF6900",
        "--ring": "#FF6900",
        "--color-ring": "#FF6900",
      } as React.CSSProperties}
    >
      <SaffronTopBar />
      <SidebarProvider
        style={
          {
            "--sidebar-width": "14.25rem",
            "--sidebar-width-icon": "3rem",
          } as React.CSSProperties
        }
      >
        <div className="flex min-h-[calc(100vh-4px)] w-full min-w-0">
          <AdminSidebar />
          <SidebarInset className="min-w-0">
            <AdminTopBar />
            <main className="admin-desktop-content min-w-0 flex-1 px-2.5 py-3.5 sm:px-5 sm:py-4 lg:px-6 lg:py-5">
              {children}
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  );
}
