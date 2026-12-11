import { headerFilter } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import { GarageCaseAmountText } from "../garage-cases-table/garage-case-amount-text";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
} from "../garage-cases-table/GarageCaseColumns.type";
import { buildGarageCaseInfoColumns } from "../garage-cases-table/GarageCasesTable.info-columns";

export interface GarageCustomerCaseColumnContext {
  t: GarageCaseColumnContext["t"];
  locale: string;
  currentCaseId: string;
  onOpenDetail: (item: GarageCaseListItem) => void;
}

type Column = V2Column<GarageCaseListItem>;

/** Bảng của tab Khách hàng chỉ để xem; khóa cột trùng khóa lọc, sắp xếp của API. */
export function buildGarageCustomerCaseColumns({
  t,
  locale,
  currentCaseId,
  onOpenDetail,
}: GarageCustomerCaseColumnContext): Column[] {
  const text = (key: string, fallback: string) =>
    t(`v2.garageCaseCustomer.${key}`, fallback);
  const shared = new Map(
    buildGarageCaseInfoColumns({
      t,
      locale,
      categories: [],
      canUpdate: false,
      onOpenDetail,
      onOpenFinancials: onOpenDetail,
      onChangeConfig: () => undefined,
    }).map((column) => [column.key, column]),
  );
  const pick = (key: Key, over: Partial<Column> = {}): Column => ({
    ...(shared.get(key) as Column),
    ...over,
  });
  const code = pick(Key.CASE_CODE);

  const amount = (
    key: "totalAmountWithTax" | "paidAmount" | "outstandingAmount",
    label: string,
    mobileSlot: Column["mobileSlot"],
  ): Column => ({
    key,
    ...headerFilter.amount(label, { showBlankOption: true }),
    size: 130,
    align: TableColumnAlign.RIGHT,
    mobileSlot,
    summary: { variant: "amount" },
    cell: (row) => <GarageCaseAmountText value={row[key]} />,
  });

  const aging = (row: GarageCaseListItem) => {
    if (row.agingDays !== null) {
      return `${row.agingDays} ${text("columns.agingUnit", "ngày")}`;
    }
    if (row.outstandingAmount === null) return "—";
    return row.outstandingAmount > 0
      ? text("unknownAge", "Không rõ")
      : text("settled", "Đã thu đủ");
  };

  return [
    {
      ...code,
      size: 210,
      cell: (row, index) => (
        <V2Stack className="flex-row flex-wrap items-center gap-1">
          {code.cell(row, index)}
          {row.id === currentCaseId && (
            <V2Badge variant="outline" size="xs">
              {text("currentCase", "Phiếu đang mở")}
            </V2Badge>
          )}
        </V2Stack>
      ),
    },
    {
      key: "licensePlate",
      ...headerFilter(text("columns.licensePlate", "Biển số xe"), {
        showBlankOption: true,
      }),
      size: 120,
      mobileSlot: "subtitle",
      cell: (row) => (
        <V2Text variant="caption">{row.licensePlate || "—"}</V2Text>
      ),
    },
    pick(Key.CASE_DATE, {
      summary: {
        variant: "label",
        label: t("v2.garageCases.cells.total", "Tổng cộng:"),
      },
    }),
    amount(
      "totalAmountWithTax",
      text("columns.totalAmountWithTax", "Tổng phải thu"),
      "meta",
    ),
    amount("paidAmount", text("columns.paidAmount", "Đã thu"), "hidden"),
    amount(
      "outstandingAmount",
      t("v2.garageCases.columns.outstandingAmount", "Còn phải thu"),
      "meta",
    ),
    {
      key: "agingDays",
      // Lọc theo khoảng số ngày, sắp tăng/giảm phía server; (Trống) = phiếu không có tuổi nợ.
      ...headerFilter.qty(text("columns.agingDays", "Tuổi nợ"), {
        showBlankOption: true,
      }),
      size: 110,
      align: TableColumnAlign.CENTER,
      mobileSlot: "meta",
      cell: (row) => (
        <V2Text
          variant="caption"
          className={(row.agingDays ?? 0) > 90 ? "text-warn-fg" : undefined}
        >
          {aging(row)}
        </V2Text>
      ),
    },
    pick(Key.STATUS_NAME),
    pick(Key.EXCLUSION_RULES, {
      cell: (row) =>
        row.excludeFromDebt || row.excludeFromReports ? (
          <V2Stack gap="xs" className="items-center">
            {row.excludeFromDebt && (
              <V2Badge variant="warning" size="xs">
                {text("excludedDebt", "Không theo dõi công nợ")}
              </V2Badge>
            )}
            {row.excludeFromReports && (
              <V2Badge variant="warning" size="xs">
                {text("excludedReports", "Không tính vào báo cáo")}
              </V2Badge>
            )}
          </V2Stack>
        ) : (
          <V2Text variant="caption" color="muted">
            —
          </V2Text>
        ),
    }),
  ];
}
