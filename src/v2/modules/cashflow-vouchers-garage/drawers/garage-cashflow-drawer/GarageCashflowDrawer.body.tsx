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
  V2SectionNav,
  V2SectionStatus,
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

/** Thân drawer phiếu: tạo/sửa (một form có mục lục), hoặc khi xem: tab Chi tiết (có mục lục) / Trừ công nợ. */
export function GarageCashflowDrawerBody({
  ctl,
}: {
  ctl: GarageCashflowDrawerController;
}) {
  const { mode, record, t } = ctl;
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
  const label = (key: string) => t(`v2.garageCaseVouchers.form.section.${key}`);
  const short = (key: string) =>
    t(`v2.garageCaseVouchers.form.sectionShort.${key}`);
  const splits = record.caseSplits ?? [];
  // Xem phiếu đã lưu: chỉ "đã có" hoặc "chưa có" (phiếu không có QR hoặc tệp).
  const done = (has: boolean) =>
    has ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY;
  const nav = [
    {
      key: "info",
      label: label("info"),
      shortLabel: short("info"),
      status: done(true),
    },
    ...(splits.length
      ? [
          {
            key: "splits",
            label: t("v2.garageCaseVouchers.split.title"),
            shortLabel: short("splits"),
            status: done(true),
          },
        ]
      : []),
    {
      key: "transfer",
      label: label("transfer"),
      shortLabel: short("transfer"),
      status: done(!!(record.qrAccountNumber || record.qrCompanyAccountId)),
    },
    {
      key: "attachments",
      label: label("attachments"),
      shortLabel: short("attachments"),
      status: done(ctl.nav.attachmentCount > 0),
    },
  ];
  return (
    <>
      <V2SectionNav
        items={nav}
        ariaLabel={t("v2.garageCashflow.drawer.sectionNav")}
      />
      <DrawerSection title={label("info")} sectionKey="info">
        <CashflowVoucherInfo
          record={record}
          caseCode={ctl.caseCode}
          warningSlot={
            <GarageCaseVoucherWarningBadge codes={record.warnings} />
          }
        />
      </DrawerSection>
      {!!splits.length && (
        <DrawerSection title={nav[1].label} sectionKey="splits">
          <div data-testid="garage-cashflow-case-splits">
            <V2DrawerRowList
              rows={splits.map((s) => ({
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
      <DrawerSection title={label("transfer")} sectionKey="transfer">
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
      </DrawerSection>
      <DrawerSection title={label("attachments")} sectionKey="attachments">
        <V2AttachmentsPanel
          api={garageCashflowFilesApi(record.id)}
          maxFiles={GARAGE_CASHFLOW_MAX_FILES}
        />
      </DrawerSection>
    </>
  );
}
