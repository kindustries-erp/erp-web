import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvoiceXmlImportPanel } from "./InvoiceXmlImportPanel";
import type { InvoiceXmlImportPanelProps } from "./InvoiceXmlImportPanel";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_key: string, fallback?: string | Record<string, unknown>) => {
      if (typeof fallback !== "object") return fallback ?? _key;
      return String(fallback.defaultValue).replace(
        /\{\{(\w+)\}\}/g,
        (_m, k: string) => String(fallback[k]),
      );
    },
    locale: "vi",
  }),
}));

const base: InvoiceXmlImportPanelProps = {
  step: "select",
  files: [],
  onAdd: vi.fn(),
  onRemove: vi.fn(),
  canEdit: true,
  progress: { status: "idle", progress: 0, logs: [], terminal: true },
  progressLabels: { empty: "Chưa có nhật ký" },
  resultRows: null,
};

describe("InvoiceXmlImportPanel", () => {
  it("bước chọn tệp: có ô chọn file, chưa có terminal", () => {
    render(<InvoiceXmlImportPanel {...base} />);
    expect(document.querySelector('input[type="file"]')).not.toBeNull();
    expect(screen.queryByText("Chưa có nhật ký")).toBeNull();
  });

  it("không có quyền sửa thì ô chọn file bị khóa", () => {
    render(<InvoiceXmlImportPanel {...base} canEdit={false} />);
    const input = document.querySelector('input[type="file"]');
    expect(input === null || (input as HTMLInputElement).disabled).toBe(true);
  });

  it("đang nhập: ẩn ô chọn file, hiện terminal và dòng tổng kết", () => {
    render(
      <InvoiceXmlImportPanel
        {...base}
        step="result"
        progress={{
          status: "done",
          progress: 100,
          logs: [{ at: Date.now(), message: "Đã lưu HĐ 12" }],
          terminal: true,
        }}
        resultRows={[{ key: "created", label: "Thêm mới", value: "1" }]}
      />,
    );
    expect(document.querySelector('input[type="file"]')).toBeNull();
    expect(screen.getByText("Đã lưu HĐ 12")).toBeInTheDocument();
    expect(screen.getByText("Thêm mới")).toBeInTheDocument();
  });
});
