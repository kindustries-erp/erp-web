import type { QueryClient } from "@tanstack/react-query";
import type { CashflowDuplicateResult } from "@/v2/core/cashflow-vouchers";
import { garageCashflowApi, garageCashflowKeys } from "../../api";
import type { GarageCashflowFormController } from "./GarageCashflowDrawer.form.hook";

/** Hỏi API có phiếu trùng không; lỗi kiểm tra thì bỏ qua cảnh báo, không chặn lưu. */
export async function findGarageCashflowDuplicates(
  qc: QueryClient,
  body: ReturnType<GarageCashflowFormController["createPayload"]>,
  excludeId?: string,
): Promise<CashflowDuplicateResult | null> {
  const query = {
    amount: body.amount,
    transDate: body.transDate,
    licensePlate: body.licensePlate,
    caseId: body.caseSplits?.[0]?.caseId ?? body.caseId,
    excludeId,
  };
  try {
    return await qc.fetchQuery({
      queryKey: [...garageCashflowKeys.all, "duplicate-check", query],
      queryFn: () => garageCashflowApi.duplicateCheck(query),
      staleTime: 0,
    });
  } catch {
    return null;
  }
}
