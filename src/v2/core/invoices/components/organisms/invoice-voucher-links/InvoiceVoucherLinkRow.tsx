import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { InvoiceVoucherLinkItem } from "./InvoiceVoucherLinks.type";

/** Một dòng tiền kèm nút thao tác bên phải. */
export const InvoiceVoucherLinkRow: React.FC<{
  item: InvoiceVoucherLinkItem;
  action?: React.ReactNode;
}> = ({ item, action }) => (
  <li className="flex items-start justify-between gap-2 py-2">
    <div className="flex min-w-0 flex-col gap-0.5">
      <V2Text as="span" weight="medium">
        {item.code} · {formatAmount(item.amount)}
      </V2Text>
      <V2Text as="span" color="muted" truncate>
        {[item.transDate?.slice(0, 10), item.partnerName, item.description]
          .filter(Boolean)
          .join(" · ")}
      </V2Text>
    </div>
    {action}
  </li>
);
InvoiceVoucherLinkRow.displayName = "InvoiceVoucherLinkRow";
