import {
  ClassificationAccounts,
  useInvoiceCategoriesQuery,
} from "@/v2/core/posting-rules";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface InvoiceCategoryFieldProps {
  value: string | null;
  direction: "IN" | "OUT";
  onChange: (next: string | null) => void;
}

/** Chọn phân loại hóa đơn, kèm tài khoản hạch toán của phân loại đang chọn */
export function InvoiceCategoryField(props: InvoiceCategoryFieldProps) {
  const { t } = useV2Translation();
  const categories = useInvoiceCategoriesQuery();
  const label = t("v2.invoices.columns.category", "Phân loại");
  const items = categories.data ?? [];
  const selected = items.find((item) => item.id === props.value);

  return (
    <div className="flex flex-col gap-2">
      <DrawerField label={label}>
        <V2Combobox
          aria-label={label}
          clearable
          options={items
            .filter((item) => item.isActive !== false || item === selected)
            .map((item) => ({ value: item.id, label: item.name }))}
          value={props.value}
          onValueChange={(next) => props.onChange(next || null)}
          placeholder={t(
            "v2.invoices.detail.categoryPlaceholder",
            "Chọn phân loại...",
          )}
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
