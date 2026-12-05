import { buildCashflowTransferContent } from "@/v2/core/cashflow-vouchers";
import {
  GarageCaseVoucherForm,
  GarageVoucherCaseSplitList,
} from "@/v2/core/cases-garage";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2PendingFilesField } from "@/v2/shared/components/molecules";
import { V2AttachmentsPanel } from "@/v2/shared/components";
import { GARAGE_CASHFLOW_MAX_FILES, garageCashflowFilesApi } from "../../api";
import { GarageCashflowPartnerField } from "../../components/garage-cashflow-partner-field";
import { GarageCashflowPaymentQr } from "../../components/garage-cashflow-payment-qr";
import { GarageCashflowCasePicker } from "../garage-cashflow-case-picker";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";
import {
  GarageCashflowDrawerMode as Mode,
  GarageCashflowDrawerTab as Tab,
} from "./GarageCashflowDrawer.type";

/** Nhãn tab kèm chấm đỏ khi tab có ô lỗi. */
export function GarageCashflowTabLabel({
  label,
  hasError,
}: {
  label: string;
  hasError?: boolean;
}) {
  return (
    <V2Text as="span" className="inline-flex items-center gap-1.5">
      {label}
      {hasError && (
        <V2Text
          as="span"
          aria-hidden
          data-testid="garage-cashflow-tab-error"
          className="h-1.5 w-1.5 rounded-full bg-destructive"
        />
      )}
    </V2Text>
  );
}

/**
 * Thân drawer khi tạo/sửa: tab Thông tin (form 4 cột) và tab Chuyển khoản & QR.
 * Cả hai luôn mount (chỉ ẩn tab không chọn) để giữ trạng thái ô nhập khi đổi tab.
 */
export function GarageCashflowDrawerEditBody({
  ctl,
}: {
  ctl: GarageCashflowDrawerController;
}) {
  const { mode, record, form } = ctl;
  const transferContent = buildCashflowTransferContent({
    note: form.draft.note,
    voucherCode: record?.voucherCode,
    licensePlate: form.draft.licensePlate,
  });
  const onTransfer = ctl.tab === Tab.TRANSFER;

  return (
    <>
      <div hidden={onTransfer} data-testid="garage-cashflow-tab-info">
        <GarageCaseVoucherForm
          context={form.context}
          draft={form.draft}
          onChange={form.setDraft}
          errors={form.errors}
          submitError={ctl.submitError}
          disabled={ctl.saving}
          lockType={mode === Mode.EDIT}
          allowExpected={mode === Mode.CREATE}
          showLicensePlate
          columns={4}
          attachmentSlot={
            record ? (
              <V2AttachmentsPanel
                api={garageCashflowFilesApi(record.id)}
                canEdit={!ctl.saving}
                maxFiles={GARAGE_CASHFLOW_MAX_FILES}
              />
            ) : (
              <V2PendingFilesField
                files={ctl.pendingFiles}
                onAdd={ctl.addPendingFiles}
                onRemove={ctl.removePendingFile}
                maxFiles={GARAGE_CASHFLOW_MAX_FILES}
                disabled={ctl.saving}
              />
            )
          }
          caseSlot={
            <GarageVoucherCaseSplitList
              total={form.draft.amount}
              items={form.splits.items}
              onChange={form.splits.setItems}
              disabled={ctl.saving}
              error={
                form.splitError
                  ? ctl.t(
                      `v2.garageCaseVouchers.split.error.${form.splitError}`,
                    )
                  : null
              }
              renderCasePicker={(item, index) => (
                <GarageCashflowCasePicker
                  compact
                  value={
                    item.caseId
                      ? {
                          id: item.caseId,
                          caseCode: item.caseCode ?? item.caseId,
                          licensePlate: item.licensePlate ?? null,
                          customerName: null,
                        }
                      : null
                  }
                  onChange={(option) => form.pickCase(index, option)}
                  excludeIds={form.splits.items
                    .map((i) => i.caseId)
                    .filter((id): id is string => !!id)}
                  disabled={ctl.saving}
                />
              )}
            />
          }
          partnerSlot={
            <GarageCashflowPartnerField
              draft={form.draft}
              onDraftChange={form.setDraft}
              onQrChange={(patch) => form.setQr((q) => ({ ...q, ...patch }))}
              errors={form.errors}
              disabled={ctl.saving}
            />
          }
        />
      </div>
      <div hidden={!onTransfer} data-testid="garage-cashflow-tab-transfer">
        <GarageCashflowPaymentQr
          voucherType={form.draft.voucherType}
          amount={form.draft.amount}
          value={form.qr}
          onChange={ctl.saving ? undefined : form.changeQr}
          isNew={mode === Mode.CREATE}
          defaultContent={transferContent}
        />
      </div>
    </>
  );
}
