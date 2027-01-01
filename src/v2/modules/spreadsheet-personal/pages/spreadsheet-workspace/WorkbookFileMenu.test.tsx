import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkbookFileMenu } from "./WorkbookFileMenu";

function setup() {
  const props = {
    isSaving: false,
    onNew: vi.fn(),
    onOpenDrawer: vi.fn(),
    onImportFile: vi.fn(),
    download: <span>nút tải</span>,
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
    expect(screen.queryByText(/xuất excel|export/i)).toBeNull();
    expect(screen.getByText("nút tải")).toBeInTheDocument();
    fireEvent.click(screen.getByText(/tạo mới|new/i));
    expect(props.onNew).toHaveBeenCalledTimes(1);
  });

  it("keeps Save as a separate button", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: /^(lưu|save)$/i }));
    expect(props.onSave).toHaveBeenCalledTimes(1);
  });
});
