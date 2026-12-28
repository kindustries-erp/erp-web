import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatQuotePrintNumber,
  type GaragePrintLineGroup,
} from "./garageCasePrint.helper";
import {
  ORDER_COL_WIDTHS,
  QUOTE_CELL,
  QUOTE_CENTER,
  QUOTE_GROUP,
  QUOTE_HEAD,
  QUOTE_TOTAL,
} from "./garageRepairQuotePrint.style";
import "./garageCasePrint.locale";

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
        <td colSpan={ORDER_COL_WIDTHS.length} className={QUOTE_GROUP}>
          {title}
        </td>
      </tr>
      {group.rows.map((row) => (
        <tr key={row.key}>
          <td className={QUOTE_CENTER}>{row.stt}</td>
          <td className={`${QUOTE_CELL} break-all`}>{row.code}</td>
          <td className={QUOTE_CELL}>{row.name}</td>
          <td className={QUOTE_CENTER}>
            {formatQuotePrintNumber(row.quantity)}
          </td>
          <td className={QUOTE_CELL} />
          <td className={QUOTE_CELL} />
          <td className={QUOTE_CELL} />
        </tr>
      ))}
      <tr>
        <td
          colSpan={5}
          className={`${QUOTE_TOTAL} border-l-[0.4pt] text-center`}
        >
          {t("v2.garageCasePrint.quote.groupTotal", "Tổng Cộng")} {title}
        </td>
        <td colSpan={2} className={`${QUOTE_TOTAL} border-r-[0.4pt]`} />
      </tr>
    </>
  );
}

export interface GarageRepairOrderPrintLinesProps {
  services: GaragePrintLineGroup;
  parts: GaragePrintLineGroup;
}

/** Bảng hạng mục của Lệnh sửa chữa: Đơn giá, KTV và Ghi chú luôn để trống cho xưởng ghi tay. */
export function GarageRepairOrderPrintLines({
  services,
  parts,
}: GarageRepairOrderPrintLinesProps) {
  const { t } = useV2Translation();
  const heads = [
    t("v2.garageCasePrint.common.stt", "STT"),
    t("v2.garageCasePrint.quote.columns.code", "Mã số"),
    t("v2.garageCasePrint.quote.columns.content", "Nội dung sửa chữa"),
    t("v2.garageCasePrint.common.quantity", "SL"),
    t("v2.garageCasePrint.quote.columns.unitPrice", "Đơn giá"),
    t("v2.garageCasePrint.order.columns.technician", "KTV"),
    t("v2.garageCasePrint.order.columns.note", "Ghi chú"),
  ];
  return (
    <table
      className="w-full table-fixed border-collapse"
      data-testid="print-order-lines"
    >
      <colgroup>
        {ORDER_COL_WIDTHS.map((width, index) => (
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
