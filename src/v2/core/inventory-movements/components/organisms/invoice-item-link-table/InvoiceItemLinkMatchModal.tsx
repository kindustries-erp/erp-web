import * as React from "react";
import { V2Button, V2Modal, V2Stack, V2Text } from "@/v2/shared/components";
import { LineItemCodeInput } from "@/v2/shared/context/LineItemCodeFieldContext";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceItemLinkRow } from "../../../domain/invoiceStock";
import { invoiceDirectionLabel } from "./invoiceItemLinkLabels";

export interface InvoiceItemLinkMatchModalProps {
  /** Dòng hóa đơn đang ghép; `null` thì modal đóng */
  row: InvoiceItemLinkRow | null;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (itemCode: string) => void;
}

const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

/**
 * Ghép tay một dòng hóa đơn với mã hàng. Ô mã hàng lấy từ `LineItemCodeFieldProvider` của module
 * (gợi ý theo danh mục). Tên hàng trên hóa đơn được ghi nhớ nên các hóa đơn sau tự ghép.
 */
export function InvoiceItemLinkMatchModal({
  row,
  saving = false,
  onClose,
  onSubmit,
}: InvoiceItemLinkMatchModalProps) {
  const { t } = useV2Translation();
  const [itemCode, setItemCode] = React.useState("");
  const [itemName, setItemName] = React.useState<string | undefined>();

  React.useEffect(() => {
    setItemCode(row?.itemCode ?? "");
    setItemName(row?.itemName ?? undefined);
  }, [row]);

  const code = itemCode.trim();
  const label = t(
    "v2.inventoryMovements.invoiceStock.match.itemCode",
    "Mã hàng trong danh mục",
  );

  return (
    <V2Modal
      open={Boolean(row)}
      onOpenChange={(open) => !open && onClose()}
      size="md"
      title={t(
        "v2.inventoryMovements.invoiceStock.match.title",
        "Ghép dòng hóa đơn với mã hàng",
      )}
      description={t(
        "v2.inventoryMovements.invoiceStock.match.description",
        "Tên hàng trên hóa đơn sẽ được ghi nhớ; hóa đơn sau có cùng tên và đơn vị sẽ tự ghép.",
      )}
      footer={
        <V2Stack gap="xs" className="flex-row justify-end">
          <V2Button variant="outline" onClick={onClose} disabled={saving}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button
            onClick={() => onSubmit(code)}
            disabled={!code || saving}
            isLoading={saving}
          >
            {t("v2.inventoryMovements.invoiceStock.match.submit", "Ghép")}
          </V2Button>
        </V2Stack>
      }
    >
      {row && (
        <V2Stack gap="sm">
          <V2Stack gap="xs">
            <V2Text variant="body-sm" className="font-medium">
              {row.description || "—"}
            </V2Text>
            <V2Text variant="body-sm" className="text-muted-fg">
              {`${invoiceDirectionLabel(t, row.direction)} · ${row.invoiceNo} · ${num(row.qty)} ${row.unit ?? ""}`.trim()}
            </V2Text>
          </V2Stack>
          <V2Stack gap="xs">
            <V2Text variant="body-sm" className="font-medium">
              {label}
            </V2Text>
            <LineItemCodeInput
              value={itemCode}
              ariaLabel={label}
              placeholder={t(
                "v2.inventoryMovements.invoiceStock.match.placeholder",
                "Gõ mã hoặc tên để tìm",
              )}
              onPick={(pick) => {
                setItemCode(pick.itemCode);
                setItemName(pick.itemName);
              }}
            />
            {itemName && (
              <V2Text variant="body-sm" className="text-muted-fg">
                {itemName}
              </V2Text>
            )}
          </V2Stack>
        </V2Stack>
      )}
    </V2Modal>
  );
}
