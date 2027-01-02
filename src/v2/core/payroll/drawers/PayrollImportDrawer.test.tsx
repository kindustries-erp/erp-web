import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { BRANCHES, PERIOD, renderWithQuery } from "../test/payroll.fixtures";

const api = vi.hoisted(() => ({ importFile: vi.fn(), template: vi.fn() }));
vi.mock("../api/payrollApi", () => ({ payrollApi: api }));
import "../payroll.locale";
import { PayrollImportDrawer } from "./PayrollImportDrawer";

const SHEET = { period: PERIOD, branchId: "dt" };
const file = new File(["x"], "luong.xlsx");
const result = (over = {}) => ({
  dryRun: true,
  totalRows: 2,
  errorCount: 0,
  warningCount: 0,
  errors: [],
  warnings: [],
  employees: 2,
  ...over,
});

function show() {
  const onClose = vi.fn();
  renderWithQuery(
    <PayrollImportDrawer
      kind="profiles"
      period={PERIOD}
      branch={BRANCHES[1]}
      onClose={onClose}
    />,
  );
  fireEvent.change(
    document.querySelector<HTMLInputElement>('input[type="file"]')!,
    { target: { files: [file] } },
  );
  return onClose;
}

describe("PayrollImportDrawer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("kiểm tra trước, bấm nạp mới ghi", async () => {
    api.importFile.mockResolvedValue(result());
    const onClose = show();
    await waitFor(() =>
      expect(api.importFile).toHaveBeenCalledWith(
        "profiles",
        SHEET,
        file,
        true,
      ),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Nạp 2 người" }));
    await waitFor(() =>
      expect(api.importFile).toHaveBeenLastCalledWith(
        "profiles",
        SHEET,
        file,
        false,
      ),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("còn lỗi thì khóa nút nạp", async () => {
    api.importFile.mockResolvedValue(
      result({
        errorCount: 1,
        errors: [{ row: 3, column: "Lương tháng", message: "phải là số" }],
      }),
    );
    show();
    expect(await screen.findByText("phải là số")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nạp 2 người" })).toBeDisabled();
  });
});
