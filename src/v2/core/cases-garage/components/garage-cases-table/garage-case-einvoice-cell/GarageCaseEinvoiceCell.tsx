import { ExternalLink } from "lucide-react";
import { V2Button, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";

export interface GarageCaseEinvoiceCellProps {
  item: Pick<GarageCaseListItem, "einvoices">;
}

/** Hóa đơn Viettel đã xuất cho khách (KH) và bảo hiểm (BH); bấm để mở trên SInvoice ở tab mới. */
export function GarageCaseEinvoiceCell({ item }: GarageCaseEinvoiceCellProps) {
  const { t } = useV2Translation();
  const einvoices = item.einvoices ?? [];

  if (einvoices.length === 0) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }

  return (
    <V2Stack className="flex-row items-center gap-1">
      {einvoices.map(({ buyerRole, status, invoiceNo, url }) => {
        const side =
          buyerRole === "INSURER"
            ? t("v2.garageCases.cells.insurerShort", "BH")
            : t("v2.garageCases.cells.customerShort", "KH");
        const issued = status === "ISSUED";
        const text = issued
          ? (invoiceNo ?? t("v2.garageCases.einvoice.issued", "Đã phát hành"))
          : t("v2.garageCases.einvoice.draft", "Nháp");
        const label = `${side} · ${text}`;
        return (
          <V2Button
            key={buyerRole}
            size="xs"
            variant="outline"
            asChild
            className={issued ? "text-success hover:text-success" : undefined}
          >
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              title={`${label}: ${t("v2.garageCases.einvoice.open", "mở trên SInvoice")}`}
              onClick={(event) => event.stopPropagation()}
              onDoubleClick={(event) => event.stopPropagation()}
            >
              {label}
              <ExternalLink className="ml-1 h-3 w-3" aria-hidden="true" />
            </a>
          </V2Button>
        );
      })}
    </V2Stack>
  );
}
