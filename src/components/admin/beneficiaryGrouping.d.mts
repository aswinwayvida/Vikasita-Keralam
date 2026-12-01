export type BeneficiaryGroupKey = "none" | "scheme" | "region" | "org_district" | "org_level" | "mandalam" | "area" | "ward";
export function beneficiaryGroupingKeys(level: string, explicitLevel: boolean): BeneficiaryGroupKey[];
