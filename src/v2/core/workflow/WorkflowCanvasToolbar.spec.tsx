import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReactFlowProvider } from "@xyflow/react";

import { WorkflowCanvasVariant } from "./WorkflowCanvas.type";
import {
  WorkflowCanvasToolbar,
  type WorkflowCanvasToolbarLabels,
} from "./WorkflowCanvasToolbar";

vi.mock("@/core/i18n", () => ({
  useT: () => (key: string, fallback?: string) => fallback ?? key,
}));

const LABELS: WorkflowCanvasToolbarLabels = {
  zoomIn: "Phóng to",
  zoomOut: "Thu nhỏ",
  fit: "Vừa khung",
  enterFullscreen: "Toàn màn hình",
  exitFullscreen: "Thoát toàn màn hình",
  showRead: "Luồng đọc dữ liệu",
  hideRead: "Ẩn luồng đọc",
  step: "Số thứ tự",
  solidArrow: "Luồng chính",
  dashedArrow: "Cần xác minh",
  readArrow: "Chỉ đọc",
  completed: "Kết thúc",
  cancelled: "Hủy",
  canvasLabel: "Sơ đồ:",
  versionLabel: "Phiên bản:",
  flowsLabel: "Luồng tự động:",
  flowAll: "Tất cả luồng",
  flowAllHint: "Hiển thị mọi luồng",
  clearSelection: "Bỏ chọn thẻ",
};

const FLOWS = [
  {
    id: "forecast",
    letter: "A",
    color: "#059669",
    title: "Sinh Dự thu",
    description: "Tự sinh Dự thu khi phiếu Kết thúc",
  },
  {
    id: "opex",
    letter: "B",
    color: "#EA580C",
    title: "Ghi OPEX",
    description: "Tự ghi OPEX khi lưu phiếu chi",
  },
];

/** Có `onFit` thì nút "Vừa khung" dùng cách của khung (vừa chiều ngang). */
it('nút "Vừa khung" gọi onFit khi được truyền', () => {
  const onFit = vi.fn();
  renderToolbar({ onFit });
  fireEvent.click(screen.getByRole("button", { name: "Vừa khung" }));
  expect(onFit).toHaveBeenCalledOnce();
});

function renderToolbar(
  overrides: Partial<React.ComponentProps<typeof WorkflowCanvasToolbar>> = {},
) {
  const props: React.ComponentProps<typeof WorkflowCanvasToolbar> = {
    isFullscreen: false,
    onToggleFullscreen: vi.fn(),
    showReadEdges: false,
    onToggleReadEdges: vi.fn(),
    hasReadEdges: true,
    labels: LABELS,
    canvasOptions: [
      { value: "end-user", label: "Người dùng cuối" },
      { value: "dev", label: "Kỹ thuật (Dev)" },
    ],
    activeCanvasId: "end-user",
    onSelectCanvas: vi.fn(),
    flows: FLOWS,
    activeFlow: null,
    onSelectFlow: vi.fn(),
    hasSelectedNode: false,
    onClearSelection: vi.fn(),
    ...overrides,
  };
  render(
    <ReactFlowProvider>
      <WorkflowCanvasToolbar {...props} />
    </ReactFlowProvider>,
  );
  return props;
}

describe("WorkflowCanvasToolbar", () => {
  it("hiện dropdown Sơ đồ và dropdown Luồng tự động cùng một hàng với các nút", () => {
    renderToolbar();

    expect(screen.getByText("Sơ đồ:")).toBeInTheDocument();
    expect(screen.getByText("Người dùng cuối")).toBeInTheDocument();
    expect(screen.getByText("Luồng tự động:")).toBeInTheDocument();
    expect(screen.getByText("Tất cả luồng")).toBeInTheDocument();
    expect(screen.getByText("Vừa khung")).toBeInTheDocument();
    expect(screen.getByText("Toàn màn hình")).toBeInTheDocument();
  });

  it("dropdown luồng hiện luồng đang làm nổi", () => {
    renderToolbar({ activeFlow: "opex" });

    expect(screen.getByText("B. Ghi OPEX")).toBeInTheDocument();
  });

  it("không có flows thì ẩn dropdown luồng", () => {
    renderToolbar({ flows: undefined });

    expect(screen.queryByText("Luồng tự động:")).not.toBeInTheDocument();
  });

  it("chưa chọn thẻ thì không hiện nút Bỏ chọn thẻ", () => {
    renderToolbar();

    expect(screen.queryByText("Bỏ chọn thẻ")).not.toBeInTheDocument();
  });

  it("đang chọn thẻ thì hiện nút Bỏ chọn thẻ, bấm sẽ gọi onClearSelection", () => {
    const props = renderToolbar({ hasSelectedNode: true });

    fireEvent.click(screen.getByText("Bỏ chọn thẻ"));

    expect(props.onClearSelection).toHaveBeenCalledTimes(1);
  });

  it("bấm Toàn màn hình gọi onToggleFullscreen", () => {
    const props = renderToolbar();

    fireEvent.click(screen.getByText("Toàn màn hình"));

    expect(props.onToggleFullscreen).toHaveBeenCalledTimes(1);
  });

  it("không có hoặc chỉ một phiên bản thì ẩn ô chọn Phiên bản", () => {
    renderToolbar({
      versionOptions: [{ value: "2026-12-01", label: "Bản 01/12/2026" }],
      activeVersionId: "2026-12-01",
      onSelectVersion: vi.fn(),
    });

    expect(screen.queryByText("Phiên bản:")).not.toBeInTheDocument();
  });

  it("từ 2 phiên bản thì hiện ô chọn Phiên bản với bản đang xem", () => {
    renderToolbar({
      versionOptions: [
        { value: "2026-12-01", label: "Bản 01/12/2026 (hiện hành)" },
        { value: "2026-10-19", label: "Bản 19/10/2026" },
      ],
      activeVersionId: "2026-10-19",
      onSelectVersion: vi.fn(),
    });

    expect(screen.getByText("Phiên bản:")).toBeInTheDocument();
    expect(screen.getByText("Bản 19/10/2026")).toBeInTheDocument();
  });

  it("chế độ SEAMLESS bỏ khung nền đặc của toolbar để hòa vào trang", () => {
    const { container } = render(
      <ReactFlowProvider>
        <WorkflowCanvasToolbar
          isFullscreen={false}
          onToggleFullscreen={vi.fn()}
          showReadEdges={false}
          onToggleReadEdges={vi.fn()}
          hasReadEdges={false}
          labels={LABELS}
          activeCanvasId="end-user"
          onSelectFlow={vi.fn()}
          activeFlow={null}
          hasSelectedNode={false}
          onClearSelection={vi.fn()}
          variant={WorkflowCanvasVariant.SEAMLESS}
        />
      </ReactFlowProvider>,
    );
    const bar = container.firstElementChild;
    expect(bar?.className).toContain("bg-transparent");
    expect(bar?.className).toContain("px-0");
    expect(bar?.className).not.toContain("bg-card");
  });
});
