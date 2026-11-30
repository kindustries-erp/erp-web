import { useQuery } from "@tanstack/react-query";
import { garageApi } from "../../../api/garageApi";
import type {
  CreateGarageCashflowVoucherDto,
  GarageCashflowVoucher,
} from "../../../api/garageCashflowApi";
import { toRuleState } from "./garageCashflowDrawer.rules";
import {
  formatCommissionVoucherWarning,
  getCommissionVoucherWarning,
  isCommissionVoucher,
} from "./garageCashflowDrawer.commissionWarning";

/** Cảnh báo phiếu chi hoa hồng 6.1, 6.2, 6.3 so với số còn lại của phiếu dịch vụ. */
export function useCommissionVoucherWarning(
  formData: Partial<CreateGarageCashflowVoucherDto>,
  voucher: GarageCashflowVoucher | null,
  editing: boolean,
  t: (key: string, fallback?: string) => string,
): string | undefined {
  const state = toRuleState(formData);
  const caseId = state.caseId ?? "";
  const enabled = editing && !!caseId && isCommissionVoucher(state);
  const { data } = useQuery({
    queryKey: ["garage-case-financial-summary", caseId],
    queryFn: () => garageApi.getCaseFinancialSummary(caseId),
    enabled,
    refetchOnMount: "always",
  });
  if (!enabled) return undefined;
  const warning = getCommissionVoucherWarning(
    state,
    data?.commissionStatus,
    voucher,
  );
  return warning ? formatCommissionVoucherWarning(warning, t) : undefined;
}
