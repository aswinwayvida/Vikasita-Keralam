export function beneficiaryGroupingKeys(level, explicitLevel) {
  const keys = {
    state: explicitLevel ? ["none", "scheme", "region", "org_district"] : ["none", "scheme", "region", "org_district", "org_level"],
    region: ["none", "scheme", "org_district"],
    org_district: ["none", "scheme", "mandalam"],
    mandalam: ["none", "scheme", "area"],
    area: ["none", "scheme", "ward"],
    ward: ["none", "scheme"],
  };
  return keys[level] || ["none", "scheme"];
}
