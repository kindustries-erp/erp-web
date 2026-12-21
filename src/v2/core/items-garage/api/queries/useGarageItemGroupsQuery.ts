import { useQuery } from "@tanstack/react-query";
import { garageItemGroupsV2Api } from "../garageItemGroupsApi";
import { garageItemsKeys } from "./garageItemsKeys";

/** Toàn bộ nhóm hàng: dùng cho tab nhóm hàng và ô chọn nhóm của mã hàng */
export function useGarageItemGroupsQuery(enabled = true) {
  return useQuery({
    queryKey: garageItemsKeys.groups(),
    queryFn: garageItemGroupsV2Api.list,
    enabled,
    staleTime: 30_000,
  });
}
