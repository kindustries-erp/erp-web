import * as React from "react";
import { ClassificationAccounts } from "@/v2/core/posting-rules";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { CashflowLabelForm } from "./CashflowManagementDrawer.form";
import type { CashflowDrawerLabels } from "./CashflowManagementDrawer.labels.hook";
import { CashflowDrawerHint } from "./CashflowManagementDrawer.hint";
import {
  buildCashflowInfoRows,
  buildCashflowLabelRows,
} from "./CashflowManagementDrawer.rows";

export interface CashflowDrawerSummaryProps {
  record: CashflowManagementDetail;
  branches: V2BranchOption[];
  labels: Pick<CashflowDrawerLabels, "draft" | "change">;
}

/** Tab đầu: thông tin giao dịch và nhãn quản lý (đối tượng, phân loại...). */
export const CashflowDrawerSummary: React.FC<CashflowDrawerSummaryProps> = ({
  record,
  branches,
  labels,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowManagement.drawer.${key}`);
  const branchNames = record.branchIds
    .map((id) => branches.find((b) => b.value === id)?.label)
    .filter(Boolean)
    .join(", ");
  // Đang sửa thì theo nhãn đang chọn, chưa lưu
  const classification = labels.draft
    ? labels.draft.classification
    : record.cashflowClassification;
  const purpose = labels.draft ? labels.draft.purpose : record.cashflowPurpose;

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
        {labels.draft ? (
          <CashflowLabelForm
            key={record.id}
            draft={labels.draft}
            onChange={labels.change}
            voucherType={record.voucherType}
            branchOptions={branches}
          />
        ) : (
          <V2DrawerRowList
            rows={buildCashflowLabelRows(t, record, branchNames)}
          />
        )}
        <div className="mt-3">
          <ClassificationAccounts
            scope="CASHFLOW"
            direction={record.voucherType === "RECEIPT" ? "IN" : "OUT"}
            classificationCode={
              classification && purpose ? `${classification}:${purpose}` : null
            }
          />
        </div>
      </DrawerSection>
    </>
  );
};
CashflowDrawerSummary.displayName = "CashflowDrawerSummary";
