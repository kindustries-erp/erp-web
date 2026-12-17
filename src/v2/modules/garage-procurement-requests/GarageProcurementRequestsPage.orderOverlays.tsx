import * as React from "react";
import {
  ProcurementListModals,
  type ProcurementOrderRow,
  type useProcurementList,
} from "@/v2/core/procurement";
import {
  garageProcurementOrdersConfig,
  garageProcurementOrdersDisplay,
} from "../garage-procurement-orders/garageProcurementOrders.config";
import { resolveDrawerTarget } from "./GarageProcurementRequestsPage.hook";

export interface GarageOrderOverlaysProps {
  state: ReturnType<typeof useProcurementList<ProcurementOrderRow>>;
}

/** Lớp phủ của tab đơn mua: drawer và modal xác nhận. */
export function GarageOrderOverlays({ state }: GarageOrderOverlaysProps) {
  return (
    <>
      {state.renderDrawers((slotDrawer, slot) =>
        garageProcurementOrdersDisplay.renderDrawer({
          open: true,
          documentId: slotDrawer.id,
          mode: slotDrawer.mode,
          canUpdate: state.canUpdate,
          onClose: slot.close,
          queryKey: garageProcurementOrdersConfig.queryKey,
          api: garageProcurementOrdersConfig.api,
          fromRequestId: slotDrawer.fromRequestId ?? null,
          approval: state.approval.gate,
          approvalConfigPath: garageProcurementOrdersConfig.approvalConfigPath,
          directConfirm: Boolean(
            garageProcurementOrdersConfig.directConfirmWhenApprovalOff,
          ),
          requestApi: garageProcurementOrdersConfig.requestApi,
          onTransition: (action, row) => {
            const target = resolveDrawerTarget<ProcurementOrderRow>(
              row,
              slotDrawer.id,
            );
            if (target) state.start(target, action);
          },
          onSaved: (id) => slot.update({ id, mode: "view" }),
          receive: state.canReceive
            ? {
                canReceive: (order) =>
                  garageProcurementOrdersConfig.canReceive?.(
                    order as unknown as ProcurementOrderRow,
                  ) ?? false,
                onReceive: (row) => {
                  const target = resolveDrawerTarget<ProcurementOrderRow>(
                    row,
                    slotDrawer.id,
                  );
                  if (target) state.receive(target);
                },
              }
            : undefined,
          receiptHistory: garageProcurementOrdersConfig.loadReceipts
            ? {
                load: garageProcurementOrdersConfig.loadReceipts,
                onOpen: state.openReceipt,
              }
            : undefined,
          canCreateOrder: false,
        }),
      )}
      <ProcurementListModals
        config={garageProcurementOrdersConfig}
        state={state}
      />
    </>
  );
}
