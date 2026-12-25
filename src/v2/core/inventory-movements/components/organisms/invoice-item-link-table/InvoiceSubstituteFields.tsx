import {
  V2Combobox,
  V2Input,
  V2Stack,
  V2Switch,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  InvoiceOffsetCandidate,
  InvoiceOnlyItemOption,
} from "../../../domain/invoiceStock";

import {
  candidateLabel,
  maxOffsetQty,
  num,
  SUBSTITUTE_PREFIX as P,
  type InvoiceSubstituteValue,
} from "./invoiceSubstitute.helper";

export {
  isSubstituteValid,
  maxOffsetQty,
  type InvoiceSubstituteValue,
} from "./invoiceSubstitute.helper";

export interface InvoiceSubstituteFieldsProps {
  value: InvoiceSubstituteValue;
  onChange: (value: InvoiceSubstituteValue) => void;
  /** Số lượng của dòng hóa đơn: trần của số bù */
  lineQty: number;
  /** `undefined`: không cho chọn phiếu nhập (hóa đơn bán ra hoặc module không hỗ trợ) */
  candidates?: InvoiceOffsetCandidate[];
  loading?: boolean;
  /** Các món chỉ có trên hóa đơn đã có; không truyền thì không hiện ô chọn */
  invoiceItems?: InvoiceOnlyItemOption[];
}

/**
 * Phần "Thay cho hàng khác" của modal ghép: bật cờ thay thế, rồi tùy chọn một dòng phiếu nhập không hóa đơn
 * để hóa đơn này bù. Không chọn phiếu nhập thì chỉ đánh dấu thay thế.
 */
export function InvoiceSubstituteFields({
  value,
  onChange,
  lineQty,
  candidates,
  loading = false,
  invoiceItems,
}: InvoiceSubstituteFieldsProps) {
  const { t } = useV2Translation();
  const picked = candidates?.find((c) => c.id === value.receiptLineId);
  const max = maxOffsetQty(lineQty, picked);
  const qtyLabel = t(`${P}.qty`, "Số lượng bù");
  const receiptLabel = t(`${P}.receipt`, "Bù cho phiếu nhập không hóa đơn");
  const invoiceItemLabel = t(`${P}.invoiceItem`, "Món trên hóa đơn");

  return (
    <V2Stack gap="xs">
      <V2Switch
        data-testid="invoice-substitute-switch"
        checked={value.substitute}
        onCheckedChange={(substitute) =>
          onChange({
            substitute,
            receiptLineId: "",
            qty: "",
            invoiceItemCode: "",
          })
        }
        label={t(`${P}.toggle`, "Thay cho hàng khác")}
      />
      {value.substitute && (
        <V2Text variant="body-sm" className="text-muted-fg">
          {t(
            `${P}.hint`,
            "Hóa đơn ghi tên hàng khác với hàng thực nhận. Kho hóa đơn theo dõi theo món ghi trên hóa đơn.",
          )}
        </V2Text>
      )}
      {value.substitute && invoiceItems && (
        <V2Combobox
          aria-label={invoiceItemLabel}
          data-testid="invoice-substitute-item"
          value={value.invoiceItemCode ?? ""}
          placeholder={t(
            `${P}.invoiceItemPlaceholder`,
            "Món trên hóa đơn: tự tạo theo tên trên dòng",
          )}
          onValueChange={(invoiceItemCode) =>
            onChange({ ...value, invoiceItemCode: invoiceItemCode ?? "" })
          }
          options={invoiceItems.map((item) => ({
            value: item.itemCode,
            label: `${item.itemCode} · ${item.itemName}`,
            description: item.unit ?? undefined,
          }))}
        />
      )}
      {value.substitute && candidates && (
        <V2Stack gap="xs" data-testid="invoice-substitute-offset">
          <V2Text variant="body-sm" className="font-medium">
            {receiptLabel}
          </V2Text>
          {!loading && candidates.length === 0 ? (
            <V2Text variant="body-sm" className="text-muted-fg">
              {t(
                `${P}.noReceipt`,
                "Mã hàng này không có dòng phiếu nhập không hóa đơn nào còn bù được. Phiếu đang chờ hóa đơn thì chốt không có hóa đơn trước.",
              )}
            </V2Text>
          ) : (
            <V2Combobox
              aria-label={receiptLabel}
              searchable={false}
              value={value.receiptLineId}
              placeholder={t(`${P}.receiptPlaceholder`, "Không bù phiếu nhập")}
              onValueChange={(id) => {
                const next = candidates.find((c) => c.id === id);
                onChange({
                  ...value,
                  receiptLineId: next?.id ?? "",
                  qty: next ? String(maxOffsetQty(lineQty, next)) : "",
                });
              }}
              options={candidates.map((c) => ({
                value: c.id,
                label: candidateLabel(c, t),
                description: c.sameSupplier
                  ? undefined
                  : t(`${P}.otherSupplier`, "Khác bên xuất hóa đơn"),
              }))}
            />
          )}
          {picked && (
            <>
              <V2Input
                type="number"
                aria-label={qtyLabel}
                min={0}
                max={max}
                step="any"
                value={value.qty}
                onChange={(event) =>
                  onChange({ ...value, qty: event.target.value })
                }
              />
              <V2Text variant="body-sm" className="text-muted-fg">
                {`${qtyLabel}: ${t(`${P}.max`, "tối đa")} ${num(max)} ${picked.unit ?? ""}`.trim()}
                {Boolean(picked.issuedQty) &&
                  ` · ${t(`${P}.issuedHint`, "Phần đã xuất kho chỉ chuyển sổ kế toán, không chuyển ngăn kho.")}`}
                {!picked.sameSupplier &&
                  ` · ${t(`${P}.otherSupplierHint`, "Công nợ không hóa đơn sẽ đảo trên nhà cung cấp của phiếu nhập.")}`}
              </V2Text>
            </>
          )}
        </V2Stack>
      )}
    </V2Stack>
  );
}
