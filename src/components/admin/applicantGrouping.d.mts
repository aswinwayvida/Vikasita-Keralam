export type ApplicantGroupKey = "none" | "region" | "org_district" | "org_level" | "mandalam" | "area" | "ward";
export function applicantGroupingKeys(level: string, explicitLevel: boolean): ApplicantGroupKey[];
export function mockApplicantAreaWard(id: string, areas: string[]): { areaId: string; wardId: string; orgLevel: string } | null;
