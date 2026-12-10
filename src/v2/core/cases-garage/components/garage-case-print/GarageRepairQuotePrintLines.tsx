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

const COLS = 10;

function GroupRows({
  title,
  group,
}: {
  title: string;
  group: GaragePrintLineGroup;
}) {
  const { t } = useV2Translation();
  return (
    <>
      <tr>
        <td colSpan={COLS} className={PRINT_GROUP}>
          {title}
        </td>
      </tr>
      {group.rows.map((row) => (
        <tr key={row.key}>
          <td className={`${PRINT_CELL} text-center`}>{row.stt}</td>
          <td className={PRINT_CELL}>{row.code}</td>
          <td className={PRINT_CELL}>{row.name}</td>
          <td className={`${PRINT_CELL} text-center`}>{row.unit}</td>
          <td className={PRINT_NUM}>{formatPrintNumber(row.quantity)}</td>
          <td className={PRINT_NUM}>{formatPrintNumber(row.unitPrice)}</td>
          <td className={PRINT_NUM}>{formatPrintNumber(row.amount)}</td>
          <td className={PRINT_NUM}>
            {formatPrintNumberOrBlank(row.discountRate)}
          </td>
          <td className={PRINT_NUM}>{formatPrintNumber(row.afterDiscount)}</td>
          <td className={PRINT_NUM}>{formatPrintNumberOrBlank(row.taxRate)}</td>
        </tr>
      ))}
      <tr className="font-bold">
        <td colSpan={6} className={PRINT_CELL}>
          {t("v2.garageCasePrint.quote.groupTotal", "Tổng Cộng")} {title}
        </td>
        <td className={PRINT_NUM}>{formatPrintNumber(group.amount)}</td>
        <td className={PRINT_CELL} />
        <td className={PRINT_NUM}>{formatPrintNumber(group.afterDiscount)}</td>
        <td className={PRINT_CELL} />
      </tr>
    </>
  );
}

export interface GarageRepairQuotePrintLinesProps {
  services: GaragePrintLineGroup;
  parts: GaragePrintLineGroup;
}

/** Bảng hạng mục báo giá: nhóm Nhân công - Dịch vụ rồi Vật tư phụ tùng, mỗi nhóm có dòng tổng. */
export function GarageRepairQuotePrintLines({
  services,
  parts,
}: GarageRepairQuotePrintLinesProps) {
  const { t } = useV2Translation();
  const head = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.quote.columns.${key}`, fallback);
  return (
    <table className="w-full border-collapse" data-testid="print-quote-lines">
      <thead>
        <tr>
          <th className={PRINT_HEAD}>
            {t("v2.garageCasePrint.common.stt", "STT")}
          </th>
          <th className={PRINT_HEAD}>{head("code", "Mã số")}</th>
          <th className={PRINT_HEAD}>{head("content", "Nội dung sửa chữa")}</th>
          <th className={PRINT_HEAD}>{head("unit", "ĐVT")}</th>
          <th className={PRINT_HEAD}>
            {t("v2.garageCasePrint.common.quantity", "SL")}
          </th>
          <th className={PRINT_HEAD}>{head("unitPrice", "Đơn giá")}</th>
          <th className={PRINT_HEAD}>{head("amount", "Thành tiền")}</th>
          <th className={PRINT_HEAD}>{head("discountRate", "%CK")}</th>
          <th className={PRINT_HEAD}>{head("afterDiscount", "Tiền sau CK")}</th>
          <th className={PRINT_HEAD}>{head("vatRate", "%VAT")}</th>
        </tr>
      </thead>
      <tbody>
        <GroupRows
          title={t(
            "v2.garageCasePrint.common.group.services",
            "NHÂN CÔNG - DỊCH VỤ",
          )}
          group={services}
        />
        <GroupRows
          title={t("v2.garageCasePrint.common.group.parts", "VẬT TƯ PHỤ TÙNG")}
          group={parts}
        />
      </tbody>
    </table>
  );
}
