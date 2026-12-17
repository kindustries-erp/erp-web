import { useQuery } from "@tanstack/react-query";
import type { MiniViewAdapterHook } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { garageProcurementRequestsApi } from "@/v2/modules/garage-procurement-requests/garageProcurementRequests.config";
import { garageProcurementOrdersApi } from "@/v2/modules/garage-procurement-orders/garageProcurementOrders.config";
import type {
  ProcurementOrderDetail,
  ProcurementRequestDetail,
} from "@/v2/core/procurement";
import {
  buildFullOpener,
  formatMiniDate,
  formatMiniMoney,
  useMiniViewLabels,
} from "./miniViewAdapter.helper";

/** Adapter nhẹ cho Đề nghị mua V2 (`procurement_request`): chỉ 1 API get(id). */
export const useProcurementRequestMiniAdapter: MiniViewAdapterHook = (
  entry,
) => {
  const { t } = useMiniViewLabels();
  const query = useQuery({
    queryKey: ["v2-mini-view", "procurement-request", entry.recordId],
    queryFn: () => garageProcurementRequestsApi.get(entry.recordId),
    enabled: Boolean(entry.recordId),
    staleTime: 30_000,
  });
  const doc = query.data as ProcurementRequestDetail | undefined;
  const openFull = buildFullOpener(entry);

  if (query.isPending && !doc) {
    return {
      loading: true,
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }
  if (!doc) {
    return {
      loading: false,
      error: t("v2.miniView.loadFailed", "Không tải được dữ liệu phiếu."),
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }

  return {
    loading: false,
    title: doc.requestNo || entry.title,
    subtitle: doc.title || doc.branchName || entry.subtitle,
    statusLabel: doc.status,
    summaryFields: [
      { label: "Ngày đề nghị", value: formatMiniDate(doc.requestDate) },
      { label: "Ngày cần", value: formatMiniDate(doc.neededDate) },
      { label: "Dự kiến", value: formatMiniMoney(doc.estimatedTotal) },
      { label: "Chi nhánh", value: doc.branchName || "—" },
    ],
    lineItems: (doc.lines ?? []).map((line) => ({
      id: line.id,
      name: line.itemName || line.description || line.itemCode || "—",
      qty: line.qtyRequested ?? undefined,
      total: formatMiniMoney(line.amount),
    })),
    notes: doc.remarks || undefined,
    onOpenFullDrawer: openFull,
  };
};

/** Adapter nhẹ cho Đơn mua hàng V2 (`procurement_order`): chỉ 1 API get(id). */
export const useProcurementOrderMiniAdapter: MiniViewAdapterHook = (entry) => {
  const { t } = useMiniViewLabels();
  const query = useQuery({
    queryKey: ["v2-mini-view", "procurement-order", entry.recordId],
    queryFn: () => garageProcurementOrdersApi.get(entry.recordId),
    enabled: Boolean(entry.recordId),
    staleTime: 30_000,
  });
  const doc = query.data as ProcurementOrderDetail | undefined;
  const openFull = buildFullOpener(entry);

  if (query.isPending && !doc) {
    return {
      loading: true,
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }
  if (!doc) {
    return {
      loading: false,
      error: t("v2.miniView.loadFailed", "Không tải được dữ liệu phiếu."),
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }

  return {
    loading: false,
    title: doc.orderNo || entry.title,
    subtitle: doc.supplierName || doc.branchName || entry.subtitle,
    statusLabel: doc.status,
    summaryFields: [
      { label: "Nhà cung cấp", value: doc.supplierName || "—" },
      { label: "Ngày đặt", value: formatMiniDate(doc.orderDate) },
      { label: "Tổng tiền", value: formatMiniMoney(doc.totalAmount) },
      { label: "Chi nhánh", value: doc.branchName || "—" },
    ],
    lineItems: (doc.lines ?? []).map((line) => ({
      id: line.id,
      name: line.itemName || line.description || line.itemCode || "—",
      qty: line.qtyOrdered ?? undefined,
      total: formatMiniMoney(line.amount),
    })),
    notes: doc.remarks || undefined,
    onOpenFullDrawer: openFull,
  };
};
