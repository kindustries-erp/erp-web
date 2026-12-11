import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import "../../../cashflowManagement.locale";
import { seededCashflowClient } from "../../../drawers/cashflow-management-drawer/cashflowManagementDrawer.fixtures";
import { CashflowManagementAccountFilter } from "./CashflowManagementAccountFilter";

describe("CashflowManagementAccountFilter", () => {
  it.each([
    ["BANK", /TCB 1903/, "a1"],
    ["CASH", /Quỹ văn phòng/, "c1"],
  ] as const)("%s: chọn đúng danh mục", async (sourceType, option, id) => {
    const onChange = vi.fn();
    render(
      <QueryClientProvider client={seededCashflowClient()}>
        <CashflowManagementAccountFilter
          sourceType={sourceType}
          value={null}
          onChange={onChange}
        />
      </QueryClientProvider>,
    );
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByText(option));
    expect(onChange).toHaveBeenCalledWith(id);
  });
});
