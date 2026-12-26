import {
  V2Sparkline,
  V2TableDateCell,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  CASHFLOW_BLANK_PARTNER_KEY,
  type CashflowPartnerFlowRow,
  type CashflowPartnerFlowSummaryRow,
} from "../../../domain/types/cashflowPartnerFlow.types";
import { formatSignedAmount } from "../cashflow-table";

type Translate = (key: string, options?: Record<string, string>) => string;

const p = (key: string) => `v2.cashflowVouchers.partnerFlow.${key}`;
const o = (key: string) => `v2.cashflowVouchers.overview.${key}`;

/** Tên hiển thị và tình trạng gắn danh mục của một đối tượng. */
export const describePartner = (
  row: Pick<CashflowPartnerFlowSummaryRow, "partnerKey" | "partnerId" | "name">,
  t: Translate,
) => {
  if (row.partnerKey === CASHFLOW_BLANK_PARTNER_KEY) {
    return { name: t(o("unnamed")), status: t(p("blank")) };
  }
  return {
    name: row.name || t(o("unnamed")),
    status: t(p(row.partnerId ? "linked" : "notLinked")),
  };
};

const signed = (value: number) =>
  value === 0 ? "0" : formatSignedAmount(value);

/** Cột của tab Theo đối tượng; thẻ trên điện thoại không bấm được cả dòng nên tên là nút mở. */
export const buildPartnerFlowColumns = (
  t: Translate,
  trendColor: string,
  onOpen: (row: CashflowPartnerFlowRow) => void,
): V2Column<CashflowPartnerFlowRow>[] => {
  const money = (
    key: "cashIn" | "cashOut" | "net",
    label: string,
    format: (value: number) => string,
  ): V2Column<CashflowPartnerFlowRow> => ({
    key,
    label,
    size: 145,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    cell: (row) => (
      <V2Text
        as="span"
        weight={key === "net" ? "semibold" : undefined}
        className="tabular-nums"
      >
        {format(row[key])}
      </V2Text>
    ),
  });

  return [
    {
      key: "name",
      label: t(p("name")),
      size: 270,
      mobileSlot: "title",
      cell: (row) => {
        const { name, status } = describePartner(row, t);
        return (
          <span className="flex min-w-0 flex-col">
            <V2TableText
              text={name}
              textClassName="max-md:min-h-11"
              onTextClick={() => onOpen(row)}
            />
            <V2Text as="span" variant="caption" color="muted">
              {status}
            </V2Text>
          </span>
        );
      },
    },
    money("cashIn", t(o("cashIn")), formatAmount),
    money("cashOut", t(o("cashOut")), formatAmount),
    money("net", t(p("net")), signed),
    {
      key: "count",
      label: t(p("count")),
      size: 125,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span" className="tabular-nums">
          {row.count.toLocaleString("vi-VN")}
        </V2Text>
      ),
    },
    {
      key: "lastDate",
      label: t(p("lastDate")),
      size: 120,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => <V2TableDateCell date={row.lastDate} />,
    },
    {
      key: "trend",
      label: t(p("trend")),
      size: 150,
      align: TableColumnAlign.CENTER,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Sparkline
          values={row.months.map((m) => m.cashIn - m.cashOut)}
          color={trendColor}
          ariaLabel={t(p("trendAria"), { name: describePartner(row, t).name })}
        />
      ),
    },
  ];
};
