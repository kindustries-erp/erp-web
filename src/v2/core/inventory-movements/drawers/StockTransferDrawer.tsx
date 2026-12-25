import {
  V2DrawerLayout,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components";
import { StockVoucherStatusBadge } from "../components/molecules/stock-voucher-badges";
import { StockTransferForm } from "../components/organisms/stock-transfer-form";
import { buildStockTransferActions } from "./StockTransferDrawer.actions";
import { StockTransferConfirmModal } from "./StockTransferDrawer.confirm";
import {
  useStockTransferDrawer,
  type StockTransferDrawerProps,
} from "./StockTransferDrawer.hook";
import "../stockWarehouse.locale";

/** Drawer phiếu điều chuyển kho: tạo, sửa nháp, ghi sổ hoặc gửi và nhận, hủy, xóa nháp */
export function StockTransferDrawer(props: StockTransferDrawerProps) {
  const { config, id, onClose } = props;
  const state = useStockTransferDrawer(props);
  const { t, detail } = state;
  return (
    <>
      <V2StandardDrawer
        id={`stockTransfer-${id ?? "new"}`}
        open
        onClose={onClose}
        mode={state.viewing ? "view" : "edit"}
        onToggleEdit={
          state.viewing && state.canEdit ? state.startEdit : undefined
        }
        onCancelEdit={
          !state.creating && !state.viewing ? state.cancelEdit : undefined
        }
        title={
          detail?.voucherNo ??
          t("v2.stockTransfers.createTitle", "Phiếu điều chuyển mới")
        }
        titleExtra={
          detail ? <StockVoucherStatusBadge status={detail.status} /> : null
        }
        layout={V2DrawerLayout.ONE_COLUMN}
        enableFullscreen
        size={V2DrawerSize.LG}
        loading={state.loading}
        confirmOnClose={state.dirty && !state.viewing}
        actions={buildStockTransferActions(state, onClose)}
      >
        <StockTransferForm
          form={state.form}
          viewing={state.viewing}
          t={t}
          onChange={state.change}
          error={state.error}
          detail={detail}
          warehouseApi={config.warehouses.api}
          keys={config.keys}
        />
      </V2StandardDrawer>
      <StockTransferConfirmModal state={state} />
    </>
  );
}
