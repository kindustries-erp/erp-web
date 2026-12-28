import * as React from "react";
import {
  CashflowAmountSection,
  classificationOf,
} from "@/v2/core/cashflow-vouchers";
import { ClassificationAccounts } from "@/v2/core/posting-rules";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { CashflowRecordPaymentQr } from "./CashflowManagementDrawer.qr";
import { CashflowDrawerHint } from "./CashflowManagementDrawer.hint";
import type { CashflowDrawerNetoffState } from "./CashflowManagementDrawer.netoff.hook";
import {
  buildCashflowLabelRows,
  buildCashflowPartyRows,
} from "./CashflowManagementDrawer.rows";

export interface CashflowDrawerSideProps {
  record: CashflowManagementDetail;
  branches: V2BranchOption[];
  /** Số đã cấn và còn lại; không có khi thiếu quyền xem hóa đơn. */
  source?: Pick<
    NonNullable<CashflowDrawerNetoffState["detail"]["data"]>["source"],
    "used" | "remaining"
  >;
}

/** Cột phải khi xem: số tiền, đối tượng và mã QR, quản lý, ghi chú. */
export const CashflowDrawerSide: React.FC<CashflowDrawerSideProps> = ({
  record,
  branches,
  source,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowManagement.${key}`);
  const own = k("voucherForm.section.own");
  const branchNames = record.branchIds
    .map((id) => branches.find((b) => b.value === id)?.label)
    .filter(Boolean)
    .join(", ");
  const purpose = record.cashflowPurpose;
  const group = record.cashflowClassification ?? classificationOf(purpose);

  return (
    <div className="flex flex-col gap-3" data-testid="cashflow-drawer-side">
      {source && (
        <CashflowAmountSection
          figures={[
            { key: "used", label: k("drawer.used"), value: source.used },
            {
              key: "remaining",
              label: k("drawer.remaining"),
              value: source.remaining,
            },
          ]}
        />
      )}
      <DrawerSection
        title={k("voucherForm.section.party")}
        sectionKey="transfer"
        className="mb-0"
      >
        <div className="flex flex-col gap-3">
          <V2DrawerRowList rows={buildCashflowPartyRows(t, record)} />
          <CashflowRecordPaymentQr record={record} />
        </div>
      </DrawerSection>
      <DrawerSection
        title={own}
        className="mb-0"
        titleExtra={
          <CashflowDrawerHint hintKey="drawer.labelsHint" section={own} />
        }
      >
        <div className="flex flex-col gap-3">
          <V2DrawerRowList
            rows={buildCashflowLabelRows(t, record, branchNames)}
          />
          <ClassificationAccounts
            scope="CASHFLOW"
            direction={record.voucherType === "RECEIPT" ? "IN" : "OUT"}
            classificationCode={group && purpose ? `${group}:${purpose}` : null}
          />
        </div>
      </DrawerSection>
      <DrawerSection title={k("voucherForm.section.note")} className="mb-0">
        <V2Text
          color={record.note ? "default" : "muted"}
          className="whitespace-pre-wrap break-words"
        >
          {record.note || k("drawer.noNote")}
        </V2Text>
      </DrawerSection>
    </div>
  );
};
CashflowDrawerSide.displayName = "CashflowDrawerSide";
