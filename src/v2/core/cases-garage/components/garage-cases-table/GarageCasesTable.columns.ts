import type { V2Column } from "@/v2/shared/components";
import type { GarageCaseListItem } from "../../cases";
import type { GarageCaseColumnContext } from "./GarageCaseColumns.type";
import { buildGarageCaseAmountColumns } from "./GarageCasesTable.amount-columns";
import { buildGarageCaseInfoColumns } from "./GarageCasesTable.info-columns";
import { buildGarageCaseProfitColumns } from "./GarageCasesTable.profit-columns";
import { buildGarageCaseProgressColumns } from "./GarageCasesTable.progress-columns";
import { buildGarageCaseRecordColumns } from "./GarageCasesTable.record-columns";
import { buildGarageCaseVehicleColumns } from "./GarageCasesTable.vehicle-columns";
import { buildGarageCaseWarningColumns } from "./GarageCasesTable.warning-columns";

/** Toàn bộ cột của danh sách phiếu dịch vụ. Cột nào hiện, thứ tự nào do chế độ xem quyết định. */
export const buildGarageCaseColumns = (
  ctx: GarageCaseColumnContext,
): V2Column<GarageCaseListItem>[] => [
  ...buildGarageCaseInfoColumns(ctx),
  ...buildGarageCaseVehicleColumns(ctx),
  ...buildGarageCaseRecordColumns(ctx),
  ...buildGarageCaseAmountColumns(ctx),
  ...buildGarageCaseProfitColumns(ctx),
  ...buildGarageCaseProgressColumns(ctx),
  ...buildGarageCaseWarningColumns(ctx),
];

/** Làm mờ phiếu đã hủy. */
export const getGarageCaseRowClassName = (
  item: Pick<GarageCaseListItem, "status">,
) => (item.status === "CANCELLED" ? "opacity-50" : undefined);
