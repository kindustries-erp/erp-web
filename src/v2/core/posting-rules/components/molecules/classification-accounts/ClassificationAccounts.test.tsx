import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { postingRulesV2Api } from "../../../api/postingRulesApi";
import { ClassificationAccounts } from "./ClassificationAccounts";

const line = (side: "DEBIT" | "CREDIT", accountCode: string) => ({
  side,
  accountSource: "FIXED" as const,
  accountId: accountCode,
  accountCode,
  accountName: `TK ${accountCode}`,
  amountBase: "TOTAL" as const,
});

const rule = {
  id: "r1",
  scope: "INVOICE" as const,
  direction: "IN" as const,
  classificationCode: "PARTS",
  note: null,
  isActive: true,
  updatedAt: "",
  lines: [line("DEBIT", "1561"), line("CREDIT", "331")],
};

const renderFor = (classificationCode: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ClassificationAccounts
        scope="INVOICE"
        direction="IN"
        classificationCode={classificationCode}
      />
    </QueryClientProvider>,
  );

describe("ClassificationAccounts", () => {
  beforeEach(() => {
    vi.spyOn(postingRulesV2Api, "listAll").mockResolvedValue([rule]);
  });

  it("hiện tài khoản Nợ, Có của phân loại", async () => {
    renderFor("PARTS");
    expect(await screen.findByText(/1561 TK 1561/)).toBeTruthy();
    expect(screen.getByText(/331 TK 331/)).toBeTruthy();
  });

  it("chưa có quy tắc thì báo và mở tab chưa cấu hình", async () => {
    const push = vi.spyOn(window.history, "pushState");
    renderFor("KHAC");
    fireEvent.click(await screen.findByRole("button"));
    expect(screen.getByTestId("classification-accounts").textContent).toMatch(
      /Chưa cấu hình|Not configured/,
    );
    expect(push).toHaveBeenCalledWith(
      null,
      "",
      "/posting-rules-finance?tab=missing",
    );
  });
});
