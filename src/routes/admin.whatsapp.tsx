import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Archive,
  BellOff,
  Check,
  CheckCheck,
  ChevronDown,
  Filter,
  Info,
  Megaphone,
  MailOpen,
  MessageCircle,
  MoreVertical,
  Paperclip,
  Phone,
  Plus,
  Search,
  Send,
  Smile,
  User,
  X,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { whatsappCampaigns } from "@/data/volunteers";
import { mockUsers } from "@/data/users";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/whatsapp")({
  head: () => ({ meta: [{ title: "Chat · Admin" }] }),
  component: ChatPage,
});

type Recipient = {
  id: string;
  name: string;
  role: string;
  location: string;
  kind: "user" | "applicant";
  avatar?: string;
  phone?: string;
};

type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed";

type Message = {
  id: string;
  from: "me" | "them";
  text: string;
  at: string;
  status: MessageStatus;
  attachment?: string;
};

type Conversation = {
  id: string;
  recipient: Recipient;
  messages: Message[];
  draft: string;
  unread: number;
  muted: boolean;
  archived: boolean;
  updatedAt: number;
};

const EXCLUDED = /rajeev|suresh gopi|muraleedharan/i;
const USERS: Recipient[] = mockUsers.filter((user) => !EXCLUDED.test(user.name)).slice(0, 20).map((user) => ({
  id: `user-${user.id}`,
  name: user.name,
  role: user.designationEn ?? "Party worker",
  location: user.districtNameEn ?? "Kerala",
  kind: "user",
  avatar: "/images/chat-user-avatar.png",
  phone: user.mobile,
}));

const APPLICANT_NAMES = ["Deepa Nair", "Ramesh Kumar", "Nithya Joseph", "Suresh Joseph", "Lakshmi Amma", "Bijoy Menon", "Anitha R", "Manoj P", "Sreelatha K", "Vinod Nair", "Kavya Das", "Arun Pillai", "Meera Menon", "Rahul V", "Sini Thomas", "Jayan Kumar", "Remya R", "Nikhil Kurup", "Arya Mohan", "Pradeep S"];
const APPLICANT_DISTRICTS = ["Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam", "Idukki", "Ernakulam", "Thrissur", "Palakkad", "Malappuram", "Kozhikode", "Wayanad", "Kannur", "Kasaragod"];
const APPLICANT_SCHEMES = ["PM Ujjwala", "PM-KISAN", "PM Matru Vandana", "IGNOAPS", "PM Mudra", "PM Awas", "Ayushman Bharat"];

const APPLICANTS: Recipient[] = Array.from({ length: 45 }, (_, index) => ({
  id: `app-${index + 1}`,
  name: APPLICANT_NAMES[index % APPLICANT_NAMES.length],
  role: `Applicant · ${APPLICANT_SCHEMES[index % APPLICANT_SCHEMES.length]}`,
  location: APPLICANT_DISTRICTS[index % APPLICANT_DISTRICTS.length],
  kind: "applicant" as const,
}));

const RECIPIENTS: Recipient[] = [...USERS, ...APPLICANTS].map((recipient, index) => ({ ...recipient, phone: recipient.phone ?? `98${String(76500000 + index * 137).slice(0, 8)}` }));

const EMOJIS = ["😀","😃","😄","😁","😆","😅","😂","🙂","😉","😊","😍","😘","😎","🤔","😐","🙄","😴","😢","😭","😤","👍","👎","👏","🙏","💪","🎉","🔥","✅","❗","❓","📌","❤️"];

const BROADCASTS = Array.from({ length: 10 }, (_, index) => {
  const base = whatsappCampaigns[index % whatsappCampaigns.length];
  return { ...base, id: `${base.id}-${index}` };
});

const USER_THREADS = [
  [
    "Good morning. I have shared the updated applicant list for this mandalam.",
    "Received, thank you. I will review it after the morning rounds.",
    "Two applications need document verification — I have flagged them for you.",
  ],
  [
    "The booth-level survey is complete for our ward.",
    "Great. Please upload the summary sheet when you get a chance.",
    "Uploading now. I have also shared the pending beneficiary list.",
  ],
  [
    "Can we reassign the Kazhakkoottam follow-ups to me?",
    "Done — they are now in your queue.",
    "Thank you, I will start calling them today.",
  ],
];

