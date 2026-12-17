import { V2TableText, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import type { StockBalanceRow } from "../../../domain/stockBalance";

type Translate = (key: string, fallback?: string) => string;

/**
 * Cột Chi nhánh, tạm chưa đưa vào bảng tồn: dòng đang gộp theo mã hàng.
 * Khi một garage có nhiều kho, chèn cột này vào `buildStockBalanceColumns` và thêm `branchId` vào view.
 */
export const buildStockBalanceBranchColumn = (
  t: Translate,
): V2Column<StockBalanceRow> => ({
  key: "branchId",
  label: t("v2.inventoryMovements.balance.branchId", "Chi nhánh"),
  size: 300,
  enableResizing: true,
  mobileSlot: "hidden",
  cell: (row) =>
    row.branchId ? (
      <V2TableText text={row.branchId} enableCopy />
    ) : (
      <V2Text as="span" variant="body-sm" className="text-muted-foreground">
        {t("v2.inventoryMovements.balance.noBranch", "(Không chi nhánh)")}
      </V2Text>
    ),
});
