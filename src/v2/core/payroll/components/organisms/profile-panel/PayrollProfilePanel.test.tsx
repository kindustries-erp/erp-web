import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import {
  BRANCHES,
  PERIOD,
  renderWithQuery,
  sampleProfiles,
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
import { PayrollProfilePanel } from "./PayrollProfilePanel";

const show = (canUpdate = true) =>
  renderWithQuery(
    <PayrollProfilePanel
      period={PERIOD}
      branch={BRANCHES[1]}
      branches={BRANCHES}
      canUpdate={canUpdate}
    />,
  );
const open = async (name: RegExp) =>
  fireEvent.click((await screen.findAllByText(name))[0]);

describe("PayrollProfilePanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.profiles.mockResolvedValue(sampleProfiles());
    api.history.mockResolvedValue([sampleProfiles()[0].profile]);
    api.saveProfile.mockResolvedValue({});
    api.removeProfile.mockResolvedValue({});
  });

  it("lưu hồ sơ của người đã có lương, giữ tỷ lệ chia chi phí", async () => {
    show();
    expect(
      (await screen.findAllByText("ĐT 60%, PQ 40%")).length,
    ).toBeGreaterThan(0);
    await open(/Nguyễn Văn An/);
    const salary = await screen.findByRole("textbox", { name: "Lương tháng" });
    fireEvent.focus(salary);
    fireEvent.change(salary, { target: { value: "16000000" } });
    fireEvent.blur(salary);
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(api.saveProfile).toHaveBeenCalled());
    expect(api.saveProfile.mock.calls[0][0]).toMatchObject({
      employeeId: "nv1",
      branchId: "dt",
      effectiveFrom: PERIOD,
      baseSalary: 16_000_000,
      costSplits: [{ percent: 60 }, { percent: 40 }],
    });
  });

  it("thiếu lương thì báo ở ô, không gọi API", async () => {
    show();
    await open(/Trần Thị Bình/);
    fireEvent.click(await screen.findByRole("button", { name: "Lưu" }));
    expect(await screen.findByText("Nhập lương tháng")).toBeInTheDocument();
    expect(api.saveProfile).not.toHaveBeenCalled();
  });

  it("người do chi nhánh khác trả: chỉ hiện tên chi nhánh, không mở được", async () => {
    show();
    expect(
      (await screen.findAllByText("Phổ Quang trả lương")).length,
    ).toBeGreaterThan(0);
    await open(/Lê Văn Cường/);
    expect(screen.queryByRole("button", { name: "Lưu" })).toBeNull();
  });

  it("xóa một lần đổi lương phải xác nhận", async () => {
    show();
    await open(/Nguyễn Văn An/);
    fireEvent.click(
      await screen.findByRole("button", { name: "Xóa bản từ tháng 01/2027" }),
    );
    const dialogs = await screen.findAllByRole("dialog");
    const confirm = dialogs.find((d) =>
      d.textContent?.includes("Xóa hồ sơ lương từ tháng 01/2027"),
    )!;
    expect(api.removeProfile).not.toHaveBeenCalled();
    fireEvent.click(within(confirm).getByRole("button", { name: "Xóa" }));
    await waitFor(() => expect(api.removeProfile).toHaveBeenCalledWith("p1"));
  });

  it("chỉ xem: không có nút nạp, không có nút lưu", async () => {
    show(false);
    await open(/Nguyễn Văn An/);
    await screen.findByText("Các lần đổi lương");
    const drawer = screen.getByRole("dialog");
    expect(within(drawer).queryAllByRole("textbox")).toEqual([]);
    expect(within(drawer).queryAllByRole("combobox")).toEqual([]);
    expect(drawer).toHaveTextContent("15.000.000");
    for (const name of ["Nạp Excel", "Lưu"])
      expect(screen.queryByRole("button", { name })).toBeNull();
  });
});
