import { buildCashflowTransferContent } from "@/v2/core/cashflow-vouchers";
import {
  GarageCaseVoucherForm,
  GarageVoucherCaseSplitList,
} from "@/v2/core/cases-garage";
import {
  V2PendingFilesField,
  V2SectionNav,
} from "@/v2/shared/components/molecules";
import { V2AttachmentsPanel } from "@/v2/shared/components";
import { GARAGE_CASHFLOW_MAX_FILES, garageCashflowFilesApi } from "../../api";
import { GarageCashflowPartnerField } from "../../components/garage-cashflow-partner-field";
import { GarageCashflowPaymentQr } from "../../components/garage-cashflow-payment-qr";
import { GarageCashflowStatementNotice } from "../../components/garage-cashflow-statement-notice";
import { GarageCashflowCasePicker } from "../garage-cashflow-case-picker";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";
import { GARAGE_CASHFLOW_PARTNER_PLACEMENT } from "./GarageCashflowDrawer.nav.hook";
import { STATEMENT_LOCKED_FIELDS } from "./GarageCashflowDrawer.statement";
import { GarageCashflowDrawerMode as Mode } from "./GarageCashflowDrawer.type";

/**
 * Thân drawer khi tạo/sửa: một form 4 cột, Chuyển khoản & QR là một nhóm trong form,
 * thanh mục lục dính ở đầu để cuộn tới từng nhóm.
 */
export function GarageCashflowDrawerEditBody({
  ctl,
  inlineNav = false,
}: {
  ctl: GarageCashflowDrawerController;
  inlineNav?: boolean;
}) {
  const { mode, record, form, statement } = ctl;
  const transferContent = buildCashflowTransferContent({
    note: form.draft.note,
    voucherCode: record?.voucherCode,
    licensePlate: form.draft.licensePlate,
  });

  return (
    <>
      {inlineNav && (
        <V2SectionNav
          items={ctl.nav.items}
          ariaLabel={ctl.t("v2.garageCashflow.drawer.sectionNav")}
        />
      )}
      {statement && <GarageCashflowStatementNotice source={statement} />}
      <GarageCaseVoucherForm
        context={form.context}
        draft={form.draft}
        onChange={form.setDraft}
        errors={form.errors}
        submitError={ctl.submitError}
        disabled={ctl.saving}
        lockType={mode === Mode.EDIT}
        lockedFields={statement && STATEMENT_LOCKED_FIELDS}
        allowExpected={mode === Mode.CREATE && !statement}
        columns={4}
        partnerPlacement={GARAGE_CASHFLOW_PARTNER_PLACEMENT}
        transferSlot={
          <GarageCashflowPaymentQr
            voucherType={form.draft.voucherType}
            amount={form.draft.amount}
            value={form.qr}
            onChange={ctl.saving ? undefined : form.changeQr}
            isNew={mode === Mode.CREATE}
            defaultContent={transferContent}
            onlyAccountId={statement ? statement.bankAccountId : undefined}
          />
        }
        attachmentSlot={
          record ? (
            <V2AttachmentsPanel
              api={garageCashflowFilesApi(record.id)}
              canEdit={!ctl.saving}
              compactUpload
              maxFiles={GARAGE_CASHFLOW_MAX_FILES}
            />
          ) : (
            <V2PendingFilesField
              files={ctl.pendingFiles}
              compact
              onAdd={ctl.addPendingFiles}
              onRemove={ctl.removePendingFile}
              maxFiles={GARAGE_CASHFLOW_MAX_FILES}
              disabled={ctl.saving}
            />
          )
        }
        caseSlot={<GarageCashflowCaseSplitField ctl={ctl} />}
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
    </>
  );
}

/** Danh sách phiếu DV cấn trừ (đầu nhóm "Đối tượng và xe"). */
function GarageCashflowCaseSplitField({
  ctl,
}: {
  ctl: GarageCashflowDrawerController;
}) {
  const { form } = ctl;
  return (
    <GarageVoucherCaseSplitList
      total={form.draft.amount}
      items={form.splits.items}
      onChange={form.splits.setItems}
      voucherType={form.draft.voucherType}
      disabled={ctl.saving}
      error={
        form.splitError
          ? ctl.t(`v2.garageCaseVouchers.split.error.${form.splitError}`)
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
          defaultSearch={index === 0 ? form.draft.licensePlate : undefined}
          excludeIds={form.splits.items
            .map((i) => i.caseId)
            .filter((id): id is string => !!id)}
          disabled={ctl.saving}
        />
      )}
    />
  );
}
