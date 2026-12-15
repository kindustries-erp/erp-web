import * as React from "react";
import { Layers } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms";
import { V2StandardTable } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  CasesDashboardClassKey,
  CasesDashboardClassRowView,
} from "../casesDashboard.type";
import { buildClassificationColumns } from "./casesDashboardClassification.columns";

export interface CasesDashboardClassificationTableProps {
  rows: CasesDashboardClassRowView[];
  onRowClick?: (key: CasesDashboardClassKey) => void;
}

/** Bảng Chi tiết Phễu Chuyển Đổi theo 4 Phân Loại ERP chuẩn V2StandardTable. */
export function CasesDashboardClassificationTable({
  rows,
  onRowClick,
}: CasesDashboardClassificationTableProps) {
  const { t } = useV2Translation();
  const columns = React.useMemo(() => buildClassificationColumns(t), [t]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <V2Text
          as="span"
          variant="caption"
          weight="bold"
          className="flex items-center gap-1.5 uppercase tracking-wider"
        >
          <Layers className="h-3.5 w-3.5 text-primary" />
          {t(
            "v2.casesDashboardGarage.funnel.tableTitle",
            "Chi tiết Phễu Chuyển Đổi theo 4 Phân Loại ERP",
          )}
        </V2Text>
        <V2Text variant="caption" color="muted">
          {t(
            "v2.casesDashboardGarage.funnel.tableLegend",
            "Phân loại chuẩn: Sửa chữa chung · Ký gửi / Nội bộ · OJ Ngoài · Khác",
          )}
        </V2Text>
      </div>
      <div data-testid="cases-dashboard-classification">
        <V2StandardTable
          tableId="cases-dashboard-classification"
          mode="client"
          columns={columns}
          items={rows}
          getRowKey={(row) => row.key}
          hideToolbar
          hidePagination
          enableColumnVisibility={false}
          onRowClick={onRowClick ? (row) => onRowClick(row.key) : undefined}
        />
      </div>
    </div>
  );
}
