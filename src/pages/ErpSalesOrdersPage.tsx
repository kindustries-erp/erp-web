import { useCallback, useEffect, useMemo, useState } from "react";
import {
  PackageCheck,
  RotateCcw,
  Trash2,
  XCircle,
  PackagePlus,
  Eye,
  Pencil,
  FileText,
  CheckCircle,
  FileSpreadsheet,
} from "lucide-react";
import { SpreadsheetPageTemplate } from "@/shared/components/SpreadsheetPageTemplate";
import { ConfirmModal } from "@/shared/components/ConfirmModal";
import {
  salesOrdersCoreApi,
  type ErpSalesOrder,
} from "@/modules/sales-orders-core/api/salesOrdersCoreApi";
import { useHasPermission } from "@/shared/hooks/useHasPermission";
import { ErpResource, ErpAction } from "@/modules/system/types/rbac";
import { Forbidden } from "@/pages/Forbidden";
import { useT } from "@/core/i18n";
import { useUIStore } from "@/core/config/uiStore";
import { DeliveryConfirmModal } from "@/modules/sales-orders-core/components/DeliveryConfirmModal";
import { useSalesOrdersList } from "@/modules/sales-orders-core/hooks/useSalesOrdersList";
import { useSalesOrderColumns } from "@/modules/sales-orders-core/hooks/useSalesOrderColumns";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import {
  ErpSalesOrderListSlotDrawer,
  type SoDrawerSlotTarget,
} from "@/modules/sales-orders-core/components/ErpSalesOrderListSlotDrawer";

