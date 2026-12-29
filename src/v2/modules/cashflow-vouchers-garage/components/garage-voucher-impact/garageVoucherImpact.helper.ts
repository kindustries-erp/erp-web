import { formatGarageMoney } from "@/v2/core/cases-garage";
import {
  hasFlowErrors,
  type FlowIssue,
  type FlowResult,
} from "@/v2/shared/api/flowResult";
import type { V2ToastPayload } from "@/v2/shared/stores/useV2ToastStore";

/** Kết quả chạy thử của hộp xác nhận (một phần của `useQuery`). */
export interface GarageVoucherImpactState {
  data?: FlowResult<unknown>;
  isFetching: boolean;
  error: unknown;
}

const isNetting = ({ code }: FlowIssue) => code.startsWith("NETTING_");

/** Những gì đi theo lệnh: nợ tăng lại, phần cấn bị gỡ hoặc cấn lại. Rỗng là không có gì để nói. */
export function voucherImpactTexts(
  { balances, issues }: FlowResult<unknown>,
  t: (key: string, options?: Record<string, unknown>) => string,
): string[] {
  // Lệnh gỡ sao kê trả số dư của dòng tiền, không phải của khoản nợ.
  const returned = balances
    .filter(({ ref }) => ref.type === "DEBT_GARAGE")
    .reduce((sum, { adding }) => sum + Math.max(0, -adding), 0);
  return [
    ...(returned > 0
      ? [
          t("v2.garageCashflow.impact.debtUp", {
            amount: formatGarageMoney(returned),
          }),
        ]
      : []),
    ...issues.filter((i) => i.severity === "warning").map((i) => i.message),
  ];
}

/** Chưa tính xong hoặc API báo không làm được thì khóa nút xác nhận. Mất mạng thì vẫn cho bấm. */
export const isImpactBlocking = ({
  data,
  isFetching,
}: GarageVoucherImpactState): boolean =>
  isFetching || (!!data && hasFlowErrors(data.issues));

/** Thông báo sau khi ghi phiếu, kèm phần sao kê đã cấn, đã gỡ hoặc còn thiếu quyền cấn. */
export function voucherSavedToast(
  title: string,
  issues: FlowIssue[],
  warn = false,
): V2ToastPayload {
  const netting = issues.filter(isNetting);
  const skipped = netting.some(({ code }) => code === "NETTING_SKIPPED");
  return {
    title,
    ...(netting.length
      ? { description: netting.map(({ message }) => message).join(". ") }
      : {}),
    variant: warn || skipped ? "warning" : "success",
  };
}
