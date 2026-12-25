import * as React from "react";
import { V2Button, V2Modal, V2Stack, V2Text } from "@/v2/shared/components";
import { LineItemCodeInput } from "@/v2/shared/context/LineItemCodeFieldContext";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  InvoiceItemLinkPayload,
  InvoiceOffsetCandidate,
  InvoiceOnlyItemOption,
  InvoiceItemLinkRow,
} from "../../../domain/invoiceStock";
import {
  InvoiceSubstituteFields,
  isSubstituteValid,
  type InvoiceSubstituteValue,
} from "./InvoiceSubstituteFields";
import { invoiceDirectionLabel } from "./invoiceItemLinkLabels";

export interface InvoiceItemLinkMatchModalProps {
  /** Dòng hóa đơn đang ghép; `null` thì modal đóng */
  row: InvoiceItemLinkRow | null;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (payload: InvoiceItemLinkPayload) => void;
  /**
   * Module hỗ trợ bù phiếu nhập thì truyền cả hai: modal báo mã hàng thực cần tìm (`null` là thôi tìm),
   * module trả về các dòng phiếu nhập không hóa đơn còn bù được.
   */
  onOffsetSearch?: (itemCode: string | null) => void;
  offsetCandidates?: InvoiceOffsetCandidate[];
  offsetLoading?: boolean;
  /** Các món chỉ có trên hóa đơn để chọn cho dòng thay thế */
  invoiceItems?: InvoiceOnlyItemOption[];
}

const substituteOf = (
  row: InvoiceItemLinkRow | null,
): InvoiceSubstituteValue => ({
  substitute: Boolean(row?.isSubstitute),
  receiptLineId: row?.offsetReceiptLineId ?? "",
  qty: row?.offsetQty ? String(row.offsetQty) : "",
  invoiceItemCode: row?.invoiceItemCode ?? "",
});

const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

/**
 * Ghép tay một dòng hóa đơn với mã hàng. Ô mã hàng lấy từ `LineItemCodeFieldProvider` của module.
 * Tên trên hóa đơn được ghi nhớ; dòng thay cho hàng khác thì ghi nhớ về món trên hóa đơn.
 */
export function InvoiceItemLinkMatchModal({
  row,
  saving = false,
  onClose,
  onSubmit,
  onOffsetSearch,
  offsetCandidates,
  offsetLoading = false,
  invoiceItems,
}: InvoiceItemLinkMatchModalProps) {
  const { t } = useV2Translation();
  const [itemCode, setItemCode] = React.useState("");
  const [itemName, setItemName] = React.useState<string | undefined>();

  const [sub, setSub] = React.useState(substituteOf(null));

  React.useEffect(() => {
    setItemCode(row?.itemCode ?? "");
    setItemName(row?.itemName ?? undefined);
    setSub(substituteOf(row));
  }, [row]);

  const code = itemCode.trim();
  const canOffset = Boolean(onOffsetSearch) && row?.direction === "IN";
  const searchCode = canOffset && sub.substitute && code ? code : null;
  React.useEffect(() => {
    onOffsetSearch?.(searchCode);
  }, [onOffsetSearch, searchCode]);
  const valid = isSubstituteValid(sub, row?.qty ?? 0, offsetCandidates);
  const submit = () =>
    onSubmit({
      itemCode: code,
      ...(sub.substitute || row?.isSubstitute
        ? { substitute: sub.substitute }
        : {}),
      ...(sub.substitute && sub.receiptLineId
        ? { offsetReceiptLineId: sub.receiptLineId, offsetQty: Number(sub.qty) }
        : {}),
      ...(sub.substitute && sub.invoiceItemCode
        ? { invoiceItemCode: sub.invoiceItemCode }
        : {}),
    });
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
      description={
        sub.substitute
          ? t(
              "v2.inventoryMovements.invoiceStock.match.descriptionSubstitute",
              "Dòng này thay cho hàng khác: chọn mã hàng thực nhận; tên trên hóa đơn được theo dõi riêng trong kho hóa đơn.",
            )
          : t(
              "v2.inventoryMovements.invoiceStock.match.description",
              "Tên hàng trên hóa đơn sẽ được ghi nhớ; hóa đơn sau có cùng tên và đơn vị sẽ tự ghép.",
            )
      }
      footer={
        <V2Stack gap="xs" className="flex-row justify-end">
          <V2Button variant="outline" onClick={onClose} disabled={saving}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button
            onClick={submit}
            disabled={!code || saving || !valid}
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
                if (pick.itemCode.trim() !== code)
                  setSub((prev) => ({ ...prev, receiptLineId: "", qty: "" }));
              }}
            />
            {itemName && (
              <V2Text variant="body-sm" className="text-muted-fg">
                {itemName}
              </V2Text>
            )}
          </V2Stack>
          <InvoiceSubstituteFields
            value={sub}
            onChange={setSub}
            lineQty={row.qty}
            candidates={canOffset ? (offsetCandidates ?? []) : undefined}
            loading={offsetLoading}
            invoiceItems={invoiceItems}
          />
        </V2Stack>
      )}
    </V2Modal>
  );
}
