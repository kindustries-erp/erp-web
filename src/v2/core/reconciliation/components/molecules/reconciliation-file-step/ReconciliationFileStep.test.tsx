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

  it("theo tháng: chọn tháng khác thì gửi trọn tháng đó", () => {
    const onExport = vi.fn();
    render(<ReconciliationFileStep {...base} onExport={onExport} />);
    fireEvent.click(screen.getByRole("button", { name: "Kỳ: Tháng 12/2026" }));
    fireEvent.click(screen.getByRole("button", { name: "Tháng 2" }));
    expect(
      screen.getByText("File lấy dữ liệu từ 01/02/2026 đến 28/02/2026"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Tải file Excel/ }));
    expect(onExport).toHaveBeenCalledWith({
      accountId: null,
      dateFrom: "2026-02-01",
      dateTo: "2026-02-28",
    });
  });

  it("tùy chỉnh: bắt đầu từ tháng đang chọn; quay lại Theo tháng thì lấy trọn tháng", () => {
    render(<ReconciliationFileStep {...base} onExport={vi.fn()} />);
    fireEvent.click(screen.getByRole("tab", { name: "Tùy chỉnh" }));
    expect(screen.getByLabelText("Khoảng ngày")).toHaveTextContent(
      "01/12/2026 đến 31/12/2026",
    );
    fireEvent.click(screen.getByRole("tab", { name: "Theo tháng" }));
    expect(
      screen.getByRole("button", { name: "Kỳ: Tháng 12/2026" }),
    ).toBeInTheDocument();
  });

  it("khoảng ngày thiếu một đầu thì mở ở Tùy chỉnh và khóa nút tải", () => {
    render(
      <ReconciliationFileStep {...base} defaultTo="" onExport={vi.fn()} />,
    );
    expect(screen.getByLabelText("Khoảng ngày")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Tải file Excel/ }),
    ).toBeDisabled();
    expect(
      screen.getByText("Chọn đủ từ ngày và đến ngày để tải file"),
    ).toBeInTheDocument();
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
    expect(screen.queryByRole("tab")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Tải file Excel/ }));
    expect(onExport).toHaveBeenCalledWith({
      accountId: null,
      dateFrom: "",
      dateTo: "",
    });
  });

  it("có đường web: hai cách dùng chung một kỳ", () => {
    const onOpenWeb = vi.fn();
    render(
      <ReconciliationFileStep
        {...base}
        onExport={vi.fn()}
        onOpenWeb={onOpenWeb}
      />,
    );
    expect(screen.getByRole("button", { name: /Tải file/ })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Đối soát trên web" }));
    expect(onOpenWeb).toHaveBeenCalledWith({
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
    });
  });
});
