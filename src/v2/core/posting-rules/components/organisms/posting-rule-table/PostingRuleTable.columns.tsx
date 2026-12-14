import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  POSTING_DIRECTIONS,
  POSTING_SCOPES,
  type PostingRule,
  type PostingScope,
  type RuleSide,
} from "../../../domain/postingRule";

type Translate = (key: string, fallback?: string) => string;

const plain = (text: string) => (
  <V2Text as="span" className="block truncate">
    {text || "—"}
  </V2Text>
);

export const describeRuleSide = (
  rule: PostingRule,
  side: RuleSide,
  moneyLabel: string,
) =>
  rule.lines
    .filter((line) => line.side === side)
    .map((line) =>
      line.accountSource === "MONEY" ? moneyLabel : (line.accountCode ?? "?"),
    )
    .join(", ");

export const buildPostingRuleColumns = (
  t: Translate,
  labelOf: (scope: PostingScope, code: string) => string,
  openDetail: (id: string) => void,
): V2Column<PostingRule>[] => {
  const label = (key: string, fallback: string) =>
    t(`v2.postingRules.columns.${key}`, fallback);
  const money = t("v2.postingRules.moneyAccount", "TK tiền");
  const statusName = (active: boolean) =>
    active
      ? t("v2.postingRules.status.active", "Đang dùng")
      : t("v2.postingRules.status.inactive", "Ngừng dùng");
  const options = (group: string, values: readonly string[]) =>
    values.map((value) => ({
      value,
      label: t(`v2.postingRules.${group}.${value}`, value),
    }));
  const side = (
    key: "debit" | "credit",
    fallback: string,
    value: RuleSide,
  ) => ({
    key,
    label: label(key, fallback),
    size: 180,
    enableResizing: true,
    mobileSlot: "meta" as const,
    enableSorting: false,
    cell: (row: PostingRule) => plain(describeRuleSide(row, value, money)),
  });

  return [
    {
      key: "classificationCode",
      label: label("classificationCode", "Phân loại"),
      size: 280,
      enableResizing: true,
      mobileSlot: "title",
      filter: { valueType: ColumnValueType.TEXT },
      cell: (row) => (
        <V2TableText
          text={labelOf(row.scope, row.classificationCode)}
          onDetailClick={() => openDetail(row.id)}
        />
      ),
    },
    {
      key: "scope",
      label: label("scope", "Áp dụng cho"),
      size: 140,
      enableResizing: true,
      mobileSlot: "subtitle",
      filter: {
        valueType: ColumnValueType.SELECT,
        filterOptions: options("scopes", POSTING_SCOPES),
      },
      cell: (row) => plain(t(`v2.postingRules.scopes.${row.scope}`, row.scope)),
    },
    {
      key: "direction",
      label: label("direction", "Chiều"),
      size: 130,
      enableResizing: true,
      mobileSlot: "meta",
      filter: {
        valueType: ColumnValueType.SELECT,
        filterOptions: options("directions", POSTING_DIRECTIONS),
      },
      cell: (row) =>
        plain(t(`v2.postingRules.directions.${row.direction}`, row.direction)),
    },
    side("debit", "Nợ", "DEBIT"),
    side("credit", "Có", "CREDIT"),
    {
      key: "note",
      label: label("note", "Ghi chú"),
      size: 220,
      enableResizing: true,
      mobileSlot: "hidden",
      filter: { valueType: ColumnValueType.TEXT, showBlankOption: true },
      cell: (row) => plain(row.note ?? ""),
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
  ];
};
