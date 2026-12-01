import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { V2StatusBar } from "./V2StatusBar";

describe("V2StatusBar Molecule", () => {
  it("renders with 28px height, breadcrumbs and branch badge", () => {
    const handleBranch = vi.fn();

    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Bán hàng" }, { label: "Đơn bán hàng" }]}
        branchName="Chi nhánh Sài Gòn"
        companyName="Enterprise HQ"
        onBranchClick={handleBranch}
      />,
    );

    const statusBar = screen.getByTestId("v2-status-bar");
    expect(statusBar).toBeInTheDocument();
    expect(statusBar).toHaveClass("h-7");

    expect(screen.getByText("Bán hàng")).toBeInTheDocument();
    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.getByText("Chi nhánh Sài Gòn")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Chi nhánh: Chi nhánh Sài Gòn" }),
    );
    expect(handleBranch).toHaveBeenCalledTimes(1);
  });

  it("renders statusActions when provided", () => {
    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Kho" }]}
        statusActions={<span data-testid="custom-action">Sync OK</span>}
      />,
    );

    expect(screen.getByTestId("custom-action")).toBeInTheDocument();
  });

  it("renders footer utilities with clock/date at outermost right and locale-aware date", () => {
    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Hệ thống" }, { label: "Phân quyền" }]}
        openTabCount={4}
        timezone="Asia/Ho_Chi_Minh"
      />,
    );

    expect(screen.getByText(/4 tabs/i)).toBeInTheDocument();
    const utilities = screen.getByTestId("v2-status-bar-utilities");
    const clock = screen.getByTestId("status-bar-clock");
    const localeBtn = screen.getByRole("button", { name: /Đổi ngôn ngữ/i });

    expect(clock).toBeInTheDocument();
    expect(screen.getByTestId("status-bar-time").textContent).toMatch(
      /^\d{2}:\d{2}:\d{2}$/,
    );
    expect(screen.getByTestId("status-bar-date").textContent).toMatch(
      /\d{2}\/\d{2}\/\d{4}/,
    );
    expect(screen.getByTestId("status-bar-timezone").textContent).toContain(
      "GMT+7",
    );
    expect(
      localeBtn.compareDocumentPosition(clock) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(utilities.lastElementChild).toBe(clock);

    expect(
      screen.getByRole("button", { name: /Chuyển giao diện/i }),
    ).toBeInTheDocument();

    fireEvent.click(localeBtn);
    expect(screen.getByTestId("status-bar-date").textContent).toMatch(
      /[A-Za-z]{3},\s[A-Za-z]{3}\s\d{2},\s\d{4}/,
    );
  });
});
