import type { V2TableQuery } from "@/v2/shared/types/v2-table";

export const chartAccountsKeys = {
  all: ["v2-chart-of-accounts"] as const,
  list: (query: V2TableQuery) =>
    [...chartAccountsKeys.all, "list", query] as const,
  detail: (id: string) => [...chartAccountsKeys.all, "detail", id] as const,
  options: () => [...chartAccountsKeys.all, "options"] as const,
};
