import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { PERIOD, renderWithQuery } from "../test/attendance.fixtures";

const api = vi.hoisted(() => ({ importFile: vi.fn(), template: vi.fn() }));
vi.mock("../api/attendanceApi", () => ({ attendanceApi: api }));
import "../attendance.locale";
import { AttendanceImportDrawer } from "./AttendanceImportDrawer";

const SHEET = { period: PERIOD, branchId: "dt" };
const result = (over = {}) => ({
  dryRun: true,
  totalRows: 2,
  errorCount: 0,
  warningCount: 0,
  errors: [],
  warnings: [],
  employees: 2,
  cells: 52,
  ...over,
});
const file = new File(["x"], "cong.xlsx");

function show() {
  const onClose = vi.fn();
  renderWithQuery(
    <AttendanceImportDrawer
      period={PERIOD}
      branch={{ id: "dt", code: "ĐT", name: "Đào Trí" }}
      onClose={onClose}
    />,
  );
  fireEvent.change(
    document.querySelector<HTMLInputElement>('input[type="file"]')!,
    { target: { files: [file] } },
  );
  return onClose;
}

describe("AttendanceImportDrawer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chọn file thì kiểm tra trước, bấm nạp mới ghi", async () => {
    api.importFile.mockResolvedValue(result());
    const onClose = show();
    await waitFor(() =>
      expect(api.importFile).toHaveBeenCalledWith(SHEET, file, true),
    );
    const submit = await screen.findByRole("button", {
      name: "Nạp 52 ô công",
    });
    fireEvent.click(submit);
    await waitFor(() =>
      expect(api.importFile).toHaveBeenLastCalledWith(SHEET, file, false),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("còn lỗi thì khóa nút nạp và hiện từng dòng", async () => {
    api.importFile.mockResolvedValue(
      result({
        errorCount: 1,
        errors: [{ row: 3, column: "5", message: 'Không hiểu "ZZ"' }],
      }),
    );
    show();
    expect(await screen.findByText('Không hiểu "ZZ"')).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Nạp 52 ô công" }),
    ).toBeDisabled();
  });
});
