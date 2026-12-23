import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  CASHFLOW_INVOICE_STATUSES,
  type CashflowInvoiceStatus,
  isCashflowInvoiceStatus,
} from "../../../domain/value-objects/cashflowInvoiceStatus";

interface Props {
  value: CashflowInvoiceStatus | null;
  onChange: (value: CashflowInvoiceStatus | null) => void;
  className?: string;
}

/** Ô chọn trạng thái hóa đơn: quyết định cờ Y của phần chưa cấn khi hạch toán. */
export function CashflowInvoiceStatusField({
  value,
  onChange,
  className,
}: Props) {
  const { t } = useV2Translation();
  const label = t("v2.cashflowVouchers.invoiceStatus.label");
  return (
    <DrawerField
      label={label}
      className={className}
      helperText={
        value ? t(`v2.cashflowVouchers.invoiceStatus.hint.${value}`) : undefined
      }
    >
      <V2Combobox
        aria-label={label}
        options={CASHFLOW_INVOICE_STATUSES.map((option) => ({
          value: option,
          label: t(`v2.cashflowVouchers.invoiceStatus.${option}`),
        }))}
        value={value}
        placeholder={t("v2.cashflowVouchers.invoiceStatus.unset")}
        onValueChange={(next) =>
          onChange(isCashflowInvoiceStatus(next) ? next : null)
        }
        searchable={false}
        clearable
      />
    </DrawerField>
  );
}
