import { createFileRoute } from "@tanstack/react-router";
import { ApplicationsPage } from "./admin.applications";

export const Route = createFileRoute("/admin/beneficiaries-list")({
  head: () => ({ meta: [{ title: "Beneficiaries List · Admin" }] }),
  component: BeneficiariesListRoute,
});

function BeneficiariesListRoute() {
  return <ApplicationsPage beneficiariesOnly />;
}
