import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import {
  PERIOD,
  renderWithQuery,
  sampleGrid,
} from "../../../test/attendance.fixtures";

const api = vi.hoisted(() => ({
  grid: vi.fn(),
  saveCells: vi.fn(),
  setStandardDays: vi.fn(),
  lock: vi.fn(),
  reopen: vi.fn(),
  template: vi.fn(),
  importFile: vi.fn(),
}));
vi.mock("../../../api/attendanceApi", () => ({ attendanceApi: api }));
import "../../../attendance.locale";
import { AttendanceSheetPanel } from "./AttendanceSheetPanel";

const SHEET = { period: PERIOD, branchId: "dt" };
const show = (canUpdate = true, canApprove = true) =>
  renderWithQuery(
    <AttendanceSheetPanel
      {...SHEET}
      canUpdate={canUpdate}
      canApprove={canApprove}
    />,
  );
const cell = (name: string) => screen.findByRole("button", { name });

describe("AttendanceSheetPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.grid.mockResolvedValue(sampleGrid());
    api.saveCells.mockResolvedValue({});
  });

  it("bấm ô trống, chọn ký hiệu thì lưu ngay một ô và đóng", async () => {
    show();
    fireEvent.click(await cell("Nguyễn Văn An, ngày 4: chưa chấm"));
    const editor = await screen.findByTestId("attendance-cell-editor");
    fireEvent.click(within(editor).getByRole("button", { name: /Nửa công/ }));
    await waitFor(() =>
      expect(api.saveCells).toHaveBeenCalledWith(SHEET, [
        { employeeId: "nv1", day: 4, code: "N", overtimeHours: 0 },
      ]),
    );
    await waitFor(() =>
      expect(screen.queryByTestId("attendance-cell-editor")).toBeNull(),
    );
  });

  it("đổi ký hiệu giữ giờ tăng ca; xóa ô gửi code null", async () => {
    show();
    fireEvent.click(await cell("Nguyễn Văn An, ngày 2: X+2"));
    fireEvent.click(await screen.findByRole("button", { name: /Nửa công/ }));
    await waitFor(() =>
      expect(api.saveCells).toHaveBeenLastCalledWith(SHEET, [
        { employeeId: "nv1", day: 2, code: "N", overtimeHours: 2 },
      ]),
    );
    await waitFor(() =>
      expect(screen.queryByTestId("attendance-cell-editor")).toBeNull(),
    );
    fireEvent.click(await cell("Nguyễn Văn An, ngày 2: X+2"));
    fireEvent.click(await screen.findByRole("button", { name: "Xóa ô" }));
    await waitFor(() =>
      expect(api.saveCells).toHaveBeenLastCalledWith(SHEET, [
        { employeeId: "nv1", day: 2, code: null },
      ]),
    );
  });

  it("ngày đã chấm ở chi nhánh khác thì không bấm được", async () => {
    show();
    expect(
      await cell("Trần Thị Bình, ngày 2: X. Đã chấm ở Lê Văn Lương"),
    ).toBeDisabled();
  });

  it("chốt: cảnh báo số ngày chưa chấm, chỉ chạy sau khi xác nhận", async () => {
    api.lock.mockResolvedValue({});
    show();
    fireEvent.click(await cell("Chốt công"));
    expect(
      await screen.findByText(/Còn 49 ngày chưa chấm/),
    ).toBeInTheDocument();
    expect(api.lock).not.toHaveBeenCalled();
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Chốt công",
      }),
    );
    await waitFor(() => expect(api.lock).toHaveBeenCalledWith(SHEET));
  });

  it("đã chốt: chỉ xem, bỏ chốt phải có lý do", async () => {
    api.grid.mockResolvedValue(sampleGrid({ status: "LOCKED" }));
    api.reopen.mockResolvedValue({});
    show();
    fireEvent.click(await cell("Bỏ chốt"));
    expect(screen.queryByRole("button", { name: "Nạp Excel" })).toBeNull();
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(within(dialog).getByRole("textbox"), {
      target: { value: "sai công" },
    });
    const buttons = within(dialog).getAllByRole("button");
    fireEvent.click(buttons.find((b) => /Xác nhận/.test(b.textContent ?? ""))!);
    await waitFor(() =>
      expect(api.reopen).toHaveBeenCalledWith("s1", "sai công"),
    );
  });

  it("chỉ có quyền xem: không có nút nào, ô không bấm được", async () => {
    show(false, false);
    expect(await cell("Nguyễn Văn An, ngày 4: chưa chấm")).toBeDisabled();
    for (const name of ["Nạp Excel", "Chốt công"])
      expect(screen.queryByRole("button", { name })).toBeNull();
  });
});
