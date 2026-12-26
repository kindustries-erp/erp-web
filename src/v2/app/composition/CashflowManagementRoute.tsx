import * as React from "react";
import { CashflowManagementListPage } from "@/v2/modules/cashflow-vouchers-management";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";

const OLD_B03_TAB = "b03";

export interface CashflowManagementRouteProps {
  /** Chuyển hướng trong app, do `App` truyền vào (tầng V2 không import store của shell). */
  redirect: (path: string) => void;
}

/**
 * Trang Sao kê & sổ quỹ. Link cũ `?tab=b03` chuyển sang tab B03 của Báo cáo tài chính và giữ
 * chi nhánh đang xem, để bookmark cũ vẫn mở đúng.
 */
export function CashflowManagementRoute({
  redirect,
}: CashflowManagementRouteProps) {
  const params = useV2SearchParams();
  const branch = params.get("branch");
  // Trang đích cũng dùng `?tab=b03`: chỉ chuyển khi URL còn là của trang này.
  const isOldB03 =
    params.get("tab") === OLD_B03_TAB &&
    window.location.pathname === "/cashflow-management";
  React.useEffect(() => {
    if (!isOldB03) return;
    const query = new URLSearchParams({ tab: OLD_B03_TAB });
    if (branch) query.set("branch", branch);
    redirect(`/financial-statements-finance?${query}`);
  }, [isOldB03, branch, redirect]);
  return isOldB03 ? null : <CashflowManagementListPage />;
}
