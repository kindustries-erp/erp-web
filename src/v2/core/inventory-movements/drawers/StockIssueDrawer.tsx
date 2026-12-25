import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2DrawerLayout,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components";
import { StockVoucherStatusBadge } from "../components/molecules/stock-voucher-badges";
import {
  StockIssueForm,
  StockIssueWarehouseField,
} from "../components/organisms/stock-issue-form";
import { buildStockIssueActions } from "./StockIssueDrawer.actions";
import { StockIssueConfirmModal } from "./StockIssueDrawer.confirm";
import {
  useStockIssueDrawer,
  type StockIssueDrawerProps,
} from "./StockIssueDrawer.hook";

const K = "v2.inventoryMovements.issue";

/** Drawer phiếu xuất kho: tạo, sửa nháp, ghi sổ, hủy và xóa nháp. Phiếu sinh từ phiếu dịch vụ chỉ xem và ghi sổ */
export function StockIssueDrawer(props: StockIssueDrawerProps) {
  const state = useStockIssueDrawer(props);
  const { t, detail } = state;

  return (
    <>
      <V2StandardDrawer
        id={`stockIssue-${props.id ?? "new"}`}
        open
        onClose={props.onClose}
        mode={state.viewing ? "view" : "edit"}
        onToggleEdit={
          state.viewing && state.canEdit ? state.startEdit : undefined
        }
        onCancelEdit={
          !state.creating && !state.viewing ? state.cancelEdit : undefined
        }
        title={detail?.voucherNo ?? t(`${K}.createTitle`, "Phiếu xuất kho mới")}
        titleExtra={
          detail ? <StockVoucherStatusBadge status={detail.status} /> : null
        }
        layout={V2DrawerLayout.ONE_COLUMN}
        enableFullscreen
        size={V2DrawerSize.LG}
        loading={state.loading}
        confirmOnClose={state.dirty && !state.viewing}
        actions={buildStockIssueActions(state, props.onClose)}
      >
        <div className="space-y-4">
          {state.fromSource && detail?.status === "DRAFT" && (
            <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
              {t(
                `${K}.sourceLocked`,
                "Phiếu sinh từ phiếu dịch vụ, dòng hàng sửa ở phiếu dịch vụ",
              )}
            </V2AlertBanner>
          )}
          <StockIssueForm
            form={state.form}
            viewing={state.viewing}
            t={t}
            onChange={state.change}
            error={state.error}
            voucherNo={detail?.voucherNo}
            sourceCode={detail?.sourceCode}
            pendingReason={
              detail?.status === "DRAFT" ? detail.pendingReason : null
            }
            pendingItemCodes={detail?.pendingItemCodes}
            warehouseField={
              props.config.warehouses && (
                <StockIssueWarehouseField
                  warehouses={props.config.warehouses}
                  keys={props.config.keys}
                  t={t}
                  value={state.form.warehouseId ?? ""}
                  viewing={state.viewing && !state.choosingWarehouse}
                  onRequestChange={
                    state.canSetWarehouse && !state.busy
                      ? state.chooseWarehouse
                      : undefined
                  }
                  disabled={state.busy}
                  branchId={state.fromSource ? detail?.branchId : undefined}
                  onChange={state.pickWarehouse}
                />
              )
            }
          />
        </div>
      </V2StandardDrawer>
      <StockIssueConfirmModal state={state} />
    </>
  );
}
