import { useQuery } from "@tanstack/react-query";
import {
  operationalApi,
  type OperationalLine,
} from "@/modules/operational/api/operationalApi";
import {
  salesOrdersCoreApi,
  type ErpSoLine,
} from "@/modules/sales-orders-core/api/salesOrdersCoreApi";
import type {
  MiniViewAdapterHook,
  MiniViewAdapterRegistry,
} from "@/v2/shared/components/molecules/v2-mini-view-card";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { v2MiniViewRegistry } from "@/v2/app/mini-views/v2MiniViewRegistry";

const formatV1Money = (val?: number | string | null) => {
  if (val === null || val === undefined || val === "") return "—";
  const num = typeof val === "number" ? val : Number(val);
  return Number.isNaN(num) ? String(val) : formatFullCurrency(num);
};

const usePurchaseOrderV1MiniAdapter: MiniViewAdapterHook = (entry) => {
  const query = useQuery({
    queryKey: ["v1-mini-view", "purchase_order", entry.recordId],
    queryFn: () =>
      operationalApi.getDocument("purchase_orders", entry.recordId),
    enabled: Boolean(entry.recordId),
    staleTime: 30_000,
  });
  const doc = query.data;

  const openFull = (tabKey?: string) => {
    useV2GlobalDocumentDrawerStore.getState().openGlobalDocument({
      docType: "purchase_order",
      recordId: entry.recordId,
      tabKey,
    });
  };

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
      error: "Không tải được dữ liệu đơn mua.",
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }

  return {
    loading: false,
    title: doc.purchase_no || doc.order_no || entry.title,
    subtitle: doc.supplier_name_snapshot || entry.subtitle,
    statusLabel: doc.status,
    summaryFields: [
      { label: "Nhà cung cấp", value: doc.supplier_name_snapshot || "—" },
      { label: "Ngày chứng từ", value: doc.document_date?.slice(0, 10) || "—" },
      { label: "Tổng tiền", value: formatV1Money(doc.total_amount) },
      { label: "Còn lại", value: formatV1Money(doc.open_amount) },
    ],
    lineItems: (doc.lines ?? []).map((l: OperationalLine, idx: number) => ({
      id: l.id ?? String(idx),
      name: l.item_name || l.description || l.item_code || "—",
      qty: l.qty,
      total: formatV1Money(l.amount),
    })),
    notes: doc.notes || undefined,
    tabs: [
      { key: "po_details", label: "Chi tiết" },
      { key: "partner", label: "Đối tác" },
    ],
    onOpenFullDrawer: openFull,
  };
};

const useSalesOrderV1MiniAdapter: MiniViewAdapterHook = (entry) => {
  const query = useQuery({
    queryKey: ["v1-mini-view", "sales_order", entry.recordId],
    queryFn: () => salesOrdersCoreApi.get(entry.recordId),
    enabled: Boolean(entry.recordId),
    staleTime: 30_000,
  });
  const doc = query.data;

  const openFull = (tabKey?: string) => {
    useV2GlobalDocumentDrawerStore.getState().openGlobalDocument({
      docType: "sales_order",
      recordId: entry.recordId,
      tabKey,
    });
  };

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
      error: "Không tải được dữ liệu đơn bán.",
      summaryFields: entry.snapshot ?? [],
      onOpenFullDrawer: openFull,
    };
  }

  const totalAmount = (doc.lines ?? []).reduce(
    (sum, line) => sum + (Number(line.amount ?? 0) || 0),
    0,
  );

  return {
    loading: false,
    title: doc.soNo || entry.title,
    subtitle: doc.customerName || entry.subtitle,
    statusLabel: doc.status || undefined,
    summaryFields: [
      { label: "Khách hàng", value: doc.customerName || "—" },
      { label: "Ngày đặt", value: doc.orderDate?.slice(0, 10) || "—" },
      { label: "Tổng tiền", value: formatV1Money(totalAmount) },
      { label: "Số dòng", value: String(doc.lines?.length ?? 0) },
    ],
    lineItems: (doc.lines ?? []).map((l: ErpSoLine, idx: number) => ({
      id: l.id ?? String(idx),
      name: l.itemName || l.itemId || "—",
      qty: l.qtyOrdered,
      total: formatV1Money(l.amount),
    })),
    notes: doc.remarks || undefined,
    onOpenFullDrawer: openFull,
  };
};

export const fullMiniViewRegistry: MiniViewAdapterRegistry = {
  ...v2MiniViewRegistry,
  purchase_order: usePurchaseOrderV1MiniAdapter,
  sales_order: useSalesOrderV1MiniAdapter,
};
