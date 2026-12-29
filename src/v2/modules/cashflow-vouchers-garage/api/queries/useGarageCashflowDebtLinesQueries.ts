import { useQueries } from "@tanstack/react-query";
import type { GarageCashflowDebtLine } from "../dtos/garageCashflow.dto";
import { garageCashflowApi } from "../garageCashflowApi";
import { garageCashflowKeys } from "./garageCashflowKeys";

export interface GarageCashflowCaseDebtLines {
  lines: GarageCashflowDebtLine[];
  loading: boolean;
  error: boolean;
  retry: () => void;
}

/** Khoản nợ của từng phiếu dịch vụ đang chọn, theo id phiếu dịch vụ. */
export function useGarageCashflowDebtLinesQueries(
  caseIds: string[],
  voucherId: string | undefined,
  enabled: boolean,
): Map<string, GarageCashflowCaseDebtLines> {
  const ids = [...new Set(caseIds)];
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: garageCashflowKeys.caseDebtLines(id, voucherId),
      queryFn: () => garageCashflowApi.caseDebtLines(id, voucherId),
      enabled,
    })),
  });
  return new Map(
    ids.map((id, i) => [
      id,
      {
        lines: results[i].data ?? [],
        loading: enabled && results[i].isPending,
        error: results[i].isError,
        retry: () => void results[i].refetch(),
      },
    ]),
  );
}
