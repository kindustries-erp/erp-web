import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  GarageReleaseRequest,
  GarageSettleRequest,
} from "@/v2/core/cases-garage";
import {
  caseSettlementApi,
  type SettlementStatementQuery,
} from "../caseSettlementApi";
import { casesKeys } from "./casesKeys";
import { invalidateCaseData } from "./invalidateCaseData";

/** Các khoản của phiếu; khóa nằm dưới phiếu nên thu chi, gắn hóa đơn xong cũng tải lại. */
export const useCaseSettlementQuery = (caseId: string, enabled = true) =>
  useQuery({
    queryKey: casesKeys.detailResource(caseId, "settlement"),
    queryFn: () => caseSettlementApi.byCase(caseId),
    enabled: enabled && Boolean(caseId),
    staleTime: 30_000,
  });

/** Dòng sao kê chọn được. Số còn lại đổi theo người khác nên không giữ cache. */
export const useSettlementStatementsQuery = (
  caseId: string,
  debtId: string,
  query: SettlementStatementQuery,
  enabled: boolean,
) =>
  useQuery({
    queryKey: [
      ...casesKeys.detailResource(caseId, "settlement-statements"),
      debtId,
      query,
    ],
    queryFn: () => caseSettlementApi.statements(debtId, query),
    enabled,
    // Đổi phiếu thì danh sách khác hẳn, không giữ kết quả cũ.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey.includes(debtId) &&
      (previousQuery.queryKey.slice(-1)[0] as SettlementStatementQuery)
        .voucherId === query.voucherId
        ? keepPreviousData(previous)
        : undefined,
    staleTime: 0,
  });

export type SettlementCommand =
  | { kind: "settle"; request: GarageSettleRequest }
  | { kind: "release"; request: GarageReleaseRequest };

const send = (command: SettlementCommand, dryRun: boolean) =>
  command.kind === "settle"
    ? caseSettlementApi.settle(command.request, dryRun)
    : caseSettlementApi.release(command.request, dryRun);

/** Chạy thử lệnh để hiện phần sẽ ghi; `null` là chưa đủ thông tin. Luôn tính lại, không dùng cache cũ. */
export const useSettlementPreviewQuery = (
  caseId: string,
  command: SettlementCommand | null,
) =>
  useQuery({
    queryKey: [
      ...casesKeys.detailResource(caseId, "settlement-preview"),
      command,
    ],
    queryFn: () => send(command!, true),
    enabled: Boolean(command),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });

/** Ghi lệnh. Hóa đơn, thu chi, sao kê đều có thể đổi nên tải lại cả phiếu và sơ đồ chứng từ. */
export function useSettlementMutation(callbacks: {
  onSuccess: () => void;
  onError: (error: unknown) => void;
}) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (command: SettlementCommand) => send(command, false),
    onSuccess: callbacks.onSuccess,
    onError: callbacks.onError,
    onSettled: () => invalidateCaseData(client),
  });
}
