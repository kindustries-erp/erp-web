import { V2Text } from "@/v2/shared/components/atoms";
import { V2TabBar, V2TabBarVariant } from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageExportKind } from "./GarageExportDrawer.hook";

export interface GarageExportKindFieldProps {
  value: GarageExportKind;
  onChange: (kind: GarageExportKind) => void;
}

/** Chọn loại báo cáo của drawer Xuất Excel Garage; hết chỗ thì nút xuống dòng. */
export function GarageExportKindField({
  value,
  onChange,
}: GarageExportKindFieldProps) {
  const { t } = useV2Translation();
  const tabs = [
    {
      key: "period",
      label: t("v2.garagePeriodReport.kindPeriod", "Báo cáo theo kỳ"),
    },
    {
      key: "cases",
      label: t("v2.garagePeriodReport.kindCases", "Bảng kê phiếu dịch vụ"),
    },
    {
      key: "profit",
      label: t("v2.garagePeriodReport.kindProfit", "Báo cáo lợi nhuận"),
    },
  ];
  return (
    <div className="space-y-1.5">
      <V2Text variant="label">
        {t("v2.garagePeriodReport.reportKindLabel", "Loại báo cáo")}
      </V2Text>
      <V2TabBar
        variant={V2TabBarVariant.BUTTON_GROUP}
        tabs={tabs}
        activeTabKey={value}
        onTabChange={(key) => onChange(key as GarageExportKind)}
        className="flex w-full flex-wrap"
        stretch
      />
    </div>
  );
}
