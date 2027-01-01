import * as React from "react";

const GarageReconciliationPage = React.lazy(() =>
  import("@/v2/modules/cases-garage").then((m) => ({
    default: m.GarageReconciliationPage,
  })),
);

const FinanceReconciliationPage = React.lazy(() =>
  import("@/v2/modules/cashflow-vouchers-management").then((m) => ({
    default: m.FinanceReconciliationPage,
  })),
);

/**
 * Trang nội bộ chiếm toàn màn hình, không có menu và không vào thanh tab. Mở bằng link ở tab trình duyệt riêng; vẫn
 * cần đăng nhập và trang tự kiểm quyền. Không khai PageKey để tab ERP đang mở của người dùng không bị thay.
 */
export const STANDALONE_PAGES: Record<string, React.ComponentType> = {
  "/garage-reconciliation": GarageReconciliationPage,
  "/finance-reconciliation": FinanceReconciliationPage,
};

export const resolveStandalonePage = (
  pathname: string,
): React.ComponentType | null =>
  STANDALONE_PAGES[pathname.replace(/\/+$/, "")] ?? null;
