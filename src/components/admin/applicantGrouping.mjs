export function applicantGroupingKeys(level, explicitLevel) {
  const options = {
    state: explicitLevel ? ["none", "region", "org_district"] : ["none", "region", "org_district", "org_level"],
    region: ["none", "org_district"],
    org_district: ["none", "mandalam"],
    mandalam: ["none", "area"],
    area: ["none", "ward"],
    ward: ["none"],
  };
  return options[level] || ["none"];
}

export function mockApplicantAreaWard(id, areas) {
  if (!areas.length) return null;
  const index = Math.max(0, Number(id.match(/-(\d+)$/)?.[1] || 1) - 1);
  return { areaId: areas[index % areas.length], wardId: `Ward ${1 + Math.floor(index / areas.length) % 5}`, orgLevel: ["region", "org_district", "mandalam", "area", "ward"][index % 5] };
}
