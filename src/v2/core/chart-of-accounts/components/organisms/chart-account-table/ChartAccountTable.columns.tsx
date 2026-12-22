import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  CHART_ACCOUNT_TYPES,
  type ChartAccount,
} from "../../../domain/chartAccount";
import { chartAccountLabel } from "../../../domain/chartAccountRules";
import {
  buildChartAccountDimensionColumns,
  type ChartAccountBranchOption,
} from "./ChartAccountTable.dimensionColumns";

type Translate = (key: string, fallback?: string) => string;

const plain = (text: string) => (
  <V2Text as="span" className="block truncate">
    {text || "—"}
  </V2Text>
);

/** Cột STT do V2StandardTable tự render, không khai báo ở đây */
export const buildChartAccountsColumns = (
  t: Translate,
  openDetail: (id: string) => void,
  branches: ChartAccountBranchOption[] = [],
): V2Column<ChartAccount>[] => {
  const label = (key: string, fallback: string) =>
    t(`v2.chartOfAccounts.columns.${key}`, fallback);
  const typeName = (type: string) =>
    t(`v2.chartOfAccounts.types.${type}`, type);
  const statusName = (active: boolean) =>
    active
      ? t("v2.chartOfAccounts.status.active", "Đang dùng")
      : t("v2.chartOfAccounts.status.inactive", "Ngừng dùng");

  return [
    {
      key: "accountCode",
      label: label("accountCode", "Số tài khoản"),
      size: 150,
      enableResizing: true,
      mobileSlot: "subtitle",
      filter: { valueType: ColumnValueType.TEXT },
      cell: (row) => (
        <V2TableText
          text={row.accountCode}
          enableCopy
          onDetailClick={() => openDetail(row.id)}
        />
      ),
    },
    {
      key: "accountName",
      label: label("accountName", "Tên tài khoản"),
      size: 300,
      enableResizing: true,
      mobileSlot: "title",
      filter: { valueType: ColumnValueType.TEXT },
      cell: (row) => plain(row.accountName),
    },
    {
      key: "accountType",
      label: label("accountType", "Loại"),
      size: 150,
      enableResizing: true,
      mobileSlot: "meta",
      filter: {
        valueType: ColumnValueType.SELECT,
        filterOptions: CHART_ACCOUNT_TYPES.map((type) => ({
          value: type,
          label: typeName(type),
        })),
      },
      cell: (row) => plain(typeName(row.accountType)),
    },
    {
      key: "parentAccount",
      label: label("parentAccount", "Tài khoản mẹ"),
      size: 240,
      enableResizing: true,
      mobileSlot: "meta",
      filter: { valueType: ColumnValueType.TEXT, showBlankOption: true },
      cell: (row) =>
        plain(
          row.parent ? chartAccountLabel(row.parent.code, row.parent.name) : "",
        ),
    },
    ...buildChartAccountDimensionColumns(t, branches),
    {
      key: "description",
      label: label("description", "Diễn giải"),
      size: 260,
      enableResizing: true,
      mobileSlot: "hidden",
      filter: { valueType: ColumnValueType.TEXT, showBlankOption: true },
      cell: (row) => plain(row.description ?? ""),
    },
    {
      key: "isActive",
      label: label("isActive", "Trạng thái"),
      size: 130,
      enableResizing: true,
      align: TableColumnAlign.CENTER,
      mobileSlot: "meta",
      filter: {
        valueType: ColumnValueType.STATUS,
        filterOptions: [true, false].map((active) => ({
          value: String(active),
          label: statusName(active),
        })),
      },
      cell: (row) => (
        <V2Badge variant={row.isActive ? "success" : "secondary"} size="sm">
          {statusName(row.isActive)}
        </V2Badge>
      ),
    },
    {
      key: "createdAt",
      label: label("createdAt", "Ngày tạo"),
      size: 120,
      enableResizing: true,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      filter: { valueType: ColumnValueType.DATE },
      cell: (row) =>
        row.createdAt
          ? new Intl.DateTimeFormat("vi-VN").format(new Date(row.createdAt))
          : "—",
    },
  ];
};
