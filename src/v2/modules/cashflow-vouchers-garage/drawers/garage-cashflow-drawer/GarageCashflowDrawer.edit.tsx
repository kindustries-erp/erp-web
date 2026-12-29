import { buildCashflowTransferContent } from "@/v2/core/cashflow-vouchers";
import {
  GarageCaseVoucherDrawerForm,
  GarageVoucherPartySection,
} from "@/v2/core/cases-garage";
import {
  V2PendingFilesField,
  V2SectionNav,
} from "@/v2/shared/components/molecules";
import { V2AttachmentsPanel } from "@/v2/shared/components";
import { GARAGE_CASHFLOW_MAX_FILES, garageCashflowFilesApi } from "../../api";
import { GarageCashflowPartnerField } from "../../components/garage-cashflow-partner-field";
import { GarageCashflowPaymentQr } from "../../components/garage-cashflow-payment-qr";
import { GarageCashflowStatementField } from "../../components/garage-cashflow-statement-field";
import { GarageCashflowStatementNotice } from "../../components/garage-cashflow-statement-notice";
import {
  GarageCashflowCases,
  GarageCashflowStatementCases,
} from "./GarageCashflowDrawer.cases";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";
import { STATEMENT_LOCKED_FIELDS } from "./GarageCashflowDrawer.statement";
import { GarageCashflowDrawerMode as Mode } from "./GarageCashflowDrawer.type";

/** Phần chung của hai cột: nháp, cách đổi, ô bị khóa. */
const formPropsOf = (ctl: GarageCashflowDrawerController) => ({
  context: ctl.form.context,
  draft: ctl.form.draft,
  onChange: ctl.form.setDraft,
  errors: ctl.form.errors,
  disabled: ctl.saving,
  lockType: ctl.mode === Mode.EDIT,
  lockedFields: ctl.statement && STATEMENT_LOCKED_FIELDS,
});

/** Cột trái khi tạo/sửa: thông tin phiếu, phiếu dịch vụ và khoản nợ, đính kèm, ghi chú. */
export function GarageCashflowDrawerEditBody({
  ctl,
  inlineNav = false,
}: {
  ctl: GarageCashflowDrawerController;
  inlineNav?: boolean;
}) {
  const { mode, record, statement } = ctl;
  return (
    <>
      {inlineNav && (
        <V2SectionNav
          items={ctl.nav.items}
          ariaLabel={ctl.t("v2.garageCashflow.drawer.sectionNav")}
        />
      )}
      {statement && <GarageCashflowStatementNotice source={statement} />}
      <GarageCaseVoucherDrawerForm
        {...formPropsOf(ctl)}
        submitError={ctl.submitError}
        allowExpected={mode === Mode.CREATE && !statement}
        amountHint={
          // Có số tiền rồi thì bỏ gợi ý để form vừa một màn hình.
          ctl.form.splits.first && !statement && !ctl.form.draft.amount
            ? ctl.t("v2.garageCaseVouchers.debtLines.amountAuto")
            : undefined
        }
        statementSlot={
          ctl.statementField.visible && (
            <GarageCashflowStatementField
              field={ctl.statementField}
              disabled={ctl.saving}
            />
          )
        }
        caseSlot={
          statement ? (
            <GarageCashflowStatementCases ctl={ctl} />
          ) : (
            <GarageCashflowCases ctl={ctl} />
          )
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
      />
    </>
  );
}

/** Cột phải khi tạo/sửa: bên trả, đối tượng, tài khoản và mã QR. */
export function GarageCashflowDrawerParty({
  ctl,
}: {
  ctl: GarageCashflowDrawerController;
}) {
  const { mode, record, form, statement } = ctl;
  return (
    <GarageVoucherPartySection
      {...formPropsOf(ctl)}
      partnerSlot={
        <GarageCashflowPartnerField
          draft={form.draft}
          onDraftChange={form.setDraft}
          onQrChange={(patch) => form.setQr((q) => ({ ...q, ...patch }))}
          errors={form.errors}
          disabled={ctl.saving}
        />
      }
      transferSlot={
        <GarageCashflowPaymentQr
          stacked
          voucherType={form.draft.voucherType}
          amount={form.draft.amount}
          value={form.qr}
          onChange={ctl.saving ? undefined : form.changeQr}
          isNew={mode === Mode.CREATE}
          defaultContent={buildCashflowTransferContent({
            note: form.draft.note,
            voucherCode: record?.voucherCode,
            licensePlate: form.draft.licensePlate,
          })}
          onlyAccountId={statement ? statement.bankAccountId : undefined}
        />
      }
    />
  );
}
