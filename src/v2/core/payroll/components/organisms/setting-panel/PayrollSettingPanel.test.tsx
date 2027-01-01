import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import {
  PERIOD,
  renderWithQuery,
  sampleSetting,
} from "../../../test/payroll.fixtures";

const api = vi.hoisted(() => ({
  sheet: vi.fn(),
  lock: vi.fn(),
  reopen: vi.fn(),
  saveItems: vi.fn(),
  profiles: vi.fn(),
  history: vi.fn(),
  saveProfile: vi.fn(),
  removeProfile: vi.fn(),
  settings: vi.fn(),
  saveSetting: vi.fn(),
  approveSetting: vi.fn(),
  importFile: vi.fn(),
}));
vi.mock("../../../api/payrollApi", () => ({ payrollApi: api }));
import "../../../payroll.locale";
import { PayrollSettingPanel } from "./PayrollSettingPanel";

const show = (can = true, period = PERIOD) =>
  renderWithQuery(
    <PayrollSettingPanel period={period} canUpdate={can} canApprove={can} />,
  );

describe("PayrollSettingPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.settings.mockResolvedValue([sampleSetting()]);
    api.approveSetting.mockResolvedValue({});
    api.saveSetting.mockResolvedValue({});
  });

  it("duyệt sau khi đọc lại tỷ lệ", async () => {
    show();
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Duyệt" }))[0],
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("đóng 10,5%, công ty đóng 21,5%");
    fireEvent.click(within(dialog).getByRole("button", { name: "Duyệt" }));
    await waitFor(() =>
      expect(api.approveSetting.mock.calls[0][0]).toEqual(sampleSetting()),
    );
  });

  it("thêm mức mới chép số của bộ gần nhất cho tháng đang xem", async () => {
    show(true, "2027-02");
    fireEvent.click(
      await screen.findByRole("button", { name: "Thêm mức mới" }),
    );
    const rate = await screen.findByRole("textbox", {
      name: "Tai nạn lao động",
    });
    fireEvent.focus(rate);
    fireEvent.change(rate, { target: { value: "0,3" } });
    fireEvent.blur(rate);
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(api.saveSetting).toHaveBeenCalled());
    const { rules } = sampleSetting();
    expect(api.saveSetting.mock.calls[0][0]).toEqual({
      effectiveFrom: "2027-02",
      note: null,
      rules: { ...rules, employer: { ...rules.employer, accident: 0.3 } },
    });
  });

  it("không có quyền thì chỉ xem", async () => {
    show(false);
    fireEvent.click((await screen.findAllByRole("button", { name: "Xem" }))[0]);
    await screen.findByText("Biểu thuế lũy tiến theo tháng");
    const drawer = screen.getByRole("dialog");
    expect(within(drawer).queryAllByRole("textbox")).toEqual([]);
    expect(drawer).toHaveTextContent("15.500.000");
    for (const name of ["Duyệt", "Thêm mức mới", "Lưu", "Thêm bậc"])
      expect(screen.queryByRole("button", { name })).toBeNull();
  });
});
