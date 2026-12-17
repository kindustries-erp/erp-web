import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { DebtGroupRow } from "@/v2/core/debts";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import type { GarageCashflowDrawerState } from "@/v2/modules/cashflow-vouchers-garage";
import { debtsGarageApi } from "../../api/debtsGarageApi";
import { debtsGarageKeys } from "../../api/queries/debtsGarageKeys";
import {
  voucherDrawerStateFromCase,
  voucherDrawerStateFromGroup,
  type DebtVoucherType,
} from "../../drawers/debt-group-drawer/debtGroupVoucherDrawer.helper";

/**
 * Tạo phiếu thu/chi từ dòng nhóm: tải phiếu DV còn nợ của nhóm theo chiều; đúng một phiếu thì chọn sẵn
 * phiếu đó và số còn nợ, còn lại (nhiều phiếu, lỗi tải) chỉ điền biển số để người dùng chọn.
 */
export function useGroupVoucherOpener(
  openVoucher: (state: GarageCashflowDrawerState) => void,
) {
  const queryClient = useQueryClient();
  return React.useCallback(
    async (type: DebtVoucherType, row: DebtGroupRow) => {
      const direction = type === "RECEIPT" ? "RECEIVABLE" : "PAYABLE";
      const query = createInitialQuery({ pageSize: 50 });
      const filter = { groupBy: row.groupBy, scope: "outstanding" } as const;
      try {
        const result = await queryClient.fetchQuery({
          queryKey: debtsGarageKeys.cases(
            direction,
            row.groupKey,
            query,
            filter,
          ),
          queryFn: () =>
            debtsGarageApi.cases(direction, row.groupKey, query, filter),
          staleTime: 10_000,
        });
        const open = result.items.filter(
          (c) => c.caseId && c.balanceAmount > 0,
        );
        const single =
          open.length === 1 ? voucherDrawerStateFromCase(type, open[0]) : null;
        if (single) return openVoucher(single);
      } catch {
        // Không tải được phiếu DV: vẫn mở phiếu với biển số điền sẵn.
      }
      openVoucher(voucherDrawerStateFromGroup(type, row));
    },
    [openVoucher, queryClient],
  );
}