const APPLICANT_THREADS = [
  [
    "Hello, I submitted my scheme application last week. Could you check the status?",
    "Your application is under review and the documents are verified.",
    "Thank you for the update.",
  ],
  [
    "I need help uploading my income certificate.",
    "Sure — open the application and use the upload button on the Documents tab.",
    "Uploaded successfully. Thank you for the guidance.",
  ],
  [
    "Is my PM-KISAN instalment approved for this month?",
    "It is marked as a beneficiary for October.",
    "That is a relief, thank you.",
  ],
];

const THREAD_TIMES = ["10:04 AM", "10:12 AM", "10:15 AM"];

const seedMessages = (recipient: Recipient): Message[] => {
  const variant = recipient.name.length % 3;
  const texts = (recipient.kind === "user" ? USER_THREADS : APPLICANT_THREADS)[variant];
  return texts.map((text, index) => ({
    id: `${recipient.id}-m${index + 1}`,
    from: index % 2 === 0 ? ("them" as const) : ("me" as const),
    text,
    at: THREAD_TIMES[index] ?? "10:15 AM",
    status: "read" as MessageStatus,
  }));
};
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

type BroadcastRecipient = {
  recipient: Recipient;
  status: "pending" | "sent" | "delivered" | "read" | "failed";
  sentAt: string;
  deliveredAt?: string;
  readAt?: string;
  reason?: string;
  reply?: string;
  replyAt?: string;
  unread?: number;
};

function buildBroadcastRecipients(sent: number): BroadcastRecipient[] {
  const total = Math.min(12, Math.max(6, Math.round(sent / 2000)));
  return RECIPIENTS.slice(0, total).map((recipient, index) => {
    const status: BroadcastRecipient["status"] =
      index === total - 1 ? "failed" : index === total - 2 ? "pending" : index === total - 3 ? "sent" : index % 3 === 0 ? "read" : "delivered";
    return {
      recipient,
      status,
      sentAt: "10:04 AM",
      deliveredAt: ["delivered", "read"].includes(status) ? "10:05 AM" : undefined,
      readAt: status === "read" ? "10:11 AM" : undefined,
      reason: status === "failed" ? "Number not on WhatsApp" : undefined,
      reply: index < 3 ? ["Thank you, received.", "Please share the scheme details.", "Noted, will visit the booth."][index] : undefined,
      replyAt: index < 3 ? ["10:22 AM", "10:31 AM", "11:02 AM"][index] : undefined,
      unread: index < 3 ? [1, 2, 0][index] : 0,
    };
  });
}

