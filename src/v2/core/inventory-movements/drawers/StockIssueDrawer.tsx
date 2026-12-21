import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2ConfirmModal,
  V2DrawerSize,
  V2StandardDrawer,
  V2Text,
  V2Textarea,
} from "@/v2/shared/components";
import { StockVoucherStatusBadge } from "../components/molecules/stock-voucher-badges";
import { StockIssueForm } from "../components/organisms/stock-issue-form";
import { buildStockIssueActions } from "./StockIssueDrawer.actions";
import {
  useStockIssueDrawer,
  type StockIssueDrawerProps,
} from "./StockIssueDrawer.hook";

const K = "v2.inventoryMovements.issue";

/** Drawer phiếu xuất kho: tạo, sửa nháp, ghi sổ, hủy và xóa nháp. Phiếu sinh từ phiếu dịch vụ chỉ xem và ghi sổ */
export function StockIssueDrawer(props: StockIssueDrawerProps) {
  const state = useStockIssueDrawer(props);
  const { t, detail, confirm } = state;
  const cancelling = confirm === "cancel";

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
        size={V2DrawerSize.XL}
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
          />
        </div>
      </V2StandardDrawer>
      <V2ConfirmModal
        open={confirm !== null}
        title={
          cancelling
            ? t(`${K}.confirm.cancelTitle`, "Hủy phiếu xuất kho?")
            : t(`${K}.confirm.deleteTitle`, "Xóa phiếu nháp?")
        }
        message={
          cancelling ? (
            <div className="space-y-2">
              <V2Text>
                {t(
                  `${K}.confirm.cancelMessage`,
                  "Hàng đã xuất sẽ được nhập lại kho. Thao tác này không hoàn tác được.",
                )}
              </V2Text>
              <V2Textarea
                aria-label={t(`${K}.confirm.cancelReason`, "Lý do hủy")}
                placeholder={t(`${K}.confirm.cancelReason`, "Lý do hủy")}
                value={state.reason}
                onChange={(e) => state.setReason(e.target.value)}
              />
            </div>
          ) : (
            t(
              `${K}.confirm.deleteMessage`,
              "Phiếu nháp sẽ bị xóa khỏi danh sách.",
            )
          )
        }
        confirmLabel={
          cancelling
            ? t(`${K}.actions.cancel`, "Hủy phiếu")
            : t(`${K}.actions.delete`, "Xóa nháp")
        }
        cancelLabel={t("v2.common.close", "Đóng")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={state.runConfirm}
        onCancel={state.closeConfirm}
        onOpenChange={(next) => !next && state.closeConfirm()}
      />
    </>
  );
}
