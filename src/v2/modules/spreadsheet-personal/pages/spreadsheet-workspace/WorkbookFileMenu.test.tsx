import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkbookFileMenu } from "./WorkbookFileMenu";

function setup() {
  const props = {
    isSaving: false,
    isExporting: false,
    onNew: vi.fn(),
    onOpenDrawer: vi.fn(),
    onImportFile: vi.fn(),
    onExportExcel: vi.fn(),
    onSave: vi.fn(),
  };
  render(<WorkbookFileMenu {...props} />);
  return props;
}

describe("WorkbookFileMenu", () => {
  it("groups file actions under the File menu", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: /tệp|file/i }));

    expect(screen.getByText(/tạo mới|new/i)).toBeInTheDocument();
    expect(screen.getByText(/danh sách đã lưu|saved/i)).toBeInTheDocument();
    expect(screen.getByText(/nhập excel|import/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/xuất excel|export/i));
    expect(props.onExportExcel).toHaveBeenCalledTimes(1);
  });

  it("keeps Save as a separate button", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: /^(lưu|save)$/i }));
    expect(props.onSave).toHaveBeenCalledTimes(1);
  });
});
