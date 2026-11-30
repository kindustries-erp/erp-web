import { Link2 } from "lucide-react";
import { V2Button, V2Icon, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";
import { GarageCaseAmountText } from "../garage-case-amount-text";

export interface GarageCaseVatCellProps {
  item: Pick<
    GarageCaseListItem,
    | "vatAmount"
    | "linkedInvoiceCount"
    | "linkedInvoiceOutCount"
    | "linkedInvoiceInCount"
  >;
  onOpenFinancials: () => void;
}

/** Tiền thuế GTGT; có hóa đơn liên kết thì thêm nút mở tab Tài chính. */
export function GarageCaseVatCell({
  item,
  onOpenFinancials,
}: GarageCaseVatCellProps) {
  const { t } = useV2Translation();
  const detail = [
    item.linkedInvoiceOutCount > 0 &&
      `${item.linkedInvoiceOutCount} ${t("v2.garageCases.invoice.out", "HĐ bán ra")}`,
    item.linkedInvoiceInCount > 0 &&
      `${item.linkedInvoiceInCount} ${t("v2.garageCases.invoice.in", "HĐ mua vào")}`,
  ]
    .filter(Boolean)
    .join(", ");
  const label =
    detail || t("v2.garageCases.invoice.linked", "Đã liên kết hóa đơn");

  return (
    <V2Stack className="w-full flex-row items-center justify-end gap-1">
      <GarageCaseAmountText value={item.vatAmount} hideZero />
      {item.linkedInvoiceCount > 0 && (
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={label}
          title={label}
          className="shrink-0 text-success"
          onClick={(event) => {
            event.stopPropagation();
            onOpenFinancials();
          }}
        >
          <V2Icon icon={Link2} size={14} />
        </V2Button>
      )}
    </V2Stack>
  );
}
