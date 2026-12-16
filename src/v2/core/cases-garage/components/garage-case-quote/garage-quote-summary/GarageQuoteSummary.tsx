import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import { buildGarageQuoteSummary } from "./GarageQuoteSummary.sections";

export interface GarageQuoteSummaryProps {
  record: GarageCaseDetail;
  /** Trải ngang: các khối xếp thành cột từ `xl` (hàng cuối tab Chi tiết); mặc định 1 cột cho cột phải. */
  wide?: boolean;
}

/** Tổng kết báo giá: giá trị, phân bổ thanh toán, hoa hồng. */
export function GarageQuoteSummary({
  record,
  wide = false,
}: GarageQuoteSummaryProps) {
  const { t } = useV2Translation();
  return (
    <V2Stack
      gap="sm"
      className={wide ? "xl:grid xl:grid-cols-3" : undefined}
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
    </V2Stack>
  );
}
