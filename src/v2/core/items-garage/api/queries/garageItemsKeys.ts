import type { V2TableQuery } from "@/v2/shared/types/v2-table";

export const garageItemsKeys = {
  all: ["v2-items-garage"] as const,
  list: (query: V2TableQuery) =>
    [...garageItemsKeys.all, "list", query] as const,
  groups: () => [...garageItemsKeys.all, "groups"] as const,
  detail: (id: string) => [...garageItemsKeys.all, "detail", id] as const,
};
