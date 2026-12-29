import { useQuery } from "@tanstack/react-query";
import type { FlowResult } from "@/v2/shared/api/flowResult";
import type { GarageCashflowRow } from "../dtos/garageCashflow.dto";
import { garageCashflowApi } from "../garageCashflowApi";
import { garageCashflowStatementApi } from "../garageCashflowStatementApi";
import { garageVoucherImpactKey } from "./garageCashflowKeys";

type Kind = Parameters<typeof garageVoucherImpactKey>[0];

const RUN: Record<
  Kind,
  (id: string) => Promise<FlowResult<GarageCashflowRow>>
> = {
  cancel: (id) => garageCashflowApi.cancel(id, true),
  unlink: (id) => garageCashflowStatementApi.unlink(id, true),
};

/** Chạy thử lệnh để nói trước những gì sẽ bị gỡ; `null` là hộp chưa mở. Luôn tính lại. */
const useImpactQuery = (kind: Kind, id: string | null) =>
  useQuery({
    queryKey: garageVoucherImpactKey(kind, id ?? ""),
    queryFn: () => RUN[kind](id!),
    enabled: Boolean(id),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });

export const useGarageCancelImpactQuery = (id: string | null) =>
  useImpactQuery("cancel", id);

export const useGarageUnlinkImpactQuery = (id: string | null) =>
  useImpactQuery("unlink", id);
