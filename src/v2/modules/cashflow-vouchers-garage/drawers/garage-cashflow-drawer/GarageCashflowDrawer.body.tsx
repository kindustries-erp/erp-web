import {
  buildCashflowTransferContent,
  CashflowAllocationList,
  CashflowVoucherInfo,
} from "@/v2/core/cashflow-vouchers";
import {
  GarageCaseVoucherForm,
  GarageCaseVoucherWarningBadge,
} from "@/v2/core/cases-garage";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { GarageCashflowPartnerField } from "../../components/garage-cashflow-partner-field";
import { GarageCashflowPaymentQr } from "../../components/garage-cashflow-payment-qr";
import { GarageCashflowCasePicker } from "../garage-cashflow-case-picker";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";
import {
  GarageCashflowDrawerMode as Mode,
  GarageCashflowDrawerTab as Tab,
} from "./GarageCashflowDrawer.type";

/** Thân drawer phiếu: form tạo/sửa (có nhóm Chuyển khoản & QR), hoặc Chi tiết / Trừ công nợ khi xem. */
export function GarageCashflowDrawerBody({
  ctl,
}: {
  ctl: GarageCashflowDrawerController;
}) {
  const { t, mode, record, form } = ctl;
  const viewing = mode === Mode.VIEW;
  const transferContent = buildCashflowTransferContent({
    note: viewing ? record?.note : form.draft.note,
    voucherCode: record?.voucherCode,
    licensePlate: viewing ? record?.licensePlate : form.draft.licensePlate,
  });

  if (!viewing)
    return (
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
        caseSlot={
          <GarageCashflowCasePicker
            value={form.picked}
            onChange={form.pickCase}
            disabled={ctl.saving}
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
        paymentSlot={
          <GarageCashflowPaymentQr
            voucherType={form.draft.voucherType}
            amount={form.draft.amount}
            value={form.qr}
            onChange={ctl.saving ? undefined : form.changeQr}
            isNew={mode === Mode.CREATE}
            defaultContent={transferContent}
          />
        }
      />
    );
  if (!record) return null;
  if (ctl.tab === Tab.ALLOCATIONS)
    return (
      <CashflowAllocationList
        rows={ctl.allocations.data}
        loading={ctl.allocations.isLoading}
        error={ctl.allocations.isError}
        hasCase={!!record.caseId}
      />
    );
  return (
    <>
      <CashflowVoucherInfo
        record={record}
        caseCode={ctl.caseCode}
        warningSlot={<GarageCaseVoucherWarningBadge codes={record.warnings} />}
      />
      <DrawerSection
        title={t("v2.garageCashflow.drawer.transferSection")}
        collapsible
      >
        <GarageCashflowPaymentQr
          voucherType={record.voucherType}
          amount={record.amount}
          value={record}
          defaultContent={transferContent}
        />
      </DrawerSection>
    </>
  );
}
