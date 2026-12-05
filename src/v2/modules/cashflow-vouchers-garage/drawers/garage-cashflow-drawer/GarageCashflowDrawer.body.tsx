import {
  buildCashflowTransferContent,
  CashflowAllocationList,
  CashflowVoucherInfo,
} from "@/v2/core/cashflow-vouchers";
import {
  formatGarageMoney,
  GarageCaseVoucherWarningBadge,
} from "@/v2/core/cases-garage";
import {
  DrawerSection,
  V2DrawerRowList,
} from "@/v2/shared/components/molecules";
import { V2AttachmentsPanel } from "@/v2/shared/components";
import { GARAGE_CASHFLOW_MAX_FILES, garageCashflowFilesApi } from "../../api";
import { GarageCashflowPaymentQr } from "../../components/garage-cashflow-payment-qr";
import { GarageCashflowDrawerEditBody } from "./GarageCashflowDrawer.edit";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";
import {
  GarageCashflowDrawerMode as Mode,
  GarageCashflowDrawerTab as Tab,
} from "./GarageCashflowDrawer.type";

/** Thân drawer phiếu: tạo/sửa (Thông tin / Chuyển khoản & QR), hoặc khi xem: Chi tiết / Chuyển khoản & QR / Trừ công nợ. */
export function GarageCashflowDrawerBody({
  ctl,
}: {
  ctl: GarageCashflowDrawerController;
}) {
  const { mode, record } = ctl;
  if (mode !== Mode.VIEW) return <GarageCashflowDrawerEditBody ctl={ctl} />;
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
  if (ctl.tab === Tab.TRANSFER)
    return (
      <GarageCashflowPaymentQr
        voucherType={record.voucherType}
        amount={record.amount}
        value={record}
        defaultContent={buildCashflowTransferContent({
          note: record.note,
          voucherCode: record.voucherCode,
          licensePlate: record.licensePlate,
        })}
      />
    );
  return (
    <>
      <CashflowVoucherInfo
        record={record}
        caseCode={ctl.caseCode}
        warningSlot={<GarageCaseVoucherWarningBadge codes={record.warnings} />}
      />
      {!!record.caseSplits?.length && (
        <DrawerSection title={ctl.t("v2.garageCaseVouchers.split.title")}>
          <div data-testid="garage-cashflow-case-splits">
            <V2DrawerRowList
              rows={record.caseSplits.map((s) => ({
                key: s.id,
                label: [s.caseCode ?? s.caseId, s.licensePlate]
                  .filter(Boolean)
                  .join(" · "),
                value: formatGarageMoney(s.amount),
              }))}
            />
          </div>
        </DrawerSection>
      )}
      <DrawerSection title={ctl.t("v2.garageCashflow.drawer.attachments")}>
        <V2AttachmentsPanel
          api={garageCashflowFilesApi(record.id)}
          maxFiles={GARAGE_CASHFLOW_MAX_FILES}
        />
      </DrawerSection>
    </>
  );
}
