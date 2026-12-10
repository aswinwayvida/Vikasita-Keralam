import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/beneficiaries")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/Applicants" });
  },
});
