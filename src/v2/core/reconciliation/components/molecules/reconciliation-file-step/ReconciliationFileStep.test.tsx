import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReconciliationFileStep } from "./ReconciliationFileStep";

const base = {
  defaultFrom: "2026-12-01",
  defaultTo: "2026-12-31",
  canUpload: false,
  exporting: false,
  uploading: false,
  onUpload: vi.fn(),
  onReject: vi.fn(),
};

describe("ReconciliationFileStep", () => {
  it("không có tài khoản: ẩn ô tài khoản, tải theo kỳ", () => {
    const onExport = vi.fn();
    render(<ReconciliationFileStep {...base} onExport={onExport} />);
    expect(screen.queryByRole("combobox")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Tải file Excel/ }));
    expect(onExport).toHaveBeenCalledWith({
      accountId: null,
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
    });
  });

  it("phạm vi cố định: ẩn khoảng ngày, nút tải vẫn bấm được khi không có ngày", () => {
    const onExport = vi.fn();
    render(
      <ReconciliationFileStep
        {...base}
        defaultFrom=""
        defaultTo=""
        hideRange
        onExport={onExport}
      />,
    );
    expect(screen.queryByLabelText("Khoảng ngày")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Tải file Excel/ }));
    expect(onExport).toHaveBeenCalledWith({
      accountId: null,
      dateFrom: "",
      dateTo: "",
    });
  });
});
