import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  CHART_ACCOUNT_INVOICE_FLAGS,
  type ChartAccount,
} from "../../../domain/chartAccount";
import { isChildChartAccount } from "../../../domain/chartAccountRules";

type Translate = (key: string, fallback?: string) => string;

export interface ChartAccountBranchOption {
  value: string;
  label: string;
}

const INVOICE_FALLBACK: Record<number, string> = {
  1: "Có hóa đơn",
  0: "Không hóa đơn",
};

export const chartAccountInvoiceLabel = (
  t: Translate,
  flag: number | null | undefined,
): string =>
  flag === 0 || flag === 1
    ? t(`v2.chartOfAccounts.invoice.${flag}`, INVOICE_FALLBACK[flag])
    : "";

/** Nhãn trạng thái tách: tài khoản con, lá gốc đã có con, hoặc mới bật công tắc */
export const chartAccountSplitLabel = (
  t: Translate,
  row: Pick<ChartAccount, "baseAccountId" | "isSplit" | "isPostable">,
): string => {
  if (isChildChartAccount(row))
    return t("v2.chartOfAccounts.split.child", "Tài khoản con");
  if (row.isPostable === false)
    return t("v2.chartOfAccounts.split.parent", "Đã tách");
  if (row.isSplit) return t("v2.chartOfAccounts.split.enabled", "Đã bật tách");
  return "";
};

const dash = (text: string) => (
  <V2Text as="span" className="block truncate">
    {text || "—"}
  </V2Text>
);

/** Ba cột chiều của tài khoản con: chi nhánh, hóa đơn và trạng thái tách */
export const buildChartAccountDimensionColumns = (
  t: Translate,
  branches: ChartAccountBranchOption[],
): V2Column<ChartAccount>[] => {
  const label = (key: string, fallback: string) =>
    t(`v2.chartOfAccounts.columns.${key}`, fallback);
  const branchName = new Map(branches.map((b) => [b.value, b.label]));

  return [
    {
      key: "branchId",
      label: label("branchId", "Chi nhánh"),
      size: 200,
      enableResizing: true,
      mobileSlot: "meta",
      filter: {
        valueType: ColumnValueType.SELECT,
        filterOptions: branches,
      },
      cell: (row) =>
        dash(row.branchId ? (branchName.get(row.branchId) ?? "") : ""),
    },
    {
      key: "invoiceFlag",
      label: label("invoiceFlag", "Hóa đơn"),
      size: 150,
      enableResizing: true,
      align: TableColumnAlign.CENTER,
      mobileSlot: "meta",
      filter: {
        valueType: ColumnValueType.SELECT,
        filterOptions: CHART_ACCOUNT_INVOICE_FLAGS.map((flag) => ({
          value: String(flag),
          label: chartAccountInvoiceLabel(t, flag),
        })),
      },
      cell: (row) => {
        const text = chartAccountInvoiceLabel(t, row.invoiceFlag);
        return text ? (
          <V2Badge
            variant={row.invoiceFlag === 1 ? "success" : "secondary"}
            size="sm"
          >
            {text}
          </V2Badge>
        ) : (
          dash("")
        );
      },
    },
    {
      key: "splitState",
      label: label("splitState", "Tách chi nhánh"),
      size: 150,
      enableResizing: true,
      align: TableColumnAlign.CENTER,
      mobileSlot: "hidden",
      cell: (row) => {
        const text = chartAccountSplitLabel(t, row);
        return text ? (
          <V2Badge
            variant={isChildChartAccount(row) ? "secondary" : "warning"}
            size="sm"
          >
            {text}
          </V2Badge>
        ) : (
          dash("")
        );
      },
    },
  ];
};
