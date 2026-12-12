export function intakeStatus(application) {
  const status = (application.workflowStatus || application.status || "").toLowerCase();
  if (["document_verification_completed", "document_verified", "verified"].includes(status)) return "document_verification_completed";
  if (["application_received", "received", "pending"].includes(status)) return "application_received";
  return null;
}

export function applicationMatchesStatus(application, selected) {
  const status = (application.workflowStatus || application.status || "").toLowerCase();
  if (selected === "application_received" || selected === "received") return ["application_received", "received"].includes(status) || intakeStatus(application) === "application_received";
  if (selected === "document_verification_completed" || selected === "document_verified") return ["document_verification_completed", "document_verified", "verified"].includes(status) || intakeStatus(application) === "document_verification_completed";
  if (selected === "pending") return intakeStatus(application) === "document_verification_completed" || ["document_verification_completed", "document_verified", "verified"].includes(status);
  if (selected === "beneficiary" || selected === "assisted") return ["beneficiary", "assisted", "approved", "disbursed"].includes(status);
  if (selected === "review" || selected === "in_review") return ["review", "in_review"].includes(status);
  return status === selected;
}

export function applicationScope(records, deletedRefs, matchesScope) {
  const deleted = new Set(deletedRefs);
  return [...new Map(records.filter(record => !deleted.has(record.ref)).map(record => [record.ref, record])).values()].filter(matchesScope);
}

export function applicationCounts(records) {
  return records.reduce((counts, record) => {
    const status = intakeStatus(record);
    if (status === "document_verification_completed") counts.ready++;
    if (status === "application_received") counts.pending++;
    return counts;
  }, { ready: 0, pending: 0 });
}
