import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatQuotePrintNumber,
  formatQuotePrintPercent,
  type GaragePrintLineGroup,
} from "./garageCasePrint.helper";
import {
  QUOTE_CELL,
  QUOTE_CENTER,
  QUOTE_COL_WIDTHS,
  QUOTE_GROUP,
  QUOTE_HEAD,
  QUOTE_NUM,
  QUOTE_TOTAL,
} from "./garageRepairQuotePrint.style";
import "./garageCasePrint.locale";

const COLS = QUOTE_COL_WIDTHS.length;
const TOTAL_NUM = `${QUOTE_TOTAL} pr-[3.3pt] text-right whitespace-nowrap`;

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
        <td colSpan={COLS} className={QUOTE_GROUP}>
          {title}
        </td>
      </tr>
      {group.rows.map((row) => (
        <tr key={row.key}>
          <td className={QUOTE_CENTER}>{row.stt}</td>
          <td className={`${QUOTE_CELL} break-all`}>{row.code}</td>
          <td className={QUOTE_CELL}>{row.name}</td>
          <td className={QUOTE_CENTER}>{row.unit}</td>
          <td className={QUOTE_CENTER}>
            {formatQuotePrintNumber(row.quantity)}
          </td>
          <td className={QUOTE_NUM}>{formatQuotePrintNumber(row.unitPrice)}</td>
          <td className={QUOTE_NUM}>{formatQuotePrintNumber(row.amount)}</td>
          <td className={QUOTE_CENTER}>
            {formatQuotePrintPercent(row.discountRate ?? 0)}
          </td>
          <td className={QUOTE_NUM}>
            {formatQuotePrintNumber(row.afterDiscount)}
          </td>
          <td className={QUOTE_CENTER}>
            {formatQuotePrintPercent(row.taxRate)}
          </td>
        </tr>
      ))}
      <tr>
        <td colSpan={6} className={`${QUOTE_TOTAL} border-l-[0.4pt]`}>
          <span className="block pr-[16.6pt] text-center">
            {t("v2.garageCasePrint.quote.groupTotal", "Tổng Cộng")} {title}
          </span>
        </td>
        <td className={TOTAL_NUM}>{formatQuotePrintNumber(group.amount)}</td>
        <td className={QUOTE_TOTAL} />
        <td className={TOTAL_NUM}>
          {formatQuotePrintNumber(group.afterDiscount)}
        </td>
        <td className={`${QUOTE_TOTAL} border-r-[0.4pt]`} />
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
  const heads = [
    t("v2.garageCasePrint.common.stt", "STT"),
    head("code", "Mã số"),
    head("content", "Nội dung sửa chữa"),
    head("unit", "ĐVT"),
    t("v2.garageCasePrint.common.quantity", "SL"),
    head("unitPrice", "Đơn giá"),
    head("amount", "Thành tiền"),
    head("discountRate", "%CK"),
    head("afterDiscount", "Tiền sau CK"),
    head("vatRate", "%VAT"),
  ];
  return (
    <table
      className="w-full table-fixed border-collapse"
      data-testid="print-quote-lines"
    >
      <colgroup>
        {QUOTE_COL_WIDTHS.map((width, index) => (
          <col key={index} style={{ width: `${width}pt` }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {heads.map((label) => (
            <th key={label} className={QUOTE_HEAD}>
              {label}
            </th>
          ))}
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
