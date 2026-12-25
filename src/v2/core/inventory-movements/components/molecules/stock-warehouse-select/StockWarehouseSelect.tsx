import { V2Combobox, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useStockWarehousesQuery } from "../../../api/queries/useStockWarehousesQuery";
import type { InventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import {
  selectableWarehouses,
  type StockWarehouse,
  type StockWarehouseApi,
} from "../../../domain/stockWarehouse";
import { stockWarehousePurposeLabel } from "./stockWarehouseLabels";

export interface StockWarehouseSelectProps {
  api: StockWarehouseApi;
  keys: InventoryMovementsKeys;
  /** Rỗng là chưa chọn */
  value: string;
  /** Kho đã chọn; bỏ chọn thì nhận `null` */
  onChange: (warehouse: StockWarehouse | null) => void;
  label: string;
  /** Chữ hiện khi chưa chọn, nên nói rõ hệ thống sẽ lấy kho nào */
  placeholder?: string;
  viewing?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  /** Chỉ hiện kho của một chi nhánh; bỏ trống thì mọi chi nhánh, xếp theo nhóm */
  branchId?: string | null;
  /** Hiện cả kho hàng đang chuyển và kho ngừng dùng (dùng để lọc tồn, không dùng trên phiếu) */
  includeAll?: boolean;
  className?: string;
}

/** Ô chọn kho; dùng trên phiếu nhập, xuất, điều chuyển và bộ lọc tồn kho */
export function StockWarehouseSelect(props: StockWarehouseSelectProps) {
  const { value, branchId, label, placeholder } = props;
  const { t } = useV2Translation();
  const { data = [], isFetching, isError } = useStockWarehousesQuery(props);
  const hint = isError
    ? t("v2.stockWarehouses.loadError", "Không thể tải danh mục kho")
    : (placeholder ?? t("v2.stockWarehouses.placeholder", "Chọn kho"));
  const nameOf = (row: StockWarehouse) =>
    branchId || !row.branchName ? row.name : `${row.name} · ${row.branchName}`;
  const picked = data.find((row) => row.id === value);

  if (props.viewing) {
    return (
      <V2Text as="span" variant="body-sm">
        {picked ? nameOf(picked) : value && !isError ? "—" : hint}
      </V2Text>
    );
  }
  const rows = props.includeAll
    ? data.filter((row) => !branchId || row.branchId === branchId)
    : selectableWarehouses(data, branchId);
  return (
    <V2Combobox
      aria-label={label}
      className={props.className}
      placeholder={hint}
      loading={isFetching && data.length === 0}
      clearable={props.clearable}
      disabled={props.disabled}
      value={value || null}
      fallbackLabel={picked ? nameOf(picked) : undefined}
      options={rows.map((row) => ({
        value: row.id,
        label: nameOf(row),
        description: stockWarehousePurposeLabel(t, row.purpose),
        group: branchId ? undefined : (row.branchName ?? undefined),
      }))}
      onValueChange={(id) =>
        props.onChange(data.find((row) => row.id === id) ?? null)
      }
    />
  );
}
