import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { GarageCustomerApi } from "../garageCustomerApi.type";
import { garageCustomerDocumentsApi } from "../garageCustomerDocumentsApi";
import type { GarageCustomerKeys } from "../garageCustomerKeys";

interface Scope {
  keys: GarageCustomerKeys;
  customerId: string;
  enabled?: boolean;
}

/** Xe của khách (gom từ phiếu tiếp nhận và phiếu dịch vụ). */
export function useGarageCustomerVehiclesQuery({
  api,
  keys,
  customerId,
  enabled = true,
}: Scope & { api: GarageCustomerApi }) {
  return useQuery({
    queryKey: keys.vehicles(customerId),
    queryFn: () => api.vehicles(customerId),
    enabled,
  });
}

/** Phiếu dịch vụ của khách kèm `extraData` (định danh và công nợ). */
export function useGarageCustomerCasesQuery({
  keys,
  customerId,
  query,
  enabled = true,
}: Scope & { query: V2TableQuery }) {
  return useQuery({
    queryKey: keys.cases(customerId, query),
    queryFn: () => garageCustomerDocumentsApi.cases(customerId, query),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Phiếu tiếp nhận xe của khách. */
export function useGarageCustomerReceptionsQuery({
  keys,
  customerId,
  query,
  enabled = true,
}: Scope & { query: V2TableQuery }) {
  return useQuery({
    queryKey: keys.receptions(customerId, query),
    queryFn: () => garageCustomerDocumentsApi.receptions(customerId, query),
    placeholderData: keepPreviousData,
    enabled,
  });
}
