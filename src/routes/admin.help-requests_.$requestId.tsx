import { createFileRoute } from "@tanstack/react-router";
import { ApplicationDetailsPage } from "./admin.applications_.$applicationId";

export const Route = createFileRoute("/admin/help-requests_/$requestId")({
  head: () => ({ meta: [{ title: "Help Request Details · Admin" }] }),
  component: HelpRequestDetailsRoute,
});

function HelpRequestDetailsRoute() {
  const { requestId } = Route.useParams();
  return <ApplicationDetailsPage applicationId={requestId} helpRequestMode />;
}
