import {
  V2Badge,
  V2TableDateCell,
  V2TableText,
  V2Text,
  headerFilter,
} from "@/v2/shared/components";
import type { V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";

export type CareTranslate = (key: string, fallback?: string) => string;

export const careKey = (key: string) => `v2.customerCareGarage.${key}`;

export const careLabel = (t: CareTranslate, key: string, fallback: string) =>
  t(careKey(`columns.${key}`), fallback);

/** Header filter dạng chọn từ danh sách cố định (giá trị enum → nhãn đã dịch). */
export const careSelectFilter = (
  t: CareTranslate,
  label: string,
  group: string,
  values: readonly string[],
) =>
  headerFilter.select(
    label,
    values.map((value) => ({
      value,
      label: t(careKey(`${group}.${value}`), value),
    })),
  );

export const CareBadge = ({
  variant,
  text,
}: {
  variant: V2BadgeVariant;
  text: string;
}) => (
  <V2Badge variant={variant} size="sm" className="max-w-full truncate">
    {text}
  </V2Badge>
);

/** Ô khách: tên (đậm) và SĐT dạng hiển thị. */
export const CareCustomerCell = ({
  name,
  phone,
}: {
  name: string | null;
  phone: string | null;
}) => (
  <div className="flex min-w-0 flex-col">
    <V2Text as="span" className="block truncate font-semibold">
      {name || "—"}
    </V2Text>
    <V2Text as="span" className="block truncate text-xs text-muted-foreground">
      {phone ? formatV2Phone(phone) : "—"}
    </V2Text>
  </div>
);

/** Ô số RO: bấm để mở phiếu dịch vụ (nếu có). */
export const careCaseCell = (
  caseCode: string | null,
  caseId: string | null,
  openCase?: (caseId: string) => void,
) => (
  <V2TableText
    text={caseCode || "—"}
    enableCopy={Boolean(caseCode)}
    onDrawerClick={
      caseId && openCase
        ? (e) => {
            e.stopPropagation();
            openCase(caseId);
          }
        : undefined
    }
  />
);

export const careDateColumn = <T,>(
  key: string,
  label: string,
  get: (row: T) => string | null,
) => ({
  key,
  label,
  size: 150,
  align: TableColumnAlign.RIGHT,
  mobileSlot: "hidden" as const,
  cell: (row: T) => <V2TableDateCell date={get(row)} />,
});
