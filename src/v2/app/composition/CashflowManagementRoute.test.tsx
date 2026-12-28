import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CashflowManagementRoute } from "./CashflowManagementRoute";

vi.mock("@/v2/modules/cashflow-vouchers-management", () => ({
  CashflowManagementListPage: () => <div data-testid="cashflow-page" />,
}));

describe("CashflowManagementRoute", () => {
  const redirect = vi.fn();
  const open = (url: string) => {
    window.history.replaceState(null, "", url);
    render(<CashflowManagementRoute redirect={redirect} />);
  };
  beforeEach(() => redirect.mockReset());

  it("link B03 cũ sang Báo cáo tài chính, giữ chi nhánh", () => {
    open("/cashflow-management?tab=b03&branch=PQ01");
    expect(redirect).toHaveBeenCalledWith(
      "/financial-statements-finance?tab=b03&branch=PQ01",
    );
    expect(screen.queryByTestId("cashflow-page")).toBeNull();
  });

  it.each([
    "/cashflow-management",
    "/cashflow-management?tab=cash&branch=PQ01",
    "/financial-statements-finance?tab=b03",
  ])("%s: không chuyển hướng", (url) => {
    open(url);
    expect(redirect).not.toHaveBeenCalled();
    expect(screen.getByTestId("cashflow-page")).toBeInTheDocument();
  });
});
