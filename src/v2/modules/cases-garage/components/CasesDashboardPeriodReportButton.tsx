import "../garagePeriodReport.locale";
import { useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageExportDrawer } from "../drawers/GarageExportDrawer";

/** Nút "Xuất báo cáo kỳ" của tab Tổng quan; mobile chỉ còn icon, tên nằm ở `aria-label`. */
export function CasesDashboardPeriodReportButton() {
  const { t } = useV2Translation();
  const [open, setOpen] = useState(false);
  const text = t("v2.garagePeriodReport.button", "Xuất báo cáo kỳ");

  return (
    <>
      <V2Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={text}
        onClick={() => setOpen(true)}
      >
        <FileSpreadsheet className="h-4 w-4" />
        <V2Text as="span" className="ml-1.5 hidden text-inherit sm:inline">
          {text}
        </V2Text>
      </V2Button>
      {open && (
        <GarageExportDrawer
          defaultKind="period"
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
