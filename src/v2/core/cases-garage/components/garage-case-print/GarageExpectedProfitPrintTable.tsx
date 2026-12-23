import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatPrintNumber,
  formatPrintNumberOrBlank,
  type GaragePrintLineGroup,
} from "./garageCasePrint.helper";
import {
  PRINT_CELL,
  PRINT_GROUP,
  PRINT_HEAD,
  PRINT_NUM,
} from "./garageCasePrint.style";
import "./garageCasePrint.locale";

export interface GarageExpectedProfitPrintTableProps {
  title: string;
  group: GaragePrintLineGroup;
  /** Bảng phụ tùng có thêm hai cột giá vốn. */
  withCost?: boolean;
}

/** Một bảng hạng mục của bản Lợi nhuận dự kiến (nhân công hoặc phụ tùng) kèm dòng tổng. */
export function GarageExpectedProfitPrintTable({
  title,
  group,
  withCost = false,
}: GarageExpectedProfitPrintTableProps) {
  const { t } = useV2Translation();
  const c = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.profit.columns.${key}`, fallback);
  const cols = withCost ? 11 : 9;
  return (
    <table
      className="mt-2 w-full border-collapse"
      data-testid={withCost ? "print-profit-parts" : "print-profit-services"}
    >
      <thead>
        <tr>
          <th colSpan={cols} className={PRINT_GROUP}>
            {title}
          </th>
        </tr>
        <tr>
          <th className={PRINT_HEAD}>
            {t("v2.garageCasePrint.common.stt", "STT")}
          </th>
          <th className={PRINT_HEAD}>
            {withCost ? c("partCode", "Mã PT/VT") : c("jobCode", "Mã C/V")}
          </th>
          <th className={PRINT_HEAD}>
            {withCost
              ? c("partName", "Tên PT/VT")
              : c("jobName", "Tên công việc")}
          </th>
          <th className={PRINT_HEAD}>
            {t("v2.garageCasePrint.common.quantity", "SL")}
          </th>
          <th className={PRINT_HEAD}>{c("unitPrice", "ĐG")}</th>
          <th className={PRINT_HEAD}>{c("discountRate", "%GG")}</th>
          <th className={PRINT_HEAD}>{c("amount", "THÀNH TIỀN")}</th>
          <th className={PRINT_HEAD}>{c("tax", "THUẾ")}</th>
          {withCost && (
            <>
              <th className={PRINT_HEAD}>{c("costUnit", "ĐG VỐN")}</th>
              <th className={PRINT_HEAD}>{c("costTotal", "TT ĐG VỐN")}</th>
            </>
          )}
          <th className={PRINT_HEAD}>{c("note", "GCN")}</th>
        </tr>
      </thead>
      <tbody>
        {group.rows.map((row) => (
          <tr key={row.key}>
            <td className={`${PRINT_CELL} text-center`}>{row.stt}</td>
            <td className={PRINT_CELL}>{row.code}</td>
            <td className={PRINT_CELL}>{row.name}</td>
            <td className={PRINT_NUM}>{formatPrintNumber(row.quantity)}</td>
            <td className={PRINT_NUM}>{formatPrintNumber(row.unitPrice)}</td>
            <td className={PRINT_NUM}>
              {formatPrintNumberOrBlank(row.discountRate)}
            </td>
            <td className={PRINT_NUM}>{formatPrintNumber(row.amount)}</td>
            <td className={PRINT_NUM}>
              {formatPrintNumberOrBlank(row.taxRate)}
            </td>
            {withCost && (
              <>
                <td className={PRINT_NUM}>
                  {formatPrintNumberOrBlank(row.unitCost)}
                </td>
                <td className={PRINT_NUM}>
                  {formatPrintNumberOrBlank(row.totalCost)}
                </td>
              </>
            )}
            <td className={PRINT_NUM}>
              {formatPrintNumberOrBlank(row.outsourceCost) ||
                (row.isOutsourced ? "✓" : "")}
            </td>
          </tr>
        ))}
        <tr className="font-bold">
          <td colSpan={6} className={PRINT_CELL}>
            {t("v2.garageCasePrint.common.total", "Tổng cộng")}
          </td>
          <td className={PRINT_NUM}>{formatPrintNumber(group.amount)}</td>
          <td className={PRINT_CELL} />
          {withCost && (
            <>
              <td className={PRINT_CELL} />
              <td className={PRINT_NUM}>
                {formatPrintNumberOrBlank(group.totalCost)}
              </td>
            </>
          )}
          <td className={PRINT_NUM}>
            {formatPrintNumberOrBlank(group.outsourceCost)}
          </td>
        </tr>
      </tbody>
    </table>
  );
}
