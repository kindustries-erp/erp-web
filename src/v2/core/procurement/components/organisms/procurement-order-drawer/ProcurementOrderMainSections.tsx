import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcurementLineFormValue } from "../../../form/procurementLine.form";
import type {
  ProcurementOrderFormErrors,
  ProcurementOrderFormValue,
} from "../../../form/procurementOrder.form";
import type { ProcurementAssetCategoryOption } from "../../../form/procurementLine.asset";
import { ProcurementLinesEditor } from "../procurement-lines-editor/ProcurementLinesEditor";

export interface ProcurementOrderMainSectionsProps {
  form: ProcurementOrderFormValue;
  errors: ProcurementOrderFormErrors;
  viewing: boolean;
  /** Dòng do đề nghị mua điền sẵn: không thêm/xóa dòng */
  linesLocked?: boolean;
  /** Mã hàng bắt buộc (đơn Garage) */
  itemCodeRequired?: boolean;
  /** Hiện cột Đã nhận / Còn lại (đơn đã phát hành, chỉ xem) */
  showReceived?: boolean;
  /** Nhóm tài sản cho dòng ASSET (đơn mua chung) */
  assetCategories?: ProcurementAssetCategoryOption[];
  setField: <K extends keyof ProcurementOrderFormValue>(
    key: K,
    value: ProcurementOrderFormValue[K],
  ) => void;
}

const LINES_ERROR_KEY = {
  empty: "v2.procurement.errors.linesEmpty",
  itemName: "v2.procurement.errors.itemName",
  itemCode: "v2.procurement.errors.itemCode",
  qty: "v2.procurement.errors.qty",
  assetQty: "v2.procurement.errors.assetQty",
  assetCost: "v2.procurement.errors.assetCost",
} as const;

/** Bảng dòng hàng của đơn mua, nằm dưới đầu đơn. */
export function ProcurementOrderMainSections({
  form,
  errors,
  viewing,
  linesLocked = false,
  itemCodeRequired = false,
  showReceived = false,
  assetCategories,
  setField,
}: ProcurementOrderMainSectionsProps) {
  const { t } = useV2Translation();
  const linesError = errors.lines
    ? t(LINES_ERROR_KEY[errors.lines], "Dòng chứng từ chưa hợp lệ")
    : undefined;

  return (
    <ProcurementLinesEditor
      lines={form.lines}
      onChange={(lines: ProcurementLineFormValue[]) => setField("lines", lines)}
      viewing={viewing}
      priceLabel={t("v2.procurement.lines.price", "Đơn giá")}
      errorText={linesError}
      lockLines={linesLocked}
      itemCodeRequired={itemCodeRequired}
      showReceived={showReceived}
      assetCategories={assetCategories}
    />
  );
}
