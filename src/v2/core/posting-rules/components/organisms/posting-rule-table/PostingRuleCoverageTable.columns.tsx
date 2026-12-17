import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { PostingScope } from "../../../domain/postingRule";
import type { PostingRuleCoverageItem } from "../../../domain/ruleLookup";

type Translate = (key: string, fallback?: string) => string;

export const coverageRowKey = (row: PostingRuleCoverageItem) =>
  `${row.scope}|${row.direction}|${row.classificationCode}`;

/** Cột của danh sách phân loại chưa có quy tắc riêng */
export const buildCoverageColumns = (
  t: Translate,
  labelOf: (scope: PostingScope, code: string) => string,
  openRow: (row: PostingRuleCoverageItem) => void,
): V2Column<PostingRuleCoverageItem>[] => {
  const label = (key: string, fallback: string) =>
    t(`v2.postingRules.columns.${key}`, fallback);
  const plain = (text: string) => (
    <V2Text as="span" className="block truncate">
      {text}
    </V2Text>
  );

  return [
    {
      key: "classificationCode",
      label: label("classificationCode", "Phân loại"),
      size: 320,
      enableResizing: true,
      mobileSlot: "title",
      filter: { valueType: ColumnValueType.TEXT },
      cell: (row) => (
        <V2TableText
          text={row.label ?? labelOf(row.scope, row.classificationCode)}
          onDetailClick={() => openRow(row)}
        />
      ),
    },
    {
      key: "scope",
      label: label("scope", "Áp dụng cho"),
      size: 140,
      enableResizing: true,
      mobileSlot: "subtitle",
      cell: (row) => plain(t(`v2.postingRules.scopes.${row.scope}`, row.scope)),
    },
    {
      key: "direction",
      label: label("direction", "Chiều"),
      size: 140,
      enableResizing: true,
      mobileSlot: "meta",
      cell: (row) =>
        plain(t(`v2.postingRules.directions.${row.direction}`, row.direction)),
    },
    {
      key: "documentCount",
      label: label("documentCount", "Số chứng từ"),
      size: 130,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      filter: { valueType: ColumnValueType.NUMBER },
      cell: (row) => plain(String(row.documentCount)),
    },
  ];
};
