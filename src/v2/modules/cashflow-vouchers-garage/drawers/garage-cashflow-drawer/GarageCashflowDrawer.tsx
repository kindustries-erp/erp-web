import * as React from "react";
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
import "../../garageCashflow.locale";
import { GarageCashflowDrawerBody } from "./GarageCashflowDrawer.body";
import { GarageCashflowTabLabel } from "./GarageCashflowDrawer.edit";
import { useGarageCashflowDrawer } from "./GarageCashflowDrawer.hook";
import {
  GarageCashflowDrawerMode as Mode,
  GarageCashflowDrawerTab as Tab,
  type GarageCashflowDrawerProps,
} from "./GarageCashflowDrawer.type";

/** Drawer phiếu thu chi garage: xem (Chi tiết / Chuyển khoản & QR / Trừ công nợ), tạo, sửa (Thông tin / Chuyển khoản & QR). */
export const GarageCashflowDrawer: React.FC<GarageCashflowDrawerProps> = (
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
  const transferTab = { key: Tab.TRANSFER, label: k("tabTransfer") };
  const tabs = viewing
    ? [
        { key: Tab.DETAIL, label: k("tabDetail") },
        transferTab,
        { key: Tab.ALLOCATIONS, label: k("tabAllocations") },
      ]
    : [
        {
          key: Tab.DETAIL,
          label: (
            <GarageCashflowTabLabel
              label={k("tabInfo")}
              hasError={ctl.hasFormErrors}
            />
          ),
        },
        transferTab,
      ];

  const body = <GarageCashflowDrawerBody ctl={ctl} />;

  return (
    <>
      <V2StandardDrawer
        id={`garage-cashflow-${record?.id ?? "new"}-${mode}`}
        open={!!props.state}
        onClose={props.onClose}
        confirmOnClose={ctl.dirty}
        title={title}
        size={V2DrawerSize.MD}
        mode={viewing ? V2DrawerMode.VIEW : V2DrawerMode.EDIT}
        layout={V2DrawerLayout.ONE_COLUMN}
        loading={ctl.loading}
        error={ctl.loadError ? k("loadError") : null}
        tabs={tabs}
        activeTabKey={ctl.tab}
        onTabChange={(key) => ctl.setTab(key as Tab)}
        onToggleEdit={
          canEdit
            ? () => props.onModeChange({ mode: Mode.EDIT, recordId: record.id })
            : undefined
        }
        actions={actions}
      >
        <div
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
    </>
  );
};
GarageCashflowDrawer.displayName = "GarageCashflowDrawer";
