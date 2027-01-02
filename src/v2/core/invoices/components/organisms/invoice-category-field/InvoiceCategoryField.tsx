import { ClassificationAccounts } from "@/v2/core/posting-rules";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useInvoicePurposesQuery } from "../../../api/useInvoicePurposesQuery";
import { invoicePurposeOptions } from "../../../domain/rules/invoicePurpose.rule";

export interface InvoiceCategoryFieldProps {
  value: string | null;
  direction: "IN" | "OUT";
  onChange: (next: string | null) => void;
}

/** Chọn mục đích hóa đơn, xếp theo tài khoản, kèm bút toán của mục đích đang chọn. Phân loại tự ra theo tài khoản. */
export function InvoiceCategoryField(props: InvoiceCategoryFieldProps) {
  const { t, locale } = useV2Translation();
  const purposes = useInvoicePurposesQuery();
  const label = t("v2.invoices.columns.category");
  const items = purposes.data ?? [];
  const selected = items.find((item) => item.id === props.value);

  return (
    <div className="flex flex-col gap-2">
      <DrawerField label={label}>
        <V2Combobox
          aria-label={label}
          clearable
          options={invoicePurposeOptions(
            items,
            props.direction,
            locale,
            t("v2.invoices.detail.purposeUndeclared"),
            props.value,
          )}
          value={props.value}
          onValueChange={(next) => props.onChange(next || null)}
          placeholder={t("v2.invoices.detail.categoryPlaceholder")}
        />
      </DrawerField>
      <ClassificationAccounts
        scope="INVOICE"
        direction={props.direction}
        classificationCode={selected?.code ?? null}
      />
    </div>
  );
}
