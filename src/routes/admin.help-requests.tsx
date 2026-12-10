import { createFileRoute } from "@tanstack/react-router";
import { ApplicationsPage } from "@/routes/admin.applications";

export const Route = createFileRoute("/admin/help-requests")({
  head: () => ({ meta: [{ title: "Help Requests · Admin" }] }),
  component: HelpRequestsPage,
});

function HelpRequestsPage() {
  return <ApplicationsPage helpRequests />;
}
