import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Giá trị ô chọn; để trống là chưa xác định (`null` trên API) */
export enum CashflowHasInvoiceOption {
  YES = "YES",
  NO = "NO",
}

export const CASHFLOW_HAS_INVOICE_OPTIONS = Object.values(
  CashflowHasInvoiceOption,
);

export const toHasInvoiceOption = (
  value: boolean | null | undefined,
): CashflowHasInvoiceOption | null =>
  value === true
    ? CashflowHasInvoiceOption.YES
    : value === false
      ? CashflowHasInvoiceOption.NO
      : null;

export const fromHasInvoiceOption = (value: string | null): boolean | null =>
  value === CashflowHasInvoiceOption.YES
    ? true
    : value === CashflowHasInvoiceOption.NO
      ? false
      : null;

interface Props {
  value: boolean | null;
  onChange: (value: boolean | null) => void;
  className?: string;
}

/**
 * Giao dịch có hóa đơn hay không: quyết định phần Y của tài khoản con khi hạch toán.
 * Đây là thuộc tính cố định của chứng từ, khác với "chưa có hóa đơn".
 */
export function CashflowHasInvoiceField({ value, onChange, className }: Props) {
  const { t } = useV2Translation();
  const label = t("v2.cashflowManagement.columns.hasInvoice");
  return (
    <DrawerField label={label} className={className}>
      <V2Combobox
        aria-label={label}
        options={CASHFLOW_HAS_INVOICE_OPTIONS.map((option) => ({
          value: option,
          label: t(`v2.cashflowManagement.hasInvoice.${option}`),
        }))}
        value={toHasInvoiceOption(value)}
        placeholder={t("v2.cashflowManagement.hasInvoice.unset")}
        onValueChange={(next) => onChange(fromHasInvoiceOption(next))}
        searchable={false}
        clearable
      />
    </DrawerField>
  );
}
