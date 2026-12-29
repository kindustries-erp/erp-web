import { Landmark, Paperclip, Wrench } from "lucide-react";
import {
  activeAllocationTotal,
  buildCashflowTransferContent,
  CashflowAllocationList,
  CashflowAmountSection,
  CashflowVoucherDetailPane,
  CashflowVoucherInfo,
} from "@/v2/core/cashflow-vouchers";
import {
  formatGarageMoney,
  GarageCaseVoucherWarningBadge,
} from "@/v2/core/cases-garage";
import { V2AttachmentsPanel, V2Text } from "@/v2/shared/components";
import {
  DrawerSection,
  V2DrawerRowList,
} from "@/v2/shared/components/molecules";
import {
  GARAGE_CASHFLOW_MAX_FILES,
  garageCashflowFilesApi,
  type GarageCashflowRow,
} from "../../api";
import { useGarageCashflowContentFormatter } from "../../components/garage-cashflow-content";
import { GarageCashflowPaymentQr } from "../../components/garage-cashflow-payment-qr";
import { GarageCashflowStatementLink } from "../../components/garage-cashflow-statement-link";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";
import { GarageCashflowDrawerTab as Tab } from "./GarageCashflowDrawer.type";

interface ViewProps {
  ctl: GarageCashflowDrawerController;
  record: GarageCashflowRow;
}

/** Phần Khác của phiếu: theo từng phiếu dịch vụ, và phần không thuộc phiếu nào (phiếu cũ không có dòng chia thì không tính). */
const otherOf = (record: GarageCashflowRow) => {
  const splits = record.caseSplits ?? [];
  const cases = splits.reduce((sum, s) => sum + (s.otherAmount ?? 0), 0);
  const main = splits.reduce((sum, s) => sum + s.amount, 0);
  const general = splits.length ? Math.max(0, record.amount - main - cases) : 0;
  return { general, total: general + cases };
};

/** Phiếu dịch vụ, phần Khác, rồi các khoản nợ đã trừ. */
function CasesTab({ ctl, record }: ViewProps) {
  const { t } = ctl;
  const splits = record.caseSplits ?? [];
  const other = otherOf(record).general;
  const rows = splits.flatMap((s) => {
    const name = [s.caseCode ?? s.caseId, s.licensePlate]
      .filter(Boolean)
      .join(" · ");
    const caseOther = s.otherAmount ?? 0;
    return [
      { key: s.id, label: name, value: formatGarageMoney(s.amount) },
      {
        key: `${s.id}-other`,
        label: t("v2.garageCashflow.drawer.caseOtherRow", {
          name,
          note: s.otherNote ?? "—",
        }),
        value: formatGarageMoney(caseOther),
        hidden: caseOther <= 0,
      },
    ].filter((row) => !row.hidden && (row.key !== s.id || s.amount > 0));
  });
  // Phiếu cũ gắn trọn vào một phiếu dịch vụ, không có dòng chia.
  if (!rows.length && record.caseId)
    rows.push({
      key: record.caseId,
      label: [ctl.caseCode, record.licensePlate].filter(Boolean).join(" · "),
      value: formatGarageMoney(record.amount),
    });
  if (other > 0)
    rows.push({
      key: "other",
      label: record.otherNote
        ? t("v2.garageCashflow.drawer.otherRow", { note: record.otherNote })
        : t("v2.garageCashflow.drawer.other"),
      value: formatGarageMoney(other),
    });
  return (
    <div className="flex flex-col gap-3">
      {!!rows.length && (
        <div data-testid="garage-cashflow-case-splits">
          <V2DrawerRowList rows={rows} />
        </div>
      )}
      <V2Text variant="label">{t("v2.garageCashflow.drawer.settled")}</V2Text>
      <CashflowAllocationList
        rows={ctl.allocations.data}
        loading={ctl.allocations.isLoading}
        error={ctl.allocations.isError}
        hasCase={!!record.caseId}
      />
    </div>
  );
}

