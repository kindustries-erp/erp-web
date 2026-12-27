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
} from "@/v2/shared/components/molecules";
import { V2AttachmentsPanel } from "@/v2/shared/components";
import { GARAGE_CASHFLOW_MAX_FILES, garageCashflowFilesApi } from "../../api";
import { useGarageCashflowContentFormatter } from "../../components/garage-cashflow-content";
import { GarageCashflowPaymentQr } from "../../components/garage-cashflow-payment-qr";
import { GarageCashflowStatementLink } from "../../components/garage-cashflow-statement-link";
import { GarageCashflowDrawerEditBody } from "./GarageCashflowDrawer.edit";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";
import { garageCashflowViewNavItems } from "./GarageCashflowDrawer.viewNav";
import {
  GarageCashflowDrawerMode as Mode,
  GarageCashflowDrawerTab as Tab,
} from "./GarageCashflowDrawer.type";

/** Thân drawer phiếu: tạo/sửa (một form có mục lục), hoặc khi xem: tab Chi tiết (có mục lục) / Trừ công nợ. */
export function GarageCashflowDrawerBody({
  ctl,
  inlineNav = false,
  canUpdate = false,
}: {
  ctl: GarageCashflowDrawerController;
  /** Mục lục nằm trong thân (mobile). Desktop đưa mục lục lên header nên không render ở đây. */
  inlineNav?: boolean;
  /** Được gắn, gỡ sao kê khi xem phiếu. */
  canUpdate?: boolean;
}) {
  const { mode, record, t } = ctl;
  const formatContent = useGarageCashflowContentFormatter();
  if (mode !== Mode.VIEW)
    return <GarageCashflowDrawerEditBody ctl={ctl} inlineNav={inlineNav} />;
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
  const splits = record.caseSplits ?? [];
  const nav = garageCashflowViewNavItems(ctl);
  return (
    <>
      {inlineNav && (
        <V2SectionNav
          items={nav}
          ariaLabel={t("v2.garageCashflow.drawer.sectionNav")}
        />
      )}
      <DrawerSection title={label("info")} sectionKey="info">
        <CashflowVoucherInfo
          record={record}
          caseCode={ctl.caseCode}
          formatContent={formatContent}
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
      <GarageCashflowStatementLink voucher={record} canUpdate={canUpdate} />
      <DrawerSection title={label("attachments")} sectionKey="attachments">
        <V2AttachmentsPanel
          api={garageCashflowFilesApi(record.id)}
          maxFiles={GARAGE_CASHFLOW_MAX_FILES}
        />
      </DrawerSection>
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
    </>
  );
}
