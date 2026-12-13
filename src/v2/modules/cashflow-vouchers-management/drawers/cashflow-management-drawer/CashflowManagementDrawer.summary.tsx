import * as React from "react";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { CashflowDrawerHint } from "./CashflowManagementDrawer.hint";
import { CashflowLabelEditor } from "./CashflowManagementDrawer.labels";
import {
  buildCashflowInfoRows,
  buildCashflowLabelRows,
} from "./CashflowManagementDrawer.rows";

export interface CashflowDrawerSummaryProps {
  record: CashflowManagementDetail;
  branches: V2BranchOption[];
  editing: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onDone: () => void;
}

/** Cột trái, luôn hiện: thông tin giao dịch và nhãn quản lý (đối tượng, phân loại...). */
export const CashflowDrawerSummary: React.FC<CashflowDrawerSummaryProps> = ({
  record,
  branches,
  editing,
  onDirtyChange,
  onDone,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowManagement.drawer.${key}`);
  const branchNames = record.branchIds
    .map((id) => branches.find((b) => b.value === id)?.label)
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <DrawerSection title={k("info")} sectionKey="info">
        <V2DrawerRowList rows={buildCashflowInfoRows(t, record)} />
      </DrawerSection>
      <DrawerSection
        title={k("labels")}
        sectionKey="partner"
        titleExtra={
          <CashflowDrawerHint
            hintKey="drawer.labelsHint"
            section={k("labels")}
          />
        }
      >
        {editing ? (
          <CashflowLabelEditor
            key={record.id}
            record={record}
            branchOptions={branches}
            onDirtyChange={onDirtyChange}
            onDone={onDone}
          />
        ) : (
          <V2DrawerRowList
            rows={buildCashflowLabelRows(t, record, branchNames)}
          />
        )}
      </DrawerSection>
    </>
  );
};
CashflowDrawerSummary.displayName = "CashflowDrawerSummary";
