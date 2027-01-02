import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import {
  PERIOD,
  renderWithQuery,
  sampleLine,
  sampleSheet,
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
const can = vi.hoisted(() => ({ journal: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => can.journal,
}));
import "../../../payroll.locale";
import { PayrollSheetPanel } from "./PayrollSheetPanel";

const SHEET = { period: PERIOD, branchId: "dt" };
const onOpenProfiles = vi.fn();
const show = (can = true) =>
  renderWithQuery(
    <PayrollSheetPanel
      {...SHEET}
      canUpdate={can}
      canApprove={can}
      onOpenProfiles={onOpenProfiles}
    />,
  );
const button = (name: string) => screen.findByRole("button", { name });

describe("PayrollSheetPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    can.journal = true;
    api.sheet.mockResolvedValue(sampleSheet());
  });

  it("còn việc thiếu thì nêu rõ và khóa nút chốt", async () => {
    api.sheet.mockResolvedValue(
      sampleSheet({
        blockers: ["Bảng công chưa chốt"],
        missing: [sampleLine({ fullName: "Trần Thị Bình" })],
      }),
    );
    show();
    expect(await screen.findByText("Bảng công chưa chốt")).toBeInTheDocument();
    expect(screen.getByText(/1 nhân viên .*Trần Thị Bình/)).toBeInTheDocument();
    expect(await button("Chốt lương")).toBeDisabled();
  });

  it("chốt sau khi xác nhận số người và thực lĩnh", async () => {
    api.lock.mockResolvedValue({});
    show();
    fireEvent.click(await button("Chốt lương"));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("1 người, thực lĩnh 15.260.241 đ");
    expect(api.lock).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Chốt lương" }));
    await waitFor(() => expect(api.lock).toHaveBeenCalledWith(SHEET));
  });

  it("bấm một người: phiếu lương, chỉ gửi khoản vừa sửa", async () => {
    api.saveItems.mockResolvedValue({});
    show();
    fireEvent.click((await screen.findAllByText(/Nguyễn Văn An · NV1/))[0]);
    const editor = await screen.findByTestId("pay-items-editor");
    const bonus = within(editor).getByRole("textbox", { name: "Thưởng" });
    fireEvent.focus(bonus);
    fireEvent.change(bonus, { target: { value: "500000" } });
    fireEvent.blur(bonus);
    fireEvent.click(await button("Lưu"));
    await waitFor(() =>
      expect(api.saveItems).toHaveBeenCalledWith(SHEET, [
        { employeeId: "nv1", kind: "BONUS", amount: 500_000, note: null },
      ]),
    );
  });

  it("đã chốt: không sửa được, bỏ chốt phải có lý do", async () => {
    api.sheet.mockResolvedValue(sampleSheet({ status: "LOCKED", runId: "r1" }));
    api.reopen.mockResolvedValue({});
    show();
    fireEvent.click(await button("Bỏ chốt"));
    expect(
      screen.queryByRole("button", { name: "Nạp khoản phát sinh" }),
    ).toBeNull();
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(within(dialog).getByRole("textbox"), {
      target: { value: "sai thưởng" },
    });
    fireEvent.click(
      within(dialog)
        .getAllByRole("button")
        .find((b) => /Xác nhận/.test(b.textContent ?? ""))!,
    );
    await waitFor(() =>
      expect(api.reopen).toHaveBeenCalledWith("r1", "sai thưởng"),
    );
  });

  it("đã chốt: mở đúng bút toán; không có quyền sổ thì không có nút", async () => {
    api.sheet.mockResolvedValue(
      sampleSheet({
        status: "LOCKED",
        runId: "r1",
        journal: { id: "j1", status: "PENDING" },
      }),
    );
    const { unmount } = show();
    fireEvent.click(await button("Mở bút toán"));
    expect(window.location.pathname + window.location.search).toBe(
      "/journal-entries-finance?open=j1",
    );
    unmount();
    can.journal = false;
    show();
    await button("Bỏ chốt");
    expect(screen.queryByRole("button", { name: "Mở bút toán" })).toBeNull();
  });

  it("chỉ xem: còn nút xuất Excel; bảng trống thì dẫn sang hồ sơ lương", async () => {
    const { unmount } = show(false);
    await button("Xuất Excel");
    expect(screen.queryByRole("button", { name: "Chốt lương" })).toBeNull();
    unmount();
    api.sheet.mockResolvedValue(sampleSheet({ lines: [] }));
    show();
    fireEvent.click(await button("Mở hồ sơ lương"));
    expect(onOpenProfiles).toHaveBeenCalled();
  });
});
