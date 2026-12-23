import type { ReactNode } from "react";
import { V2AdminRouteId } from "@/v2/shared/types";
import {
  GarageStockBalancesPage,
  GarageStockVouchersPage,
} from "@/v2/modules/inventory-movements-garage"; // v2-module:inventory-movements-garage:imports
import { GarageProcurementRequestsPage } from "@/v2/modules/garage-procurement-requests";
import { InvoicesGaragePage } from "@/v2/app/composition/InvoicesGaragePage";
import { BusinessPartnersCustomersPage } from "@/v2/modules/business-partners-customers"; // v2-module:business-partners-customers:imports
import { BusinessPartnersSuppliersPage } from "@/v2/modules/business-partners-suppliers"; // v2-module:business-partners-suppliers:imports
import { RolesPage } from "@/v2/modules/rbac-roles"; // v2-module:rbac-roles:imports
import { LoansListPage } from "@/v2/modules/loans-tool";
import { SpreadsheetWorkspacePage } from "@/v2/modules/spreadsheet-personal";
import { UsersManagementPage } from "@/v2/modules/users-management"; // v2-module:users-management:imports
import { EmployeesManagementPage } from "@/v2/modules/employees-management"; // v2-module:employees-management:imports
import { AuditLogsGuarded } from "@/v2/modules/audit-logs"; // v2-module:audit-logs:imports
import { FileAttachmentsPage } from "@/v2/modules/file-attachments-management"; // v2-module:file-attachments-management:imports
import { FileAttachmentOwnerViewer } from "@/v2/app/composition/FileAttachmentOwnerViewer";
import { GarageItemsPage } from "@/v2/modules/items-garage"; // v2-module:items-garage:imports
// plop:v2-page-imports
import { V2AdminDashboardPage } from "@/v2/modules/admin-dashboard";

/**
 * Trang theo `id` của route. Route chưa có trang thì không có entry (hiện placeholder).
 * Generator `v2-module` chèn import và entry ngay trước các marker bên dưới.
 */
export const V2_PAGE_REGISTRY: Record<string, () => ReactNode> = {
  "garage-stock-vouchers": () => <GarageStockVouchersPage />,
  "garage-stock-balances": () => <GarageStockBalancesPage />,
  "garage-procurement": () => (
    <GarageProcurementRequestsPage defaultTab="requests" />
  ),
  // v2-module:inventory-movements-garage:pages
  customers: () => <BusinessPartnersCustomersPage />,
  // v2-module:business-partners-customers:pages
  suppliers: () => <BusinessPartnersSuppliersPage />,
  // v2-module:business-partners-suppliers:pages
  permission: () => <RolesPage />,
  "permission-v2": () => <RolesPage />,
  "erp-permissions-core": () => <RolesPage />,
  "erp-permissions-core-v2": () => <RolesPage />,
  // v2-module:rbac-roles:pages
  "users-management": () => <UsersManagementPage />,
  "employees-management": () => <EmployeesManagementPage />,
  // v2-module:users-management:pages
  [V2AdminRouteId.AUDIT_LOGS]: () => <AuditLogsGuarded />,
  // v2-module:audit-logs:pages
  "file-attachments-management": () => (
    <FileAttachmentsPage OwnerDocumentViewer={FileAttachmentOwnerViewer} />
  ),
  // v2-module:file-attachments-management:pages
  "garage-items": () => <GarageItemsPage />,
  // v2-module:items-garage:pages
  // plop:v2-pages
  loans: () => <LoansListPage />,
  "spreadsheet-personal": () => <SpreadsheetWorkspacePage />,
  [V2AdminRouteId.DASHBOARD]: () => <V2AdminDashboardPage />,
  [V2AdminRouteId.USERS]: () => <UsersManagementPage />,
  invoices: () => <InvoicesGaragePage />,
};
