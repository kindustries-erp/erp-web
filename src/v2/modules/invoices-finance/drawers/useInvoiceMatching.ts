import * as React from "react";
import type { InvoiceMatchActions, InvoiceRow } from "@/v2/core/invoices";
import { useInvoiceAdjustmentMutations } from "../api/mutations/useInvoiceAdjustmentMutations";

/** Ghép, bỏ ghép từ drawer hóa đơn và trạng thái mở màn ghép; không có quyền sửa thì chỉ xem. */
export function useInvoiceMatching(
  invoice: InvoiceRow | undefined,
  canEdit: boolean,
) {
  const [open, setOpen] = React.useState(false);
  const { matching, cancelling, matchPairs, cancelMatch } =
    useInvoiceAdjustmentMutations();
  const openMatching = () => setOpen(true);
  const actions: InvoiceMatchActions | undefined =
    canEdit && invoice
      ? {
          busy: matching || cancelling,
          onMatch: (pair) => void matchPairs([pair]),
          onUnmatch: (matchId, reason) => void cancelMatch(matchId, reason),
          onOpenMatching: openMatching,
        }
      : undefined;
  return {
    actions,
    openMatching: actions && openMatching,
    drawerOpen: open && Boolean(actions),
    close: () => setOpen(false),
  };
}
