import type { V2TableQuery } from "@/v2/shared/types/v2-table";

export const postingRulesKeys = {
  all: ["v2-posting-rules"] as const,
  list: (query: V2TableQuery) =>
    [...postingRulesKeys.all, "list", query] as const,
  detail: (id: string) => [...postingRulesKeys.all, "detail", id] as const,
  lookup: () => [...postingRulesKeys.all, "lookup"] as const,
  coverage: () => [...postingRulesKeys.all, "coverage"] as const,
  invoiceCategories: () =>
    [...postingRulesKeys.all, "invoice-categories"] as const,
};
