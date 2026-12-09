import { schemes } from "./schemes";
import { districts } from "./geo";

export type AppStatus = "pending" | "in_review" | "approved" | "rejected" | "info_required";

export type Application = {
  id: string;
  applicant: string;
  mobile: string;
  schemeId: string;
  districtId: string;
  status: AppStatus;
  createdAt: string;
};

const statuses: AppStatus[] = ["pending", "in_review", "approved", "rejected", "info_required"];
const names = ["രമേശ്", "സന്ധ്യ", "അനിൽ", "ലത", "സുരേഷ്", "ദീപ", "ബിജു", "ശ്രീലത", "ജയൻ", "നിത്യ", "വിനോദ്"];

// Organisational districts per revenue district. 25 applications are seeded per
// organisational district so every group carries a full status spread.
const ORG_DISTRICTS_PER_DISTRICT: Record<string, number> = {
  tvm: 3, klm: 2, ptm: 1, alp: 2, ktm: 2, idk: 2, ekm: 3,
  tsr: 3, pkd: 2, mlp: 3, kkd: 3, wyd: 1, knr: 2, ksd: 1,
};

const districtSequence: { districtId: string; statusIndex: number }[] = [];

districts.forEach((district, districtIndex) => {
  const orgCount = ORG_DISTRICTS_PER_DISTRICT[district.id] ?? 1;

  // Each organisational district gets 25 records. The split across the four
  // reported buckets varies per group (e.g. 4/4/4/13, 5/4/4/12) so no count is
  // ever zero and the table does not look uniform. Status indexes map to
  // ["Received", "Document Verified", "Applied", "In Review", "Rejected", "Approved"].
  for (let block = 0; block < orgCount; block += 1) {
    // Group totals vary (25, 27, 29, 31 …) so application-count sorting is meaningful.
    const size = 25 + (block % 6) * 2;
    for (let i = 0; i < size; i += 1) {
      districtSequence.push({ districtId: district.id, statusIndex: i % statuses.length });
    }
  }
});

// Each group is a contiguous run of 25 records, so the status cycle must run
// within the run: status advances every record, and the Applications page
// selects the group with floor((sequenceNumber - 1) / 25) % orgCount.

export const applications: Application[] = districtSequence.map(({ districtId, statusIndex }, i) => ({
  id: `APP-${String(i + 1).padStart(4, "0")}`,
  applicant: `${names[i % names.length]} ${["കുമാർ", "നായർ", "മേനോൻ", "ജോസഫ്"][i % 4]}`,
  mobile: `9${String(400000000 + i * 211).slice(0, 9)}`,
  schemeId: schemes[i % schemes.length].id,
  districtId,
  status: statuses[statusIndex] ?? statuses[0],
  createdAt: new Date(Date.now() - i * 86400000).toISOString(),
}));
