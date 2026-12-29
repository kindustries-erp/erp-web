import * as React from "react";
import { ArrowLeftRight, Boxes, PackageMinus, Plus } from "lucide-react";
import {
  V2ConfirmModal,
  V2Dropdown,
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
  V2SplitButton,
} from "@/v2/shared/components";
import type { V2ModuleTab } from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { LineItemCodeFieldProvider } from "@/v2/shared/context/LineItemCodeFieldContext";
import { GarageItemCodeField } from "@/v2/modules/items-garage";
import { GoodsReceiptDrawer } from "@/v2/core/goods-receipts";
import { useStockVoucherStatsQuery } from "@/v2/core/inventory-movements";
import type { StockVoucherRow } from "@/v2/core/inventory-movements";
import { useProcurementWorkflowMenu } from "@/v2/core/procurement";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import { garageGoodsReceiptsConfig } from "../purchase-receipts/garageGoodsReceipts.config";
import { inventoryMovementsGarageConfig as config } from "../inventoryMovementsGarage.config";
import { GarageStockVoucherDrawer } from "./GarageStockVouchersPage.detail";
import { useGarageStockVouchersPage } from "./GarageStockVouchersPage.hook";
import { buildGarageVoucherTabs } from "./GarageStockVouchersPage.tabs";
import "../inventoryMovementsGarage.locale";

function GarageStockVouchersContent() {
  const state = useGarageStockVouchersPage();
  const { t, receipt } = state;
  const workflow = useProcurementWorkflowMenu("dev");
  const voucherStats = useStockVoucherStatsQuery({
    api: config.api,
    keys: config.keys,
  });

  const refreshStats = useV2InvalidateQueries(config.keys.counts("vouchers"));

  const tabs = React.useMemo<V2ModuleTab<StockVoucherRow>[]>(
    () => buildGarageVoucherTabs(state, voucherStats),
    [state, voucherStats],
  );

  return (
    <V2ModulePage<StockVoucherRow>
      title={t("v2.garageStockVouchers.title", "Chứng từ kho Garage")}
      description={t(
        "v2.garageStockVouchers.description",
        "Theo dõi phiếu nhập, xuất và điều chỉnh kho của garage",
      )}
      icon={<Boxes className="h-4 w-4" />}
      tabs={tabs}
      onRefresh={refreshStats}
      tabVariant={V2ModulePageTabVariant.HEADER}
      actions={
        <V2SplitButton
          label={
            receipt.canCreate
              ? t("v2.garageStockVouchers.create", "Nhập mua hàng")
              : workflow.actionsLabel
          }
          icon={receipt.canCreate ? <Plus className="h-4 w-4" /> : undefined}
          onClick={
            receipt.canCreate ? () => receipt.open(null, "edit") : undefined
          }
          renderMenu={(trigger) => (
            <V2Dropdown
              groups={[
                {
                  items: [
                    ...(state.canCreateIssue
                      ? [
                          {
                            label: t(
                              "v2.inventoryMovements.issue.create",
                              "Xuất kho",
                            ),
                            icon: <PackageMinus className="h-3.5 w-3.5" />,
                            onClick: state.createIssue,
                          },
                        ]
                      : []),
                    ...(state.canCreateTransfer
                      ? [
                          {
                            label: t(
                              "v2.stockTransfers.create",
                              "Điều chuyển kho",
                            ),
                            icon: <ArrowLeftRight className="h-3.5 w-3.5" />,
                            onClick: state.createTransfer,
                          },
                        ]
                      : []),
                    workflow.item,
                  ],
                },
              ]}
              trigger={trigger}
              align="end"
            />
          )}
        />
      }
      overlays={
        <LineItemCodeFieldProvider value={GarageItemCodeField}>
          {workflow.drawer}
          {receipt.renderDrawers((slotReceipt, slot) => (
            <GoodsReceiptDrawer
              config={garageGoodsReceiptsConfig}
              open
              recordId={slotReceipt.id}
              mode={slotReceipt.mode}
              prefill={slotReceipt.prefill}
              canUpdate={receipt.canUpdate}
              onClose={slot.close}
            />
          ))}
          {state.renderDetailDrawers((slotDetail, slot) => (
            <GarageStockVoucherDrawer
              target={slotDetail}
              onClose={slot.close}
              onCreated={slot.update}
            />
          ))}
          <V2ConfirmModal
            open={Boolean(receipt.deleteTarget)}
            title={t("v2.goodsReceipts.delete.title", "Xác nhận xóa")}
            message={
              receipt.deleteTarget
                ? `${t("v2.goodsReceipts.delete.message", "Bạn có chắc muốn xóa?")} ${receipt.deleteTarget.receiptNo}`
                : ""
            }
            confirmLabel={t("v2.goodsReceipts.actions.delete", "Xóa")}
            cancelLabel={t("v2.common.cancel", "Hủy")}
            variant="danger"
            isLoading={receipt.remove.isPending}
            onConfirm={() => {
              if (receipt.deleteTarget)
                receipt.remove.mutate(receipt.deleteTarget.id);
            }}
            onCancel={() => receipt.setDeleteTarget(null)}
            onOpenChange={(open) => !open && receipt.setDeleteTarget(null)}
          />
        </LineItemCodeFieldProvider>
      }
    />
  );
}

export function GarageStockVouchersPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.GARAGE_STOCK_VOUCHERS,
        action: V2ErpAction.READ,
      }}
    >
      <GarageStockVouchersContent />
    </V2PermissionGate>
  );
}
