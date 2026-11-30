import { headerFilter, V2TableDateCell, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";

/** Chi nhánh và dấu thời gian bản ghi (nhóm cuối của cột thông tin chung). */
export function buildGarageCaseRecordColumns({
  t,
}: GarageCaseColumnContext): V2Column<GarageCaseListItem>[] {
  const label = (key: Key, fallback: string) =>
    t(`v2.garageCases.columns.${key}`, fallback);
  const dateColumn = (
    key: Key.CREATED_AT | Key.UPDATED_AT,
    fallback: string,
  ): V2Column<GarageCaseListItem> => ({
    key,
    ...headerFilter.date(label(key, fallback)),
    size: 130,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => <V2TableDateCell date={row[key]} />,
  });

  return [
    {
      key: Key.BRANCH_NAME,
      ...headerFilter(label(Key.BRANCH_NAME, "Chi nhánh"), {
        showBlankOption: true,
      }),
      size: 160,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span" variant="caption" truncate className="block">
          {row.branchName || "—"}
        </V2Text>
      ),
    },
    dateColumn(Key.CREATED_AT, "Ngày tạo"),
    dateColumn(Key.UPDATED_AT, "Ngày cập nhật"),
  ];
}
