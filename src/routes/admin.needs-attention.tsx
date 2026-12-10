import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";

export const Route = createFileRoute("/admin/needs-attention")({
  head: () => ({ meta: [{ title: "Needs Attention · Admin" }] }),
  component: NeedsAttentionPage,
});

const ITEMS = [
  { name: "Meera Nair", scheme: "PM Vishwakarma", reason: "1 document missing" },
  { name: "Ravi Kumar", scheme: "PM SVANidhi", reason: "Follow-up due today" },
  { name: "Ananya Sharma", scheme: "Subhadra Yojana", reason: "2 documents missing" },
  { name: "K. Krishnan", scheme: "PM-KISAN", reason: "eKYC pending" },
  { name: "Lakshmi Amma", scheme: "IGNOAPS", reason: "Income certificate expired" },
];

function NeedsAttentionPage() {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">Operations</p>
        <h1 className="mt-1 font-display text-2xl font-bold">Needs Attention</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Applicants with missing documents or pending follow-ups.
        </p>
      </div>
      <section className="rounded-xl border border-border bg-card p-4 shadow-2xs">
        <ul className="divide-y divide-border/60">
          {ITEMS.map((item) => (
            <li key={item.name} className="flex items-center gap-3 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300">
                <CircleAlert className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold text-foreground">{item.name}</p>
                <p className="text-[11px] text-muted-foreground">{item.scheme}</p>
              </div>
              <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                {item.reason}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
