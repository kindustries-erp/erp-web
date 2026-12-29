import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GarageOpexRoute } from "./GarageOpexRoute";

const permission = vi.hoisted(() => ({ cashflow: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => permission.cashflow,
}));
vi.mock("@/v2/modules/operating-expenses-garage", () => ({
  OPEX_GARAGE_EMBEDDED_TAB: "opex",
  OpexGarageListPage: () => <div data-testid="opex-standalone" />,
}));

describe("GarageOpexRoute", () => {
  const redirect = vi.fn();
  beforeEach(() => redirect.mockReset());

  it("có quyền thu chi Garage: chuyển sang tab Chi phí vận hành của Thu chi & công nợ", () => {
    permission.cashflow = true;
    render(<GarageOpexRoute redirect={redirect} />);
    expect(redirect).toHaveBeenCalledWith("/cashflow-garage?tab=opex");
    expect(screen.queryByTestId("opex-standalone")).toBeNull();
  });

  it("không mở được Thu chi & công nợ: vẫn dùng trang chi phí riêng, không chuyển hướng", () => {
    permission.cashflow = false;
    render(<GarageOpexRoute redirect={redirect} />);
    expect(redirect).not.toHaveBeenCalled();
    expect(screen.getByTestId("opex-standalone")).toBeInTheDocument();
  });
});
