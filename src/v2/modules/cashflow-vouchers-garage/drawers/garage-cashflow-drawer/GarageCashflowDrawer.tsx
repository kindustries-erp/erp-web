import * as React from "react";
import { formatGarageMoney } from "@/v2/core/cases-garage";
import {
  CashflowDuplicateModal,
  cashflowVoucherCommands,
} from "@/v2/core/cashflow-vouchers";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
  type DrawerAction,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import {
  findV2ScrollParent,
  V2SectionNav,
  V2SectionNavVariant,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import "../../garageCashflow.locale";
import { GarageVoucherBalancesModal } from "../../components/garage-voucher-balances";
import { GarageCashflowDrawerBody } from "./GarageCashflowDrawer.body";
import { useGarageCashflowDrawer } from "./GarageCashflowDrawer.hook";
import { garageCashflowViewNavItems } from "./GarageCashflowDrawer.viewNav";
import {
  GarageCashflowDrawerMode as Mode,
  GarageCashflowDrawerTab as Tab,
  type GarageCashflowDrawerProps,
} from "./GarageCashflowDrawer.type";

/** Thân drawer: xem (tab Chi tiết / Trừ công nợ), tạo và sửa (một form có thanh mục lục). */
const GarageCashflowDrawerInner: React.FC<GarageCashflowDrawerProps> = (
  props,
) => {
  const ctl = useGarageCashflowDrawer(props);
  const { t, mode, record } = ctl;
  const viewing = mode === Mode.VIEW;
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.garageCashflow.drawer.${key}`, v);
  const code = record?.voucherCode;
  const title =
    mode === Mode.CREATE
      ? k("createTitle")
      : k(viewing ? "viewTitle" : "editTitle", { code: code ?? "" });
  const canEdit =
    viewing &&
    props.canUpdate &&
    !!record &&
    cashflowVoucherCommands(record.status).canEdit;

  const actions: DrawerAction[] = viewing
    ? []
    : [
        {
          label: k("close"),
          variant: "outline",
          onClick: ctl.requestClose,
          disabled: ctl.saving,
        },
        {
          label: k("save"),
          variant: "primary",
          loading: ctl.saving,
          onClick: () => void ctl.save(),
        },
      ];
  // Xem: tab Chi tiết | Trừ công nợ. Tạo/sửa: một form có thanh mục lục, không có tab.
  const tabs = viewing
    ? [
        { key: Tab.DETAIL, label: k("tabDetail") },
        { key: Tab.ALLOCATIONS, label: k("tabAllocations") },
      ]
    : [];

  // Desktop: mục lục nằm trên header cùng hàng title. Mobile: giữ mục lục dính đầu thân.
  const { isMobile } = useViewport();
  // Vùng cuộn của thân drawer, đọc khi cần (lúc mục lục mount, thân đã có trong DOM).
  const scrollRootRef = React.useMemo(
    () => ({
      get current() {
        return findV2ScrollParent(ctl.nav.bodyRef.current);
      },
    }),
    [ctl.nav.bodyRef],
  );
  const showHeaderNav =
    !isMobile &&
    !(viewing && ctl.tab === Tab.ALLOCATIONS) &&
    (!viewing || !!record);
  const headerNav = showHeaderNav ? (
    <V2SectionNav
      variant={V2SectionNavVariant.HEADER}
      items={viewing ? garageCashflowViewNavItems(ctl) : ctl.nav.items}
      ariaLabel={t("v2.garageCashflow.drawer.sectionNav")}
      scrollRootRef={scrollRootRef}
    />
  ) : undefined;

  const body = (
    <GarageCashflowDrawerBody
      ctl={ctl}
      inlineNav={isMobile}
      canUpdate={props.canUpdate}
    />
  );

  return (
    <>
      <V2StandardDrawer
        id={`garage-cashflow-${record?.id ?? "new"}-${mode}`}
        open={!!props.state}
        onClose={props.onClose}
        confirmOnClose={ctl.dirty}
        confirmOnCancelEdit={mode === Mode.EDIT && !!record && ctl.dirty}
        title={title}
        miniView={
          record?.id
            ? {
                docType: "cashflow_voucher",
                recordId: record.id,
                title: record.voucherCode,
                subtitle: record.partnerName ?? undefined,
                statusLabel: record.status,
              }
            : undefined
        }
        size={V2DrawerSize.MD}
        mode={viewing ? V2DrawerMode.VIEW : V2DrawerMode.EDIT}
        layout={V2DrawerLayout.ONE_COLUMN}
        loading={ctl.loading}
        error={ctl.loadError ? k("loadError") : null}
        headerNav={headerNav}
        tabs={tabs}
        activeTabKey={ctl.tab}
        onTabChange={(key) => ctl.setTab(key as Tab)}
        onToggleEdit={
          canEdit
            ? () => props.onModeChange({ mode: Mode.EDIT, recordId: record.id })
            : undefined
        }
        onCancelEdit={
          mode === Mode.EDIT && record
            ? () => props.onModeChange({ mode: Mode.VIEW, recordId: record.id })
            : undefined
        }
        actions={actions}
      >
        <div
          ref={ctl.nav.bodyRef}
          className="flex flex-col gap-3"
          data-testid="garage-cashflow-drawer"
        >
          {body}
        </div>
      </V2StandardDrawer>
      <CashflowDuplicateModal
        result={ctl.duplicates}
        saving={ctl.saving}
        onSaveAnyway={() => void ctl.saveAnyway()}
        onBack={ctl.closeDuplicates}
      />
      <GarageVoucherBalancesModal
        result={ctl.savedBalances}
        onClose={ctl.closeBalances}
      />
      <V2ConfirmModal
        open={ctl.showDiscardConfirm}
        onOpenChange={(v) => !v && ctl.cancelDiscard()}
        title={t("v2.drawer.closeConfirmTitle", "Xác nhận đóng biểu mẫu")}
        message={t(
          "v2.drawer.closeConfirmDesc",
          "Biểu mẫu đang ở chế độ chỉnh sửa. Bạn có chắc chắn muốn đóng và hủy các thay đổi chưa lưu?",
        )}
        confirmLabel={t("v2.drawer.closeWithoutSaving", "Đóng không lưu")}
        cancelLabel={t("v2.drawer.continueEdit", "Tiếp tục chỉnh sửa")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={ctl.confirmDiscard}
        onCancel={ctl.cancelDiscard}
      />
      <V2ConfirmModal
        open={!!ctl.underAllocConfirm}
        onOpenChange={(v) => !v && ctl.cancelUnderAlloc()}
        title={t("v2.garageCaseVouchers.split.underConfirmTitle")}
        message={
          ctl.underAllocConfirm
            ? t("v2.garageCaseVouchers.split.underConfirmMessage", {
                total: formatGarageMoney(ctl.underAllocConfirm.total),
                allocated: formatGarageMoney(ctl.underAllocConfirm.allocated),
                remaining: formatGarageMoney(ctl.underAllocConfirm.remaining),
              })
            : ""
        }
        confirmLabel={t("v2.garageCaseVouchers.split.underConfirmAction")}
        cancelLabel={t("v2.garageCaseVouchers.split.underConfirmCancel")}
        variant="warning"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => void ctl.confirmUnderAlloc()}
        onCancel={ctl.cancelUnderAlloc}
      />
    </>
  );
};
GarageCashflowDrawerInner.displayName = "GarageCashflowDrawerInner";

/**
 * Drawer phiếu thu chi garage. Page luôn mount drawer (state = null khi đóng), nên mỗi lần mở
 * mount lại thân bằng `key` mới để form, dòng chia, tệp chờ và lỗi của lần trước không còn sót.
 */
export const GarageCashflowDrawer: React.FC<GarageCashflowDrawerProps> = (
  props,
) => {
  const open = !!props.state;
  const [session, setSession] = React.useState(0);
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSession((n) => n + 1);
  }
  return <GarageCashflowDrawerInner key={session} {...props} />;
};
GarageCashflowDrawer.displayName = "GarageCashflowDrawer";
