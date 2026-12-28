import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  showProcurementError,
  showProcurementSuccess,
} from "@/v2/core/procurement";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  orderReceiptApi,
  type OrderAcceptPayload,
  type OrderErpDetail,
} from "../../api/orderReceiptApi";
import { pendingReceiptLines } from "./orderReceipt.helper";

const ORDERS_KEY = "v2-procurement-orders-erp";
const K = "v2.procurementOrdersErp.receipt";

/** Nhận hàng, hủy lần nhận, gắn hóa đơn và thẻ tài sản của một đơn mua chung. */
export function useOrderReceiptSection(order: OrderErpDetail) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const [receiveOpen, setReceiveOpen] = React.useState(false);
  const [voidId, setVoidId] = React.useState<string | null>(null);
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.PROCUREMENT_ORDERS,
    action: V2ErpAction.UPDATE,
  });
  const canReadAssets = useV2HasPermission({
    collection: V2ErpResource.FIXED_ASSETS,
    action: V2ErpAction.READ,
  });
  const assets = useQuery({
    queryKey: [ORDERS_KEY, "assets", order.id],
    queryFn: () => orderReceiptApi.assets(order.id),
    enabled: canReadAssets,
  });

  const onError = (error: unknown) =>
    showProcurementError(error, t(`${K}.failed`, "Không thực hiện được"));
  // Đơn, danh sách và sổ tài sản cùng đổi sau mỗi thao tác
  const done = async (message: string) => {
    setReceiveOpen(false);
    setVoidId(null);
    showProcurementSuccess(message);
    await Promise.all([
      client.invalidateQueries({ queryKey: [ORDERS_KEY] }),
      client.invalidateQueries({ queryKey: ["v2-fixed-assets-finance"] }),
    ]);
  };

  const accept = useMutation({
    mutationFn: (payload: OrderAcceptPayload) =>
      orderReceiptApi.accept(order.id, payload),
    onSuccess: () => done(t(`${K}.accepted`, "Đã xác nhận nhận hàng")),
    onError,
  });
  const cancel = useMutation({
    mutationFn: (reason: string) =>
      orderReceiptApi.voidAcceptance(order.id, voidId!, reason),
    onSuccess: () => done(t(`${K}.voided`, "Đã hủy lần nhận")),
    onError,
  });
  const invoice = useMutation({
    mutationFn: (invoiceId: string | null) =>
      orderReceiptApi.setInvoice(order.id, invoiceId),
    onSuccess: (_, invoiceId) =>
      done(
        invoiceId
          ? t(`${K}.invoiceLinked`, "Đã gắn hóa đơn mua")
          : t(`${K}.invoiceUnlinked`, "Đã gỡ hóa đơn mua"),
      ),
    onError,
  });

  const pending = pendingReceiptLines(order);
  return {
    t,
    canUpdate,
    canReceive: canUpdate && order.status === "ISSUED" && pending.length > 0,
    pending,
    assets: assets.data ?? [],
    receiveOpen,
    setReceiveOpen,
    voidId,
    setVoidId,
    accept,
    cancel,
    invoice,
  };
}
