import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { MiniViewDrawerConfig } from "@/v2/shared/stores/useV2MiniViewStore";
import { GarageCaseCompareDrawer } from "./GarageCaseCompareDrawer";

const mockQueries = vi.fn();
let capturedMiniView: MiniViewDrawerConfig | undefined;

vi.mock("../api/queries/useCasesCompareQuery", () => ({
  useCasesCompareQuery: (...args: unknown[]) => mockQueries(...args),
}));

vi.mock("@/v2/shared/components/organisms/v2-standard-drawer", () => ({
  V2DrawerLayout: { ONE_COLUMN: "1-column" },
  V2DrawerMode: { VIEW: "view" },
  V2DrawerSize: { XL: "xl" },
  V2StandardDrawer: ({
    open,
    title,
    enableFullscreen,
    miniView,
    children,
  }: {
    open: boolean;
    title: string;
    enableFullscreen?: boolean;
    miniView?: MiniViewDrawerConfig;
    children: React.ReactNode;
  }) => {
    capturedMiniView = miniView;
    return open ? (
      <div
        data-testid="mock-compare-drawer"
        data-enable-fullscreen={String(Boolean(enableFullscreen))}
      >
        <h2>{title}</h2>
        {children}
      </div>
    ) : null;
  },
}));

describe("GarageCaseCompareDrawer", () => {
  it("không render khi caseIds là null", () => {
    mockQueries.mockReturnValue([]);
    render(<GarageCaseCompareDrawer caseIds={null} onClose={vi.fn()} />);
    expect(screen.queryByTestId("mock-compare-drawer")).not.toBeInTheDocument();
  });

  it("render drawer với lưới 4 cột, bật enableFullscreen và cấu hình miniView kèm onOpenFull", () => {
    const onReopen = vi.fn();
    mockQueries.mockReturnValue([
      { caseId: "c1", data: undefined, isPending: true, error: null },
      {
        caseId: "c2",
        data: undefined,
        isPending: false,
        error: new Error("Lỗi mạng"),
      },
    ]);

    render(
      <GarageCaseCompareDrawer
        caseIds={["c1", "c2"]}
        onClose={vi.fn()}
        onReopen={onReopen}
      />,
    );

    const drawer = screen.getByTestId("mock-compare-drawer");
    expect(drawer).toBeInTheDocument();
    expect(drawer).toHaveAttribute("data-enable-fullscreen", "true");
    expect(screen.getByText("So sánh phiếu dịch vụ")).toBeInTheDocument();
    expect(screen.getByText("Chỉ tiêu")).toBeInTheDocument();
    expect(screen.getByTestId("compare-loading-slot-0")).toBeInTheDocument();
    expect(
      screen.getByText("Không tải được chi tiết phiếu dịch vụ"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("compare-empty-slot-2")).toBeInTheDocument();

    expect(capturedMiniView).toBeDefined();
    expect(capturedMiniView?.docType).toBe("generic");
    expect(capturedMiniView?.recordId).toBe("c1,c2");
    expect(capturedMiniView?.snapshot).toHaveLength(2);
    capturedMiniView?.onOpenFull?.();
    expect(onReopen).toHaveBeenCalledWith(["c1", "c2"]);
  });
});
