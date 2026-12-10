import { createFileRoute } from "@tanstack/react-router";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/admin/recent-activity")({
  head: () => ({ meta: [{ title: "Recent Activity · Admin" }] }),
  component: RecentActivityPage,
});

const ITEMS = [
  { who: "Sunitha Kumari", what: "Verified documents for Deepa Nair", when: "10:12 AM" },
  { who: "District desk", what: "Marked PM-KISAN application as beneficiary", when: "09:48 AM" },
  { who: "Rahul M.", what: "Created applicant profile for Anil Kumar", when: "09:21 AM" },
  { who: "Nithya S.", what: "Uploaded land records for K. Krishnan", when: "08:57 AM" },
  { who: "Anitha K.", what: "Converted a help request into two applications", when: "Yesterday" },
];

function RecentActivityPage() {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">Operations</p>
        <h1 className="mt-1 font-display text-2xl font-bold">Recent Activity</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Latest actions across applications, documents and help requests.
        </p>
      </div>
      <section className="rounded-xl border border-border bg-card p-4 shadow-2xs">
        <ul className="divide-y divide-border/60">
          {ITEMS.map((item) => (
            <li key={`${item.who}-${item.when}`} className="flex items-start gap-3 py-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Activity className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold text-foreground">{item.what}</p>
                <p className="text-[11px] text-muted-foreground">{item.who}</p>
              </div>
              <span className="shrink-0 text-[10px] text-muted-foreground">{item.when}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
