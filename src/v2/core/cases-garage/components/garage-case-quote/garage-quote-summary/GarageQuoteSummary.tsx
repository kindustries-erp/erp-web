import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import { buildGarageQuoteSummary } from "./GarageQuoteSummary.sections";

/** Tổng kết báo giá: giá trị, phân bổ thanh toán, hoa hồng. */
export function GarageQuoteSummary({ record }: { record: GarageCaseDetail }) {
  const { t } = useV2Translation();
  return (
    <div
      className="grid grid-cols-1 items-start gap-3 lg:grid-cols-3"
      data-testid="garage-quote-summary"
    >
      {buildGarageQuoteSummary(t, record).map((section) => (
        <V2Stack
          key={section.key}
          gap="xs"
          className="min-w-0 rounded-lg border border-border-light bg-surface p-3"
          data-testid={`garage-quote-summary-${section.key}`}
        >
          <V2Text variant="caption" weight="bold">
            {section.title}
          </V2Text>
          <V2DrawerRowList rows={section.rows} />
        </V2Stack>
      ))}
    </div>
  );
}