/** Cột trái khi xem phiếu: thông tin, rồi tab con Phiếu DV & công nợ, Sao kê, Đính kèm. */
export function GarageCashflowDrawerView({
  ctl,
  record,
  canUpdate,
}: ViewProps & { canUpdate: boolean }) {
  const { t } = ctl;
  const formatContent = useGarageCashflowContentFormatter();
  const splits = record.caseSplits ?? [];
  return (
    <CashflowVoucherDetailPane
      info={
        <CashflowVoucherInfo
          record={record}
          licensePlate={splits.length ? null : record.licensePlate}
          formatContent={formatContent}
          warningSlot={
            <GarageCaseVoucherWarningBadge codes={record.warnings} />
          }
        />
      }
      activeKey={ctl.tab}
      onTabChange={(key) => ctl.setTab(key as Tab)}
      tabs={[
        {
          key: Tab.ALLOCATIONS,
          label: t("v2.garageCashflow.drawer.tabCases"),
          icon: Wrench,
          badgeCount: splits.length,
          content: <CasesTab ctl={ctl} record={record} />,
        },
        {
          key: Tab.STATEMENT,
          label: t("v2.garageCashflow.drawer.tabStatement"),
          icon: Landmark,
          badgeCount: record.cashflowManagementId ? 1 : 0,
          content: (
            <GarageCashflowStatementLink
              voucher={record}
              canUpdate={canUpdate}
            />
          ),
        },
        {
          key: Tab.ATTACHMENTS,
          label: t("v2.garageCashflow.drawer.attachments"),
          icon: Paperclip,
          badgeCount: ctl.nav.attachmentCount,
          content: (
            <V2AttachmentsPanel
              api={garageCashflowFilesApi(record.id)}
              maxFiles={GARAGE_CASHFLOW_MAX_FILES}
            />
          ),
        },
      ]}
    />
  );
}

/** Cột phải khi xem phiếu: số tiền, đối tượng và chuyển khoản, ghi chú. */
export function GarageCashflowDrawerViewSide({ ctl, record }: ViewProps) {
  const { t } = ctl;
  const other = otherOf(record).total;
  const isReceipt = record.voucherType === "RECEIPT";
  return (
    <div className="flex flex-col gap-3">
      <CashflowAmountSection
        figures={[
          {
            key: "settled",
            label: t("v2.garageCashflow.drawer.settled"),
            value: activeAllocationTotal(ctl.allocations.data ?? []),
          },
          {
            key: "other",
            label: t("v2.garageCashflow.drawer.other"),
            value: other,
          },
        ]}
      />
      <DrawerSection
        title={t("v2.garageCashflow.drawer.party")}
        sectionKey="transfer"
        className="mb-0"
      >
        <div className="flex flex-col gap-3">
          <V2DrawerRowList
            rows={[
              ...(isReceipt && record.payerType
                ? [
                    {
                      key: "payer",
                      label: t("v2.garageCaseVouchers.form.payer"),
                      value: t(
                        `v2.garageCaseVouchers.payer.${record.payerType}`,
                        record.payerType,
                      ),
                    },
                  ]
                : []),
              {
                key: "partner",
                label: t("v2.garageCaseVouchers.form.partnerName"),
                value: record.partnerName || "—",
              },
            ]}
          />
          <GarageCashflowPaymentQr
            stacked
            voucherType={record.voucherType}
            amount={record.amount}
            value={record}
            defaultContent={buildCashflowTransferContent({
              note: record.note,
              voucherCode: record.voucherCode,
              licensePlate: record.licensePlate,
            })}
          />
        </div>
      </DrawerSection>
      <DrawerSection
        title={t("v2.garageCaseVouchers.form.section.note")}
        className="mb-0"
      >
        <V2Text
          color={record.note ? "default" : "muted"}
          className="whitespace-pre-wrap break-words"
        >
          {record.note || t("v2.garageCashflow.drawer.noNote")}
        </V2Text>
      </DrawerSection>
    </div>
  );
}
