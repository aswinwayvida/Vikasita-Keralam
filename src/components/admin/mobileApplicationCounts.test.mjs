import test from "node:test";
import assert from "node:assert/strict";
import { applicationCounts, applicationMatchesStatus, applicationScope } from "./mobileApplicationCounts.mjs";

test("counts applications from the common scope and keeps both counts when a KPI is selected", () => {
  const records = [
    { ref: "1", applicant: "A", workflowStatus: "document_verification_completed", location: "Kochi" },
    { ref: "2", applicant: "A", workflowStatus: "application_received", location: "Kochi" },
    { ref: "3", applicant: "B", workflowStatus: "application_received", location: "Kannur" },
    { ref: "4", applicant: "C", workflowStatus: "review", location: "Kochi" },
  ];
  const scope = applicationScope(records, [], record => record.location === "Kochi");
  assert.deepEqual(applicationCounts(scope), { ready: 1, pending: 1 });
  for (const status of ["document_verification_completed", "application_received"]) {
    assert.equal(scope.filter(record => applicationMatchesStatus(record, status)).length, 1);
    assert.deepEqual(applicationCounts(scope), { ready: 1, pending: 1 });
  }
  assert.deepEqual(applicationCounts(applicationScope(records, [], () => false)), { ready: 0, pending: 0 });
});

test("updates and deletes replace records by application reference", () => {
  const initial = [{ ref: "1", workflowStatus: "application_received" }, { ref: "2", workflowStatus: "application_received" }];
  const changed = [...initial, { ref: "1", workflowStatus: "document_verification_completed" }];
  assert.deepEqual(applicationCounts(applicationScope(changed, [], () => true)), { ready: 1, pending: 1 });
  assert.deepEqual(applicationCounts(applicationScope(changed, ["2"], () => true)), { ready: 1, pending: 0 });
  assert.equal(applicationMatchesStatus({ workflowStatus: "applied", status: "pending" }, "application_received"), false);
});
