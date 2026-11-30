import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseLine } from "../../../cases";
import {
  buildGarageQuoteLineColumns,
  type GarageQuoteLineColumn,
} from "./GarageQuoteLinesTable.columns";
import {
  formatQuoteCost,
  formatQuoteNumber,
  GarageQuoteLineKind,
  sumGarageQuoteLines,
} from "./GarageQuoteLinesTable.helper";

const SECTIONS = {
  [GarageQuoteLineKind.PARTS]: {
    title: "Vật tư & phụ tùng",
    empty: "Không có vật tư, phụ tùng",
  },
  [GarageQuoteLineKind.SERVICES]: {
    title: "Nhân công & dịch vụ",
    empty: "Không có nhân công, dịch vụ",
  },
};

export interface GarageQuoteLinesTableProps {
  kind: GarageQuoteLineKind;
  lines: GarageCaseLine[];
}

/** Một bảng hạng mục của báo giá (phụ tùng hoặc dịch vụ), chỉ xem. */
export function GarageQuoteLinesTable({
  kind,
  lines,
}: GarageQuoteLinesTableProps) {
  const { t } = useV2Translation();
  const hasInsurance = lines.some((line) => line.isInsurance);
  const totals = sumGarageQuoteLines(lines);
  const title = t(
    `v2.garageCases.quote.lines.${kind}.title`,
    SECTIONS[kind].title,
  );
  const footerCells: Record<string, string> = {
    amount: formatQuoteNumber(totals.amount),
    ...(hasInsurance
      ? { insuranceApproved: formatQuoteNumber(totals.insuranceApproved) }
      : {}),
    ...(kind === GarageQuoteLineKind.PARTS
      ? { totalCost: formatQuoteCost(totals.totalCost) }
      : {}),
  };

  return (
    <V2Stack gap="xs" data-testid={`garage-quote-${kind}`}>
      <V2Text variant="caption" weight="bold" className="uppercase">
        {title} ({lines.length})
      </V2Text>
      <V2DrawerLinesTable<GarageCaseLine>
        ariaLabel={title}
        columns={buildGarageQuoteLineColumns(t, kind, hasInsurance)}
        rows={lines}
        getRowKey={(line) => line.id}
        renderCell={(column, line, index) =>
          (column as GarageQuoteLineColumn).value(line, index)
        }
        footerLabel={t("v2.garageCases.quote.lines.total", "Cộng")}
        footerCells={footerCells}
        emptyLabel={t(
          `v2.garageCases.quote.lines.${kind}.empty`,
          SECTIONS[kind].empty,
        )}
      />
    </V2Stack>
  );
}
