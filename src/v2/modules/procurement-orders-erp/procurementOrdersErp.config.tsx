import { ShoppingCart } from "lucide-react";
import {
  availableProcurementActions,
  buildProcurementOrderColumns,
  PROCUREMENT_ORDER_FROM,
  type ProcurementListConfig,
  type ProcurementOrderRow,
  type ProcurementPageDisplay,
} from "@/v2/core/procurement";
import { V2ErpResource } from "@/v2/shared/types";
import { procurementOrdersErpApi } from "./api/procurementOrdersErpApi";
import "./procurementOrdersErp.locale";
import { ErpOrderDrawer } from "./components/ErpOrderDrawer";

export const ORDERS_ERP_KEY = "v2-procurement-orders-erp";

export const procurementOrdersErpConfig: ProcurementListConfig<ProcurementOrderRow> =
  {
    api: procurementOrdersErpApi,
    queryKey: ORDERS_ERP_KEY,
    approvalConfigPath: "/api/v2/approval-config/procurement-orders",
    permissionCollection: V2ErpResource.PROCUREMENT_ORDERS,
    availableActions: (row) =>
      availableProcurementActions(PROCUREMENT_ORDER_FROM, row.status),
    isEditable: (row) => row.status === "DRAFT",
    cloneable: true,
    directConfirmWhenApprovalOff: true,
    rowLabel: (row) => row.orderNo,
  };

const COLUMNS = {
  orderNo: true,
  supplierName: true,
  branchName: true,
  orderDate: true,
  totalAmount: true,
  status: true,
  fulfillmentStatus: true,
  paymentStatus: false,
  supplierInvoiceNo: true,
  createdBy: false,
};

export const procurementOrdersErpDisplay: ProcurementPageDisplay<ProcurementOrderRow> =
  {
    tableId: "procurement-orders-erp-table",
    viewVisibility: {
      overview: COLUMNS,
      all: { ...COLUMNS, paymentStatus: true, createdBy: true },
    },
    titleKey: "v2.procurementOrdersErp.title",
    descriptionKey: "v2.procurementOrdersErp.description",
    icon: <ShoppingCart className="h-4 w-4" />,
    // Đơn mua chung chưa có đề nghị mua nên bỏ cột đề nghị nguồn
    buildColumns: (...args) =>
      buildProcurementOrderColumns(...args).filter(
        (col) => col.key !== "requestNo",
      ),
    renderDrawer: (props) => <ErpOrderDrawer {...props} />,
  };
