import test from "node:test";
import assert from "node:assert/strict";
import { beneficiaryGroupingKeys } from "./beneficiaryGrouping.mjs";

test("beneficiary grouping options follow the applied organisational level", () => {
  for (const [level, explicit, expected] of [
    ["state", false, ["none", "scheme", "region", "org_district", "org_level"]],
    ["state", true, ["none", "scheme", "region", "org_district"]],
    ["region", true, ["none", "scheme", "org_district"]],
    ["org_district", true, ["none", "scheme", "mandalam"]],
    ["mandalam", true, ["none", "scheme", "area"]],
    ["area", true, ["none", "scheme", "ward"]],
    ["ward", true, ["none", "scheme"]],
  ]) assert.deepEqual(beneficiaryGroupingKeys(level, explicit), expected);
});
