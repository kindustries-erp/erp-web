import {
  WORKFLOW_BUSINESS_COLORS,
  type WorkflowCanvasEdge,
  type WorkflowCanvasFlow,
} from "@/v2/core/workflow";
import { homeLocale } from "../home.locale";

type FlowId = keyof typeof homeLocale.vi.flows;

const flow = (
  id: FlowId,
  letter: string,
  color: string,
): WorkflowCanvasFlow => ({
  id,
  letter,
  color,
  title: {
    key: `v2.home.flows.${id}`,
    fallback: homeLocale.vi.flows[id],
  },
  description: {
    key: `v2.home.flowDescriptions.${id}`,
    fallback: homeLocale.vi.flowDescriptions[id],
  },
});

export const HOME_FLOWS: WorkflowCanvasFlow[] = [
  flow("sales", "A", WORKFLOW_BUSINESS_COLORS.income),
  flow("purchasing", "B", WORKFLOW_BUSINESS_COLORS.expense),
  flow("manufacturing", "C", WORKFLOW_BUSINESS_COLORS.warning),
  flow("garage", "D", WORKFLOW_BUSINESS_COLORS.receivable),
  flow("finance", "E", WORKFLOW_BUSINESS_COLORS.report),
];

const edge = (
  source: string,
  target: string,
  ...flows: FlowId[]
): WorkflowCanvasEdge => ({
  id: `${source}__${target}`,
  source,
  target,
  flows,
});

/** Mũi tên giữa các trang. Chỉ ghi quan hệ có thật trong erp-api; căn cứ ghi ở từng nhóm. */
export const HOME_EDGES: WorkflowCanvasEdge[] = [
  // erp_sales_order.customer_id, erp_goods_issue.sales_order_id, erp_invoice.sales_order_id
  edge("erp-customers", "erp-sales-orders", "sales"),
  edge("erp-sales-orders", "erp-inventory-vouchers", "sales"),
  edge("erp-sales-orders", "erp-invoices", "sales"),
  // erp_purchase_order.supplier_id, erp_goods_receipt.purchase_order_id, erp_invoice.purchase_order_id
  edge("erp-suppliers", "purchasing", "purchasing"),
  edge("purchasing", "erp-inventory-vouchers", "purchasing"),
  edge("purchasing", "erp-invoices", "purchasing"),
  // production-core đọc BOM; phiếu nhập, phiếu xuất và serial có production_order_id
  edge("erp-bom", "erp-production", "manufacturing"),
  edge("erp-production", "erp-inventory-vouchers", "manufacturing"),
  edge("erp-production", "erp-finished-goods", "manufacturing"),
  edge(
    "erp-inventory-vouchers",
    "erp-inventory-stock",
    "sales",
    "purchasing",
    "manufacturing",
  ),
  // case-garage, cashflow-voucher-case-split-garage, debt-allocation-garage, case-invoice-link-garage
  edge("garage-customer-profiles", "cases-garage", "garage"),
  edge("cases-garage", "cashflow-garage", "garage"),
  edge("cashflow-garage", "garage-debts-legacy", "garage"),
  edge("cases-garage", "erp-invoices", "garage"),
  // procurement-flow-garage: đơn mua → phiếu nhập → sổ kho Garage
  edge("garage-items", "garage-procurement", "garage"),
  edge("garage-procurement", "garage-stock-vouchers", "garage"),
  edge("garage-stock-vouchers", "garage-stock-balances", "garage"),
  // cashflow-garage ghi operating-expenses-garage khi lưu phiếu chi
  edge("cashflow-garage", "garage-opex", "garage"),
  // invoice-debts đọc erp_invoices; cashflow-invoice-link; posting-flow-finance (hai adapter)
  edge("erp-invoices", "invoice-debts", "finance"),
  edge("cashflow-management", "erp-invoices", "finance"),
  edge("erp-invoices", "journal-entries-finance", "finance"),
  edge("cashflow-management", "journal-entries-finance", "finance"),
  edge("posting-rules-finance", "journal-entries-finance", "finance"),
  // vinfast_parts_ledger.invoice_id
  edge("erp-invoices", "vinfast-parts-stock", "finance"),
];
