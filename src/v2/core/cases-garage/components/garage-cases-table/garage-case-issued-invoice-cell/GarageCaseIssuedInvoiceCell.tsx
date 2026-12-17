import {
  V2Button,
  V2CopyButton,
  V2Stack,
  V2Text,
  V2Tooltip,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types";
import type { GarageCaseListItem } from "../../../cases";

export interface GarageCaseIssuedInvoiceCellProps {
  item: Pick<
    GarageCaseListItem,
    | "linkedInvoiceNumbers"
    | "linkedInvoiceCount"
    | "linkedInvoiceOutCount"
    | "linkedInvoiceInCount"
  >;
  onOpenFinancials: () => void;
}

/** Số hóa đơn liên kết của phiếu; bấm để mở tab Tài chính, copy khi hover. */
export function GarageCaseIssuedInvoiceCell({
  item,
  onOpenFinancials,
}: GarageCaseIssuedInvoiceCellProps) {
  const { t } = useV2Translation();
  const numbers = (item.linkedInvoiceNumbers ?? []).filter(Boolean);

  if (numbers.length === 0 && item.linkedInvoiceCount <= 0) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }

  const detail = [
    item.linkedInvoiceOutCount > 0 &&
      `${item.linkedInvoiceOutCount} ${t("v2.garageCases.invoice.out", "HĐ bán ra")}`,
    item.linkedInvoiceInCount > 0 &&
      `${item.linkedInvoiceInCount} ${t("v2.garageCases.invoice.in", "HĐ mua vào")}`,
  ]
    .filter(Boolean)
    .join(", ");

  const display =
    numbers.length > 0
      ? numbers.length === 1
        ? numbers[0]
        : `${numbers[0]} (+${numbers.length - 1})`
      : t("v2.garageCases.invoice.issued", "Đã xuất");

  const tooltip = [numbers.join(", "), detail].filter(Boolean).join(" · ");
  const ariaLabel =
    tooltip || t("v2.garageCases.invoice.linked", "Đã liên kết hóa đơn");

  return (
    <V2Stack className="group/inv flex-row items-center gap-1 min-w-0">
      <V2Tooltip content={tooltip} side={V2PopoverSide.BOTTOM}>
        <V2Button
          type="button"
          variant="link"
          size="xs"
          aria-label={ariaLabel}
          className="h-auto min-w-0 truncate p-0 text-left font-mono text-success hover:text-success"
          onClick={(event) => {
            event.stopPropagation();
            onOpenFinancials();
          }}
        >
          {display}
        </V2Button>
      </V2Tooltip>
      {numbers.length > 0 && (
        <V2CopyButton
          value={numbers.join(", ")}
          label={t("v2.garageCases.cells.copyInvoiceNo", "Sao chép số hóa đơn")}
          className="h-4 w-4 shrink-0 opacity-0 group-hover/inv:opacity-100 focus-visible:opacity-100"
        />
      )}
    </V2Stack>
  );
}
