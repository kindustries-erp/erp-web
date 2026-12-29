import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  showProcurementError,
  showProcurementSuccess,
  type ProcurementOrderDetail,
} from "@/v2/core/procurement";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  garageOrderFlowApi,
  type GarageOrderPaymentPayload,
} from "../../api/garageOrderFlowApi";
import { pendingAcceptItems } from "./garageOrderFlow.helper";

export const garageOrderFlowKey = (orderId: string) => [
  "v2-garage-procurement-orders",
  "flow",
  orderId,
];

/** Thanh toán, xác nhận nhận hàng dùng ngay và bút toán theo bước của một đơn mua Garage. */
export function useGarageOrderFlowSection(order: ProcurementOrderDetail) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const [payOpen, setPayOpen] = React.useState(false);
  const [acceptOpen, setAcceptOpen] = React.useState(false);
  const canAccept = useV2HasPermission({
    collection: V2ErpResource.GARAGE_PROCUREMENT_ORDERS,
    action: V2ErpAction.UPDATE,
  });
  const canPay = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });
  const key = garageOrderFlowKey(order.id);

  const payments = useQuery({
    queryKey: [...key, "payments"],
    queryFn: () => garageOrderFlowApi.payments(order.id),
  });
  const postings = useQuery({
    queryKey: [...key, "postings"],
    queryFn: () => garageOrderFlowApi.postings(order.id),
  });

  // Đơn (đã nhận, tình trạng thanh toán) và danh sách đều đổi sau mỗi thao tác
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["v2-garage-procurement-orders"] });

  const acceptItems = pendingAcceptItems(order);
  const accept = useMutation({
    mutationFn: () => garageOrderFlowApi.accept(order.id, acceptItems),
    onSuccess: async () => {
      setAcceptOpen(false);
      showProcurementSuccess(
        t(
          "v2.garageProcurementOrders.flow.acceptDone",
          "Đã xác nhận nhận hàng",
        ),
      );
      await refresh();
    },
    onError: (error) =>
      showProcurementError(
        error,
        t(
          "v2.garageProcurementOrders.flow.acceptFailed",
          "Không xác nhận được nhận hàng",
        ),
      ),
  });

  const pay = useMutation({
    mutationFn: (
      payload: Omit<GarageOrderPaymentPayload, "procurementOrderId">,
    ) =>
      garageOrderFlowApi.createPayment({
        ...payload,
        procurementOrderId: order.id,
      }),
    onSuccess: async () => {
      setPayOpen(false);
      showProcurementSuccess(
        t("v2.garageProcurementOrders.flow.payDone", "Đã lập phiếu chi"),
      );
      await refresh();
    },
    onError: (error) =>
      showProcurementError(
        error,
        t(
          "v2.garageProcurementOrders.flow.payFailed",
          "Không lập được phiếu chi",
        ),
      ),
  });

  const linkInvoice = useMutation({
    mutationFn: (invoiceId: string | null) =>
      garageOrderFlowApi.setSupplierInvoice(order.id, invoiceId),
    onSuccess: async (_, invoiceId) => {
      showProcurementSuccess(
        invoiceId
          ? t(
              "v2.garageProcurementOrders.flow.invoiceLinked",
              "Đã gắn hóa đơn mua",
            )
          : t(
              "v2.garageProcurementOrders.flow.invoiceUnlinked",
              "Đã gỡ hóa đơn mua",
            ),
      );
      await refresh();
    },
    onError: (error) =>
      showProcurementError(
        error,
        t(
          "v2.garageProcurementOrders.flow.invoiceFailed",
          "Không gắn được hóa đơn mua",
        ),
      ),
  });

  return {
    t,
    canLinkInvoice: canAccept,
    linkInvoice,
    payments,
    postings,
    remaining: payments.data?.remainingAmount ?? 0,
    canAccept: canAccept && acceptItems.length > 0,
    canPay: canPay && (payments.data?.remainingAmount ?? 0) > 0,
    payOpen,
    setPayOpen,
    acceptOpen,
    setAcceptOpen,
    accept,
    pay,
  };
}
