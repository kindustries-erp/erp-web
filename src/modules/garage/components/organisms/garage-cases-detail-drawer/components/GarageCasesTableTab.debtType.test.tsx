import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GarageCasesTableTab } from "./GarageCasesTableTab";
import type { GarageCaseDetailRow } from "./GarageCasesTableTab.type";

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const row = (
  no: string,
  remaining: number,
  remainingCost: number,
): GarageCaseDetailRow => ({
  rowKey: no,
  id: no,
  soChungTu: no,
  bienSoXe: "51K-12345",
  khachHangName: "Công ty ABC",
  payerType: "KH",
  partnerType: "enterprise",
  debtorName: "Công ty ABC",
  billed: 10000000,
  paid: 10000000 - remaining,
  remaining,
  cost: 5000000,
  paidCost: 5000000 - remainingCost,
  remainingCost,
});

const cases = [
  row("SC-001", 4000000, 3000000),
  row("SC-002", 2000000, 0),
  row("SC-003", 0, 1000000),
];

describe("GarageCasesTableTab: Phải thu / Phải trả ở drawer công nợ", () => {
  it("chuyển chiều công nợ qua nút Phải thu / Phải trả", () => {
    const onDebtTypeChange = vi.fn();
    render(
      <GarageCasesTableTab cases={cases} onDebtTypeChange={onDebtTypeChange} />,
      { wrapper: createWrapper() },
    );

    expect(
      screen.getByText("Danh sách phiếu còn phải thu"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Phải trả/i }));
    expect(onDebtTypeChange).toHaveBeenCalledWith("payables");
  });

  it("chiều phải trả lọc và đếm theo chi phí còn nợ", () => {
    render(<GarageCasesTableTab cases={cases} debtType="payables" />, {
      wrapper: createWrapper(),
    });

    expect(
      screen.getByText("Danh sách phiếu còn phải chi"),
    ).toBeInTheDocument();
    expect(screen.getByText("SC-001")).toBeInTheDocument();
    expect(screen.getByText("SC-003")).toBeInTheDocument();
    expect(screen.queryByText("SC-002")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Tất cả/i })).toHaveTextContent("2");
    expect(screen.getByText("Đối tượng của phiếu")).toBeInTheDocument();
  });
});
