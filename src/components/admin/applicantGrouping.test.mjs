import test from "node:test";
import assert from "node:assert/strict";
import { applicantGroupingKeys, mockApplicantAreaWard } from "./applicantGrouping.mjs";

test("group choices follow every applied organisational level", () => {
  for (const [level, explicit, expected] of [
    ["state", false, ["none", "region", "org_district", "org_level"]],
    ["state", true, ["none", "region", "org_district"]],
    ["region", true, ["none", "org_district"]],
    ["org_district", true, ["none", "mandalam"]],
    ["mandalam", true, ["none", "area"]],
    ["area", true, ["none", "ward"]],
    ["ward", true, ["none"]],
  ]) assert.deepEqual(applicantGroupingKeys(level, explicit), expected);
});

test("mock assignments are stable and belong to supplied areas", () => {
  const areas = ["area-a", "area-b", "area-c"];
  for (let index = 1; index <= 15; index++) {
    const assignment = mockApplicantAreaWard(`sample-${index}`, areas);
    assert.ok(areas.includes(assignment.areaId));
    assert.match(assignment.wardId, /^Ward [1-5]$/);
    assert.deepEqual(assignment, mockApplicantAreaWard(`sample-${index}`, areas));
  }
  assert.equal(mockApplicantAreaWard("sample-1", []), null);
});
