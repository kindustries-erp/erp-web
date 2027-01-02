import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithQuery, sampleSummary } from "../../../test/payroll.fixtures";

const api = vi.hoisted(() => ({ summary: vi.fn() }));
vi.mock("../../../api/payrollApi", () => ({ payrollApi: api }));
import "../../../payroll.locale";
import { PayrollSummaryPanel } from "./PayrollSummaryPanel";

const pick = async (name: string, option: string) => {
  fireEvent.click(screen.getByRole("combobox", { name }));
  fireEvent.click(await screen.findByRole("option", { name: option }));
};

describe("PayrollSummaryPanel", () => {
  beforeEach(() => {
    api.summary.mockReset();
    api.summary.mockResolvedValue(sampleSummary());
  });

  it("mặc định tháng đang xem theo chi nhánh; đổi sang từ đầu năm theo tháng", async () => {
    renderWithQuery(<PayrollSummaryPanel period="2027-03" />);
    expect((await screen.findAllByText("ĐT · Đào Trí")).length).toBeGreaterThan(
      0,
    );
    expect(api.summary).toHaveBeenCalledWith({
      from: "2027-03",
      to: "2027-03",
      groupBy: "BRANCH",
    });
    await pick("Khoảng thời gian", "Từ đầu năm");
    await pick("Gộp theo", "Tháng");
    await waitFor(() =>
      expect(api.summary).toHaveBeenLastCalledWith({
        from: "2027-01",
        to: "2027-03",
        groupBy: "MONTH",
      }),
    );
  });

  it("phòng ban trống có nhãn riêng; không được xem chi phí chịu thì bỏ cột", async () => {
    const summary = sampleSummary();
    api.summary.mockResolvedValue({
      ...summary,
      groupBy: "DEPARTMENT",
      rows: [{ ...summary.rows[0], key: "", label: "", costBorne: null }],
    });
    renderWithQuery(<PayrollSummaryPanel period="2027-01" />);
    expect(
      (await screen.findAllByText("Chưa khai phòng ban")).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText("Chi phí chi nhánh chịu")).toBeNull();
  });
});
