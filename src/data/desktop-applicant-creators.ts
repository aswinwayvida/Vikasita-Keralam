// Desktop-only creator profiles used by the Applicants List and Applicant Profile pages.
// Mobile keeps its own data and does not import this module.

export const desktopApplicantCreatorDesignations: Record<string, string> = {
  "Vishnu P.": "District President",
  "Anitha K.": "Mandalam Secretary",
  "Rahul M.": "Booth President",
  "Nithya S.": "Booth Secretary",
  "Meera R.": "Ward President",
  "Arjun K.": "Area Secretary",
  "Sreejith Nair": "District Secretary",
  "Divya Menon": "Ward Secretary",
  "Hariprasad V": "Mandalam President",
  "Lekha Thomas": "General Secretary",
  "Manoj Kurup": "Booth Member",
  "Rekha Pillai": "Ward Member",
  "Sajeev Kumar": "Area President",
  "Aparna R": "Mahila Morcha President",
  "Vinay Joseph": "Yuva Morcha President",
  "Bindu S": "Booth Member",
  "Rajeev M": "District Treasurer",
  "Geetha Nair": "State Secretary",
};

export const desktopApplicantCreatorNames = Object.keys(desktopApplicantCreatorDesignations);

const FEMALE_CREATOR_NAMES = new Set([
  "Anitha",
  "Nithya",
  "Meera",
  "Divya",
  "Lekha",
  "Rekha",
  "Aparna",
  "Bindu",
  "Geetha",
]);

export function getDesktopCreatorDesignation(name: string): string {
  return desktopApplicantCreatorDesignations[name] || "Booth Member";
}

export function getDesktopCreatorUserId(name: string): string {
  return `desk-user:${encodeURIComponent(name)}`;
}

export function getDesktopCreatorAvatar(name: string): string {
  const firstName = name.trim().split(/\s+/)[0] || "";
  return FEMALE_CREATOR_NAMES.has(firstName)
    ? "/images/creator-avatar-female.png"
    : "/images/creator-avatar-male.png";
}
