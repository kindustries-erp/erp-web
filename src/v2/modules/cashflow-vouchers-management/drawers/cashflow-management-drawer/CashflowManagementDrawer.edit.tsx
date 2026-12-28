import * as React from "react";
import { V2AttachmentsPanel } from "@/v2/shared/components";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import {
  CASHFLOW_MANAGEMENT_MAX_FILES,
  cashflowManagementFilesApi,
} from "../../api/cashflowManagementFilesApi";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import type { CashflowManualForm } from "../cashflow-manual-drawer/CashflowManualDrawer.helper";
import {
  cashflowLabelPatchOf,
  CashflowVoucherFormMain,
  CashflowVoucherFormParty,
} from "../cashflow-voucher-form";
import type { CashflowDrawerLabels } from "./CashflowManagementDrawer.labels.hook";
import { CashflowRecordPaymentQr } from "./CashflowManagementDrawer.qr";

interface EditProps {
  record: CashflowManagementDetail;
  form: CashflowManualForm;
  labels: Pick<CashflowDrawerLabels, "change" | "saving">;
}

const sharedOf = ({ record, form, labels }: EditProps) => ({
  sourceType: record.sourceType,
  form,
  onChange: (patch: Partial<CashflowManualForm>) =>
    labels.change(cashflowLabelPatchOf(patch)),
  disabled: labels.saving,
  locked: true,
});

/** Cột trái khi sửa: cùng form với lúc tạo, dữ liệu gốc bị khóa. */
export const CashflowDrawerEditMain: React.FC<
  EditProps & { branches: V2BranchOption[] }
> = ({ branches, ...props }) => {
  const { record, labels } = props;
  const accountId = record.bankAccountId ?? record.cashBookId;
  return (
    <CashflowVoucherFormMain
      {...sharedOf(props)}
      accountOptions={
        accountId
          ? [{ value: accountId, label: record.accountName || accountId }]
          : []
      }
      branchOptions={branches}
      attachmentSlot={
        <V2AttachmentsPanel
          api={cashflowManagementFilesApi(record.id)}
          canEdit={!labels.saving}
          compactUpload
          maxFiles={CASHFLOW_MANAGEMENT_MAX_FILES}
        />
      }
    />
  );
};
CashflowDrawerEditMain.displayName = "CashflowDrawerEditMain";

/** Cột phải khi sửa: chọn đối tượng, xem thông tin gốc và mã QR. */
export const CashflowDrawerEditParty: React.FC<EditProps> = (props) => (
  <CashflowVoucherFormParty
    {...sharedOf(props)}
    qrSlot={<CashflowRecordPaymentQr record={props.record} editing />}
  />
);
CashflowDrawerEditParty.displayName = "CashflowDrawerEditParty";