export function ErpSalesOrdersPage() {
  const t = useT();
  const showToast = useUIStore((s) => s.showToast);

  const canRead = useHasPermission(ErpResource.SALES_ORDERS, ErpAction.READ);
  const canCreate = useHasPermission(
    ErpResource.SALES_ORDERS,
    ErpAction.CREATE,
  );
  const canUpdate = useHasPermission(
    ErpResource.SALES_ORDERS,
    ErpAction.UPDATE,
  );
  const canDelete = useHasPermission(
    ErpResource.SALES_ORDERS,
    ErpAction.DELETE,
  );

  const list = useSalesOrdersList();

  const { setDrawer: setSoDrawer, renderSlots: renderSoDrawers } =
    useV2DockedDrawerSlots<SoDrawerSlotTarget>((target) =>
      target.id ? `v1-so:${target.id}` : null,
    );

  const [deleteTarget, setDeleteTarget] = useState<ErpSalesOrder | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<ErpSalesOrder | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [deliveryConfirmItem, setDeliveryConfirmItem] = useState<{
    id: string;
    serialIds: string[];
  } | null>(null);

  const [xlsxExportingId, setXlsxExportingId] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleRefresh = () => {
      list.loadOrders();
    };
    window.addEventListener("refresh_erp_data", handleRefresh);
    return () => window.removeEventListener("refresh_erp_data", handleRefresh);
  }, [list]);

  const openCreate = useCallback(() => {
    setSoDrawer({ id: null, mode: "edit" });
  }, [setSoDrawer]);

  const openView = useCallback(
    (item: ErpSalesOrder, mode: "view" | "edit" = "view") => {
      setSoDrawer({ id: item.id, item, mode });
    },
    [setSoDrawer],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewId = params.get("viewId");
    if (viewId) {
      openView({ id: viewId } as ErpSalesOrder, "view");
      params.delete("viewId");
      const newUrl =
        window.location.pathname +
        (params.toString() ? `?${params.toString()}` : "");
      window.history.replaceState(null, "", newUrl);
    }

    const handleOpenDoc = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && detail.type === "erp_sales_order" && detail.id) {
        openView({ id: detail.id } as ErpSalesOrder, "view");
      }
    };
    window.addEventListener("open_erp_document", handleOpenDoc);

    return () => {
      window.removeEventListener("open_erp_document", handleOpenDoc);
    };
  }, [openView]);

  async function handleReserve(item: ErpSalesOrder) {
    setError(null);
    try {
      await salesOrdersCoreApi.reserve(item.id);
      await list.loadOrders();
    } catch (e: any) {
      setError(
        e?.response?.data?.message || e?.message || "Không thể reserve SO",
      );
    }
  }

  async function handleUnreserve(item: ErpSalesOrder) {
    setError(null);
    try {
      await salesOrdersCoreApi.unreserve(item.id);
      await list.loadOrders();
    } catch (e: any) {
      setError(
        e?.response?.data?.message || e?.message || "Không thể unreserve SO",
      );
    }
  }

  async function handleConfirmAllDelivery(item: ErpSalesOrder) {
    setError(null);
    try {
      await salesOrdersCoreApi.confirmAllDelivery(item.id);
      await list.loadOrders();
      window.dispatchEvent(new CustomEvent("refresh_erp_data"));
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Không thể xác nhận giao hàng",
      );
    }
  }

  async function handleRowConfirmDelivery(item: ErpSalesOrder) {
    try {
      const detail = await salesOrdersCoreApi.get(item.id);
      const serialIds =
        detail?.lines?.flatMap(
          (l: any) => l.selectedSerialIds || l.serialIds || [],
        ) || [];
      if (serialIds.length > 0) {
        setDeliveryConfirmItem({ id: item.id, serialIds });
      } else {
        if (
          window.confirm(
            t(
              "Bạn có chắc chắn muốn xác nhận giao hàng cho toàn bộ đơn hàng này?",
            ),
          )
        ) {
          void handleConfirmAllDelivery(item);
        }
      }
    } catch (e: any) {
      setError(e?.message || "Không thể tải chi tiết SO");
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await salesOrdersCoreApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await list.loadOrders();
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || "Không thể xóa SO");
    } finally {
      setDeleting(false);
    }
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCanceling(true);
    try {
      await salesOrdersCoreApi.cancel(cancelTarget.id);
      setCancelTarget(null);
      await list.loadOrders();
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || "Không thể hủy SO");
    } finally {
      setCanceling(false);
    }
  }

  const handleExportXlsx = async (id: string, refNo?: string) => {
    try {
      setXlsxExportingId(id);
      const blob = await salesOrdersCoreApi.exportXlsx(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `DonBanHang_${refNo || id.split("-")[0]}.xlsx`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error(err);
      showToast({
        title: t("Lỗi xuất file"),
        description:
          err.response?.data?.message || t("Đã xảy ra lỗi khi xuất Excel."),
        variant: "destructive",
      });
    } finally {
      setXlsxExportingId(null);
    }
  };

  const columns = useSalesOrderColumns({
    tableState: list.columnState,
    onOpenDetail: openView,
  });

  const summaryRow = useMemo(() => {
    const totalQty = list.items.reduce(
      (acc, curr) =>
        acc +
        (curr.lines?.reduce(
          (sum, line) => sum + Number(line.qtyOrdered || 0),
          0,
        ) || 0),
      0,
    );
    return {
      customerName: null,
      totalQty: (
        <span className="tabular-nums font-semibold text-primary">
          {totalQty.toLocaleString("vi-VN")}
        </span>
      ),
    };
  }, [list.items]);

  if (!canRead) return <Forbidden />;

  return (
    <SpreadsheetPageTemplate<ErpSalesOrder>
      title={t("Đơn bán hàng")}
      desc={t("Quản lý đơn bán hàng và reserve tồn kho.")}
      icon={<FileText className="h-4 w-4" />}
      tableId="sales-orders-table"
      loading={list.loading || list.isFetching}
      summaryRow={summaryRow}
      onRefresh={list.loadOrders}
      activeFilterCount={list.activeFilterCount}
      onClearAllFilters={list.clearAllFilters}
      sortArray={list.columnState.sorts}
      onSort={(field) => {
        const current = list.columnState.sorts.find(
          (s) => s === field || s === `-${field}`,
        );
        const nextState: "asc" | "desc" | "none" = !current
          ? "asc"
          : current.startsWith("-")
            ? "none"
            : "desc";
        list.columnState.setSort(field, nextState);
      }}
      getRowClassName={(item) =>
        item.status === "CANCELLED"
          ? "opacity-40 text-muted-foreground"
          : undefined
      }
      createActions={
        canCreate
          ? [
              {
                groupLabel: t("groupThemMoi", "Thêm mới"),
                items: [
                  {
                    label: t("Tạo mới"),
                    icon: <PackagePlus className="w-4 h-4 text-emerald-600" />,
                    onClick: openCreate,
                  },
                ],
              },
            ]
          : undefined
      }
      error={error}
      items={list.items}
      columns={columns}
      getRowKey={(item) => item.id}
      total={list.total}
      totalPages={list.totalPages}
      page={list.page}
      pageSize={list.pageSize}
      onPage={list.setPage}
      onPageSize={(size) => {
        list.setPageSize(size);
        list.setPage(1);
      }}
      rowActions={(item) => [
        {
          groupLabel: t("groupTraCuu", "Tra cứu"),
          items: [
            {
              label: t("Chi tiết"),
              icon: <Eye className="h-[13px] w-[13px]" />,
              onClick: () => void openView(item, "view"),
            },
            {
              label: t("Xuất XLSX"),
              onClick: () => void handleExportXlsx(item.id, item.soNo),
              icon: <FileSpreadsheet className="h-[13px] w-[13px]" />,
              disabled: xlsxExportingId === item.id,
              hidden: item.status === "DRAFT",
            },
          ],
        },
        {
          groupLabel: t("groupThaoTac", "Thao tác"),
          items: [
            {
              label: t("Chỉnh sửa"),
              icon: <Pencil className="h-[13px] w-[13px]" />,
              onClick: () => void openView(item, "edit"),
              disabled: !canUpdate || item.status === "CANCELLED",
            },
            {
              label: t("Reserve"),
              icon: <PackageCheck className="h-[13px] w-[13px]" />,
              onClick: () => void handleReserve(item),
              hidden: !canUpdate || !["CONFIRMED"].includes(item.status || ""),
            },
            {
              label: t("Unreserve"),
              icon: <RotateCcw className="h-[13px] w-[13px]" />,
              onClick: () => void handleUnreserve(item),
              hidden:
                !canUpdate ||
                !["RESERVED", "PARTIAL_RESERVED"].includes(item.status || ""),
            },
            {
              label: t("Xác nhận giao hàng"),
              icon: <CheckCircle className="h-[13px] w-[13px]" />,
              onClick: () => {
                void handleRowConfirmDelivery(item);
              },
              hidden:
                !canUpdate ||
                !["DELIVERING", "PARTIAL_DELIVERING"].includes(
                  item.status || "",
                ),
            },
            {
              label: t("Xóa"),
              icon: <Trash2 className="h-[13px] w-[13px]" />,
              variant: "danger",
              onClick: () => setDeleteTarget(item),
              hidden: !canDelete || item.status !== "DRAFT",
            },
            {
              label: t("Hủy phiếu"),
              icon: <XCircle className="h-[13px] w-[13px]" />,
              variant: "danger",
              onClick: () => setCancelTarget(item),
              hidden:
                !canUpdate ||
                !["CONFIRMED", "PARTIAL_RESERVED", "RESERVED"].includes(
                  item.status || "",
                ),
            },
          ],
        },
      ]}
    >
      <ConfirmModal
        open={!!deleteTarget}
        title="Xác nhận xóa"
        message={deleteTarget ? `Xóa đơn bán hàng "${deleteTarget.soNo}"?` : ""}
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        loading={deleting}
        danger
      />

      <ConfirmModal
        open={!!cancelTarget}
        title="Xác nhận hủy"
        message={cancelTarget ? `Hủy đơn bán hàng "${cancelTarget.soNo}"?` : ""}
        confirmLabel="Hủy phiếu"
        cancelLabel="Quay lại"
        onConfirm={() => void handleConfirmCancel()}
        onCancel={() => {
          if (!canceling) setCancelTarget(null);
        }}
        loading={canceling}
        danger
      />

      {renderSoDrawers((slotTarget, slot) => (
        <ErpSalesOrderListSlotDrawer
          target={slotTarget}
          canUpdate={canUpdate}
          onClose={slot.close}
          onSaved={async (created) => {
            if (created && list.page !== 1) list.setPage(1);
            else await list.loadOrders();
          }}
        />
      ))}

      <DeliveryConfirmModal
        open={!!deliveryConfirmItem}
        onClose={() => setDeliveryConfirmItem(null)}
        serialIds={deliveryConfirmItem?.serialIds || []}
        onConfirmSuccess={() => {
          setDeliveryConfirmItem(null);
          list.loadOrders();
          window.dispatchEvent(new CustomEvent("refresh_erp_data"));
        }}
      />
    </SpreadsheetPageTemplate>
  );
}
