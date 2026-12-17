export const companyProfileKeys = {
  all: ["v2", "company-profile-management"] as const,
  detail: () => [...companyProfileKeys.all, "detail"] as const,
};