function BroadcastView({
  campaign,
  onClose,
  onReply,
}: {
  campaign: (typeof BROADCASTS)[number];
  onClose: () => void;
  onReply: (recipient: Recipient) => void;
}) {
  const { lang } = useLang();
  const [tab, setTab] = useState<"overview" | "recipients" | "replies">("overview");
  const [statusFilter, setStatusFilter] = useState<"all" | BroadcastRecipient["status"]>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [infoOpen, setInfoOpen] = useState(true);
  const [moreOpen, setMoreOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const recipients = useMemo(() => buildBroadcastRecipients(campaign.sent), [campaign.id, campaign.sent]);
  const failed = Math.max(0, campaign.sent - campaign.delivered);
  const replies = recipients.filter((item) => item.reply);
  const filtered = recipients.filter(
    (item) =>
      (statusFilter === "all" || item.status === statusFilter) &&
      item.recipient.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const pageSize = 8;
  const paged = filtered.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage(0);
    setNotice("");
  }, [statusFilter, query, tab, campaign.id]);

  const stats = [
    { id: "total" as const, label: "Total recipients", value: campaign.sent, cls: "bg-[#F4F6F8] text-slate-700 dark:bg-slate-800 dark:text-slate-200" },
    { id: "delivered" as const, label: "Delivered", value: campaign.delivered, cls: "bg-[#EFF8F3] text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" },
    { id: "read" as const, label: "Read", value: campaign.read, cls: "bg-[#EFF5FC] text-blue-700 dark:bg-blue-950/50 dark:text-blue-300" },
    { id: "failed" as const, label: "Failed", value: failed, cls: "bg-[#FDF1F1] text-red-700 dark:bg-red-950/50 dark:text-red-300" },
  ];

  const exportCsv = () => {
    const rows = [
      ["Name", "Type", "Location", "Status", "Sent", "Delivered", "Read", "Failure reason"],
      ...recipients.map((item) => [
        item.recipient.name,
        item.recipient.kind,
        item.recipient.location,
        item.status,
        item.sentAt,
        item.deliveredAt ?? "",
        item.readAt ?? "",
        item.reason ?? "",
      ]),
    ];
    const blob = new Blob([rows.map((row) => row.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${campaign.id}-recipients.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="flex min-h-0 flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-4 py-2.5">
        <button type="button" onClick={onClose} className="flex items-center gap-2 text-left">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Send className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-sm font-bold text-foreground">{campaign.name[lang]}</span>
            <span className="block text-[10.5px] text-muted-foreground">
              {campaign.sent.toLocaleString()} recipients · {new Date(`${campaign.date}T10:04:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}, 10:04 AM
            </span>
          </span>
        </button>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="rounded-md border border-border px-2.5 py-1.5 text-[11px] font-semibold hover:bg-muted">
            View report
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen((open) => !open)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            aria-label="Broadcast information"
          >
            <Info className="h-4 w-4" />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
              aria-label="More actions"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-10 z-30 w-48 overflow-hidden rounded-lg border border-border bg-card shadow-lg">
                <button type="button" onClick={() => { setMoreOpen(false); setNotice("Broadcast duplicated as a draft."); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-[11.5px] hover:bg-muted">
                  Duplicate broadcast
                </button>
                <button type="button" onClick={() => { setMoreOpen(false); setTab("replies"); }} className="flex w-full items-center gap-2 border-t border-border px-3 py-2 text-left text-[11.5px] hover:bg-muted">
                  View replies
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stats.map((stat) => (
              <button
                key={stat.id}
                type="button"
                onClick={() => {
                  setTab("recipients");
                  setStatusFilter(stat.id === "total" ? "all" : stat.id);
                }}
                className={cn("rounded-lg border border-border px-3 py-2 text-left", stat.cls)}
              >
                <span className="block text-[9.5px] font-bold uppercase tracking-wide opacity-80">{stat.label}</span>
                <span className="block text-lg font-extrabold tabular-nums">{stat.value.toLocaleString()}</span>
              </button>
            ))}
          </div>

          <div className="mt-3 flex gap-1 border-b border-border">
            {([
              { id: "overview" as const, label: "Overview" },
              { id: "recipients" as const, label: "Recipients" },
              { id: "replies" as const, label: `Replies (${replies.length})` },
            ]).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "-mb-px border-b-2 px-3 py-2 text-[11.5px] font-semibold",
                  tab === item.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {notice && (
            <p className="mt-3 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-[11px] font-medium text-primary">
              {notice}
            </p>
          )}

          {tab === "overview" && (
            <div className="mt-3 space-y-3">
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 dark:border-orange-900 dark:bg-orange-950/40">
                <p className="text-[12.5px] font-semibold text-foreground">{campaign.name[lang]}</p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  Dear citizen, this is a broadcast from Vikasita Keralam about {campaign.name.en.toLowerCase()}.
                </p>
                <span className="mt-2 block text-right text-[10px] text-muted-foreground">{campaign.date} · 10:04 AM</span>
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-muted-foreground">Delivery success</span>
                  <span className="text-foreground">{Math.round((campaign.delivered / campaign.sent) * 100)}%</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-emerald-600" style={{ width: `${(campaign.delivered / campaign.sent) * 100}%` }} />
                </div>
              </div>
              {failed > 0 && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  <span>{failed.toLocaleString()} messages failed to deliver.</span>
                  <button type="button" onClick={() => { setTab("recipients"); setStatusFilter("failed"); }} className="font-bold underline">
                    Review failed
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === "recipients" && (
            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search recipients"
                  className="h-8 flex-1 rounded-md border border-border bg-background px-2.5 text-xs outline-none"
                />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                  className="h-8 rounded-md border border-border bg-background px-2 text-xs"
                >
                  {(["all", "pending", "sent", "delivered", "read", "failed"] as const).map((status) => (
                    <option key={status} value={status}>
                      {status === "all" ? "All statuses" : status}
                    </option>
                  ))}
                </select>
                <button type="button" onClick={exportCsv} className="h-8 rounded-md border border-border px-2.5 text-[11px] font-semibold hover:bg-muted">
                  Export
                </button>
              </div>
              <table className="w-full text-left text-[11px]">
                <thead className="text-[9.5px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="py-1.5">Recipient</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Sent</th>
                    <th>Delivered</th>
                    <th>Read</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((item) => (
                    <tr key={item.recipient.id} className="border-t border-border/60">
                      <td className="py-1.5 font-semibold">{item.recipient.name}</td>
                      <td className="capitalize">{item.recipient.kind}</td>
                      <td>{item.recipient.location}</td>
                      <td>
                        <span className="capitalize">{item.status}</span>
                        {item.reason && <span className="block text-[9.5px] text-red-600">{item.reason}</span>}
                      </td>
                      <td>{item.sentAt}</td>
                      <td>{item.deliveredAt ?? "—"}</td>
                      <td>{item.readAt ?? "—"}</td>
                    </tr>
                  ))}
                  {paged.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-muted-foreground">
                        No recipients match the filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>
                  {filtered.length} recipients · page {page + 1}/{Math.max(1, Math.ceil(filtered.length / pageSize))}
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    disabled={page === 0}
                    onClick={() => setPage((current) => Math.max(0, current - 1))}
                    className="rounded border border-border px-2 py-1 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={(page + 1) * pageSize >= filtered.length}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded border border-border px-2 py-1 disabled:opacity-40"
                  >
                    Next
                  </button>
                </span>
              </div>
            </div>
          )}

          {tab === "replies" && (
            <div className="mt-3 space-y-2">
              {replies.length === 0 && <p className="text-[11px] text-muted-foreground">No replies yet.</p>}
              {replies.map((item) => (
                <div key={item.recipient.id} className="flex items-start gap-3 rounded-lg border border-border p-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                    {initials(item.recipient.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[12px] font-semibold">
                      {item.recipient.name}
                      {!!item.unread && (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                          {item.unread}
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {item.recipient.kind === "user" ? "Party worker" : "Applicant"} · {item.recipient.location}
                    </p>
                    <p className="mt-1 text-[11.5px]">{item.reply}</p>
                    <p className="mt-0.5 text-[9.5px] text-muted-foreground">{item.replyAt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReply(item.recipient)}
                    className="rounded-md border border-border px-2 py-1 text-[10.5px] font-semibold hover:bg-muted"
                  >
                    Reply
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {infoOpen && (
          <aside className="hidden w-64 shrink-0 overflow-y-auto border-l border-border bg-card p-4 text-[11px] md:block">
            <p className="text-sm font-bold text-foreground">{campaign.name[lang]}</p>
            <dl className="mt-3 space-y-2">
              {[
                ["Created by", "State Admin"],
                ["Created", `${campaign.date} 09:40 AM`],
                ["Sent", `${campaign.date} 10:04 AM`],
                ["Audience", "Mixed · Users and Applicants"],
                ["Schemes", "PM-KISAN, PM Ujjwala"],
                ["Filters", "District: Thiruvananthapuram"],
                ["Location", "Thiruvananthapuram"],
                ["Total recipients", campaign.sent.toLocaleString()],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</dt>
                  <dd className="font-semibold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-border bg-card px-3 py-2">
        <button
          type="button"
          onClick={() => setNotice("Duplicate broadcast draft created with the same message and audience.")}
          className="rounded-md border border-border px-2.5 py-1.5 text-[11px] font-semibold hover:bg-muted"
        >
          Duplicate broadcast
        </button>
        <button
          type="button"
          onClick={() => setTab("replies")}
          className="rounded-md border border-border px-2.5 py-1.5 text-[11px] font-semibold hover:bg-muted"
        >
          View replies
        </button>
        {failed > 0 && (
          <button
            type="button"
            onClick={() => setNotice(`Retrying ${failed.toLocaleString()} failed messages after confirmation.`)}
            className="rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-bold text-primary-foreground"
          >
            Retry failed ({failed.toLocaleString()})
          </button>
        )}
      </footer>
    </section>
  );
}

function ChatPage() {
  const { lang } = useLang();
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    RECIPIENTS.slice(0, 65).map((recipient, index) => ({
      id: `conv-${recipient.id}`,
      recipient,
      messages: seedMessages(recipient),
      draft: "",
      unread: index < 14 || (index >= 20 && index < 34) ? ((index % 3) + 1) : 0,
      muted: false,
      archived: false,
      updatedAt: Date.now() - index * 60000,
    }))
  );
  const [activeId, setActiveId] = useState<string>(`conv-${RECIPIENTS[0].id}`);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "unread" | "users" | "applicants" | "broadcasts">("all");
  const [kindFilter, setKindFilter] = useState<"all" | "user" | "applicant">("all");
  const [kindMenuOpen, setKindMenuOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [activeBroadcastId, setActiveBroadcastId] = useState<string | null>(null);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<"user" | "applicant">("user");
  const [pickerQuery, setPickerQuery] = useState("");
  const [pickerLocation, setPickerLocation] = useState("all");
  const [pickedId, setPickedId] = useState<string>("");
  const [infoOpen, setInfoOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];
  const activeBroadcast = BROADCASTS.find((b) => b.id === activeBroadcastId);

  const visibleConversations = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (tab === "broadcasts") return [];
    if (tab === "users") return conversations.filter((c) => c.recipient.kind === "user" && !c.archived).filter((c) => c.recipient.name.toLowerCase().includes(text));
    if (tab === "applicants") return conversations.filter((c) => c.recipient.kind === "applicant" && !c.archived).filter((c) => c.recipient.name.toLowerCase().includes(text));
    return conversations
      .filter((conversation) => !conversation.archived)
      .filter((conversation) => (tab === "unread" ? conversation.unread > 0 : true))
      .filter((conversation) => conversation.recipient.name.toLowerCase().includes(text))
      .filter((conversation) => kindFilter === "all" || conversation.recipient.kind === kindFilter)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [conversations, query, tab, kindFilter]);
  const inboxItems = useMemo(() => {
    const chats = visibleConversations.map((conversation) => ({
      type: "chat" as const,
      id: conversation.id,
      at: conversation.updatedAt,
      conversation,
    }));
    const broadcasts = BROADCASTS.map((campaign, index) => ({
      type: "broadcast" as const,
      id: campaign.id,
      at: Date.now() - (index + 1) * 170000,
      campaign,
    }));
    if (tab === "unread") return chats;
    if (tab === "users" || tab === "applicants") return chats;
    if (tab === "broadcasts") return broadcasts;
    // Chats first (users and applicants), broadcasts after, so the inbox leads with people.
    return [...chats, ...broadcasts];
  }, [visibleConversations, tab]);

  const pickerList = useMemo(() => {
    const text = pickerQuery.trim().toLowerCase();
    return RECIPIENTS.filter((recipient) => recipient.kind === pickerTab)
      .filter((recipient) => recipient.name.toLowerCase().includes(text))
      .filter((recipient) => pickerLocation === "all" || recipient.location === pickerLocation);
  }, [pickerTab, pickerQuery, pickerLocation]);

  const locations = useMemo(
    () => Array.from(new Set(RECIPIENTS.filter((r) => r.kind === pickerTab).map((r) => r.location))),
    [pickerTab]
  );

  const updateConversation = (id: string, patch: Partial<Conversation>) =>
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id ? { ...conversation, ...patch, updatedAt: Date.now() } : conversation
      )
    );

  const openConversation = (recipient: Recipient) => {
    const existing = conversations.find((c) => c.recipient.id === recipient.id);
    if (existing) {
      setActiveId(existing.id);
      updateConversation(existing.id, { archived: false });
    } else {
      const id = `conv-${recipient.id}`;
      setConversations((current) => [
        {
          id,
          recipient,
          messages: [],
          draft: "",
          unread: 0,
          muted: false,
          archived: false,
          updatedAt: Date.now(),
        },
        ...current,
      ]);
      setActiveId(id);
    }
    setPickerOpen(false);
    setPickedId("");
  };

  const send = () => {
    if (!active) return;
    const text = active.draft.trim();
    if (!text && attachments.length === 0) return;
    const message: Message = {
      id: `${active.id}-${Date.now()}`,
      from: "me",
      text,
      at: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      status: "sending",
      attachment: attachments[0],
    };
    updateConversation(active.id, {
      messages: [...active.messages, message],
      draft: "",
    });
    setAttachments([]);
    setTimeout(() => {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === active.id
            ? {
                ...conversation,
                messages: conversation.messages.map((m) =>
                  m.id === message.id ? { ...m, status: "delivered" } : m
                ),
              }
            : conversation
        )
      );
    }, 900);
  };

  useEffect(() => {
    setAttachments([]);
    setInfoOpen(false);
    setMoreOpen(false);
  }, [activeId]);

  const statusIcon = (status: MessageStatus) => {
    if (status === "failed") return <X className="h-3 w-3 text-destructive" />;
    if (status === "read") return <CheckCheck className="h-3 w-3 text-sky-600" />;
    if (status === "delivered") return <CheckCheck className="h-3 w-3 text-primary-foreground/70" />;
    if (status === "sent") return <Check className="h-3 w-3 text-primary-foreground/70" />;
    return <Check className="h-3 w-3 text-primary-foreground/50" />;
  };

  return (
    <div className="flex h-[calc(100vh-6.5rem)] min-h-[560px] flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[380px_1fr]">
        {/* Conversation rail */}
        <aside className="flex min-h-0 flex-col border-b border-border bg-card md:border-b-0 md:border-r">
          <div className="flex items-center gap-2 px-4 py-3">
            <h1 className="font-display text-lg font-bold text-foreground">Chat</h1>
            <div className="relative ml-auto">
              <button
                type="button"
                onClick={() => setNewMenuOpen((open) => !open)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                aria-label="New message"
              >
                <Plus className="h-4 w-4" />
              </button>
              {newMenuOpen && (
                <div className="absolute right-0 top-11 z-30 w-44 overflow-hidden rounded-lg border border-border bg-card shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setNewMenuOpen(false);
                      setPickerOpen(true);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold hover:bg-muted"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-primary" /> New Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewMenuOpen(false)}
                    className="flex w-full items-center gap-2 border-t border-border px-3 py-2 text-left text-xs font-semibold hover:bg-muted"
                  >
                    <Send className="h-3.5 w-3.5 text-primary" /> New Broadcast
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="px-3">
            <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-2">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search conversations"
                className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-2.5">
            {(["all", "unread", "users", "applicants", "broadcasts"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition-colors",
                  tab === id ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                )}
              >
                {id}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {inboxItems.length === 0 && (
              <p className="px-4 py-6 text-center text-[11px] text-muted-foreground">No conversations found.</p>
            )}
            {inboxItems.map((item) => {
              if (item.type === "broadcast") {
                const campaign = item.campaign;
                return (
                  <button
                    key={campaign.id}
                    type="button"
                    onClick={() => setActiveBroadcastId(campaign.id)}
                    className={cn(
                      "flex w-full items-center gap-3 border-t border-border/60 border-l-2 px-3 py-2.5 text-left transition-colors",
                      activeBroadcastId === campaign.id
                        ? "border-l-primary bg-orange-50/70 dark:bg-orange-950/30"
                        : "border-l-transparent hover:bg-muted/50"
                    )}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Megaphone className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[12.5px] font-semibold text-foreground">{campaign.name[lang]}</span>
                        <span className="shrink-0 text-[10px] text-muted-foreground">{campaign.date.slice(5)}</span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                        <CheckCheck className="h-3 w-3 text-sky-500" />
                        {campaign.delivered.toLocaleString()} delivered
                      </span>
                    </span>
                    {tab !== "broadcasts" && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted-foreground">Broadcast</span>
                    )}
                  </button>
                );
              }
              const conversation = item.conversation;
              const last = conversation.messages[conversation.messages.length - 1];
              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => { setActiveBroadcastId(null); setActiveId(conversation.id); }}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors",
                    !activeBroadcastId && conversation.id === active?.id ? "bg-muted/80" : "hover:bg-muted/50"
                  )}
                >
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold", conversation.recipient.kind === "applicant" ? "bg-orange-100 text-orange-700 ring-1 ring-orange-300 dark:bg-orange-950/50 dark:text-orange-300" : "bg-primary/10 text-primary ring-1 ring-primary/20")}>{conversation.recipient.avatar ? <img src={conversation.recipient.avatar} alt="" className="h-full w-full rounded-full object-cover" /> : initials(conversation.recipient.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[12.5px] font-semibold text-foreground">{conversation.recipient.name}</span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {last?.at ?? ""}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                      {last ? `${last.from === "me" ? "You: " : ""}${last.text || "Attachment"}` : "No messages yet"}
                    </span>
                  </span>
                  {conversation.unread > 0 && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                      {conversation.unread}
                    </span>
                  )}
                </button>
              );
            })}

            
          </div>
        </aside>

        {/* Chat pane */}
        {activeBroadcast ? (
          <BroadcastView
            campaign={activeBroadcast}
            onClose={() => setActiveBroadcastId(null)}
            onReply={(recipient) => openConversation(recipient)}
          />
        ) : active ? (
          <section className="flex min-h-0 flex-col">
            <header className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-3">
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold", active.recipient.kind === "applicant" ? "bg-orange-100 text-orange-700 ring-1 ring-orange-300 dark:bg-orange-950/50 dark:text-orange-300" : "bg-primary/10 text-primary ring-1 ring-primary/20")}>
                  {initials(active.recipient.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">{active.recipient.name}</p>
                  <p className="truncate text-[10.5px] text-muted-foreground">
                    {active.recipient.role} · {active.recipient.location}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <a
                  href={`tel:${active.recipient.phone ?? ""}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Call"
                >
                  <Phone className="h-4 w-4" />
                </a>
                <a
                  href={`https://wa.me/91${active.recipient.phone ?? ""}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                  aria-label="WhatsApp"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.83 9.83 0 0 1 6.988 2.898 9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413" />
                  </svg>
                </a>
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Search conversation"
                >
                  <Search className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setInfoOpen((open) => !open)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Conversation information"
                >
                  <Info className="h-4 w-4" />
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMoreOpen((open) => !open)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="More actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                  {moreOpen && (
                    <div className="absolute right-0 top-10 z-30 w-48 overflow-hidden rounded-lg border border-border bg-card shadow-lg">
                      {[
                        { icon: User, label: "View profile" },
                        { icon: MailOpen, label: "Mark as unread" },
                        { icon: BellOff, label: active.muted ? "Unmute notifications" : "Mute notifications" },
                        { icon: Archive, label: "Archive conversation" },
                      ].map(({ icon: Icon, label }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            if (label === "Mark as unread") updateConversation(active.id, { unread: 1 });
                            if (label.includes("Mute")) updateConversation(active.id, { muted: !active.muted });
                            if (label.startsWith("Archive")) updateConversation(active.id, { archived: true });
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-[11.5px] font-medium hover:bg-muted"
                        >
                          <Icon className="h-3.5 w-3.5 text-muted-foreground" /> {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </header>

            <div className="flex min-h-0 flex-1">
              <div
                className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 12px 12px, rgba(255,105,0,0.05) 1.5px, transparent 1.6px)",
                  backgroundSize: "28px 28px",
                }}
              >
                <div className="flex justify-center">
                  <span className="rounded-md bg-card/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground shadow-xs">
                    Today
                  </span>
                </div>
                {active.messages.length === 0 && (
                  <p className="pt-6 text-center text-[11px] text-muted-foreground">
                    No messages yet. Say hello to start the conversation.
                  </p>
                )}
                {active.messages.map((message) => {
                  const mine = message.from === "me";
                  return (
                    <div key={message.id} className={cn("flex items-end gap-1.5", mine ? "justify-end" : "justify-start")}>
                      {!mine && (<span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[9px] font-bold text-primary">{active.recipient.avatar ? <img src={active.recipient.avatar} alt="" className="h-full w-full rounded-full object-cover" /> : initials(active.recipient.name)}</span>)}
                      <div
                        className={cn(
                          "relative max-w-[78%] rounded-lg px-2.5 py-2 pr-16 text-[12.5px] leading-relaxed shadow-sm",
                          mine
                            ? "rounded-tr-none bg-orange-50 text-foreground dark:bg-orange-950/40"
                            : "rounded-tl-none border border-border bg-card text-foreground"
                        )}
                      >
                        {message.text && <p>{message.text}</p>}
                        {message.attachment && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-primary">
                            <Paperclip className="h-3 w-3" /> {message.attachment}
                          </p>
                        )}
                        <span className="absolute bottom-1 right-2 flex items-center gap-1 text-[9.5px] text-muted-foreground">
                          {message.at}
                          {mine && statusIcon(message.status)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {infoOpen && (
                <aside className="hidden w-64 shrink-0 overflow-y-auto border-l border-border bg-card p-4 md:block">
                  <div className="flex flex-col items-center text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-base font-bold text-primary">
                      {initials(active.recipient.name)}
                    </span>
                    <p className="mt-2 text-sm font-bold text-foreground">{active.recipient.name}</p>
                    <p className="text-[11px] text-muted-foreground">{active.recipient.role}</p>
                  </div>
                  <dl className="mt-4 space-y-2 text-[11.5px]">
                    <div>
                      <dt className="text-[9.5px] uppercase tracking-wide text-muted-foreground">Type</dt>
                      <dd className="font-semibold text-foreground">
                        {active.recipient.kind === "user" ? "Party worker" : "Applicant"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[9.5px] uppercase tracking-wide text-muted-foreground">Location</dt>
                      <dd className="font-semibold text-foreground">{active.recipient.location}</dd>
                    </div>
                    <div>
                      <dt className="text-[9.5px] uppercase tracking-wide text-muted-foreground">Shared media</dt>
                      <dd className="text-muted-foreground">No media yet</dd>
                    </div>
                    <div>
                      <dt className="text-[9.5px] uppercase tracking-wide text-muted-foreground">Internal notes</dt>
                      <dd className="text-muted-foreground">None</dd>
                    </div>
                  </dl>
                </aside>
              )}
            </div>

            <footer className="border-t border-border bg-card p-2.5">
              {attachments.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {attachments.map((file) => (
                    <span
                      key={file}
                      className="flex items-center gap-1 rounded-md border border-border bg-muted px-2 py-1 text-[10.5px] font-medium"
                    >
                      <Paperclip className="h-3 w-3" /> {file}
                      <button
                        type="button"
                        onClick={() => setAttachments((current) => current.filter((f) => f !== file))}
                        aria-label={`Remove ${file}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {emojiOpen && (
                <div className="mb-2 grid max-h-40 w-64 grid-cols-8 gap-1 overflow-y-auto rounded-lg border border-border bg-card p-2 shadow-lg">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => updateConversation(active.id, { draft: `${active.draft}${emoji}` })}
                      className="flex h-7 w-7 items-center justify-center rounded text-base hover:bg-muted"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-end gap-2 rounded-2xl border border-border bg-background px-2 py-1.5">
                <input
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) setAttachments((current) => [...current, file.name]);
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                  aria-label="Attach file"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <textarea
                  value={active.draft}
                  onChange={(event) => updateConversation(active.id, { draft: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      send();
                    }
                  }}
                  rows={1}
                  placeholder="Type a message"
                  className="max-h-24 min-h-8 w-full resize-none bg-transparent py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setEmojiOpen((open) => !open)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                  aria-label="Insert emoji"
                >
                  <Smile className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={send}
                  disabled={!active.draft.trim() && attachments.length === 0}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
                  aria-label="Send message"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </footer>
          </section>
        ) : (
          <div className="flex items-center justify-center text-sm text-muted-foreground">
            Select a conversation
          </div>
        )}

        {/* Recipient picker */}
        {pickerOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/40 p-4">
            <div className="flex h-[520px] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <h2 className="text-sm font-bold text-foreground">New chat</h2>
                <button type="button" onClick={() => setPickerOpen(false)} aria-label="Close">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
              <div className="flex gap-1 border-b border-border px-3 py-2">
                {(["user", "applicant"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      setPickerTab(kind);
                      setPickedId("");
                      setPickerLocation("all");
                    }}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-[11.5px] font-semibold capitalize",
                      pickerTab === kind ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {kind === "user" ? "Users" : "Applicants"}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 px-3 py-2">
                <input
                  value={pickerQuery}
                  onChange={(event) => setPickerQuery(event.target.value)}
                  placeholder="Search name"
                  className="h-8 flex-1 rounded-md border border-border bg-background px-2.5 text-xs outline-none"
                />
                <select
                  value={pickerLocation}
                  onChange={(event) => setPickerLocation(event.target.value)}
                  className="h-8 rounded-md border border-border bg-background px-2 text-xs outline-none"
                >
                  <option value="all">All locations</option>
                  {locations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>
              {tab !== "broadcasts" && (
            <div className="px-3 pb-2">
              <select
                value={kindFilter}
                onChange={(event) => setKindFilter(event.target.value as "all" | "user" | "applicant")}
                className="h-7 w-full rounded-md border border-border bg-background px-2 text-[11px] font-semibold text-foreground outline-none"
              >
                <option value="all">{tab === "unread" ? "All Unread" : "All"}</option>
                <option value="user">Users</option>
                <option value="applicant">Applicants</option>
              </select>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto">
                {pickerList.length === 0 && (
                  <p className="py-8 text-center text-[11px] text-muted-foreground">No recipients found.</p>
                )}
                {pickerList.map((recipient) => (
                  <button
                    key={recipient.id}
                    type="button"
                    onClick={() => setPickedId(recipient.id)}
                    className={cn(
                      "flex w-full items-center gap-3 px-4 py-2.5 text-left",
                      pickedId === recipient.id ? "bg-primary/10" : "hover:bg-muted/60"
                    )}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                      {initials(recipient.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-semibold">{recipient.name}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {recipient.role} · {recipient.location}
                      </span>
                    </span>
                    {pickedId === recipient.id && <Check className="h-4 w-4 text-primary" />}
                  </button>
                ))}
              </div>
              <div className="border-t border-border p-3 text-right">
                <button
                  type="button"
                  disabled={!pickedId}
                  onClick={() => {
                    const recipient = RECIPIENTS.find((r) => r.id === pickedId);
                    if (recipient) openConversation(recipient);
                  }}
                  className="rounded-md bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-40"
                >
                  Start conversation
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
