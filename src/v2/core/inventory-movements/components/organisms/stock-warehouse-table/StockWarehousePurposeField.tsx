import { V2Combobox, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  EDITABLE_WAREHOUSE_PURPOSES,
  type StockWarehousePurpose,
} from "../../../domain/stockWarehouse";
import {
  stockWarehousePurposeHint,
  stockWarehousePurposeLabel,
} from "../../molecules/stock-warehouse-select";

/** Ô chọn mục đích kho kèm câu giải thích kho đó dùng vào việc gì */
export function StockWarehousePurposeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: StockWarehousePurpose;
  onChange: (purpose: StockWarehousePurpose) => void;
}) {
  const { t } = useV2Translation();
  return (
    <V2Stack gap="xs">
      <V2Combobox
        aria-label={label}
        searchable={false}
        value={value}
        options={EDITABLE_WAREHOUSE_PURPOSES.map((purpose) => ({
          value: purpose,
          label: stockWarehousePurposeLabel(t, purpose),
        }))}
        onValueChange={(next) =>
          next && onChange(next as StockWarehousePurpose)
        }
      />
      <V2Text variant="body-sm" className="text-muted-fg">
        {stockWarehousePurposeHint(t, value)}
      </V2Text>
    </V2Stack>
  );
}
