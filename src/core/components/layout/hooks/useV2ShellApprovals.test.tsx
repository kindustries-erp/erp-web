// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, renderHook, screen } from "@testing-library/react";
import { Home } from "lucide-react";
import { useV2ShellApprovals, withApprovalsBadge } from "./useV2ShellApprovals";

const mocks = vi.hoisted(() => ({
  canApprove: true,
  data: undefined as
    | { total: number; byType: Record<string, number>; types: string[] }
    | undefined,
  countQuery: vi.fn(),
}));

vi.mock("@/core/config/appStore", () => ({
  useAppStore: (selector: (s: { currentBranchId: string }) => unknown) =>
    selector({ currentBranchId: "b1" }),
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => mocks.canApprove,
}));
vi.mock(
  "@/v2/modules/approvals-inbox/api/queries/useApprovalsInboxCountQuery",
  () => ({
    useApprovalsInboxCountQuery: (...args: unknown[]) => {
      mocks.countQuery(...args);
      return { data: mocks.data };
    },
  }),
);
vi.mock("../components/V2ShellApprovalsNode", () => ({
  V2ShellApprovalsNode: ({ count }: { count: number }) => (
    <span data-testid="node">{count}</span>
  ),
}));

const item = (id: string) => ({ id, label: id, icon: Home, href: `/${id}` });
const sections = [
  { id: "sec-dashboard", items: [item("home"), item("approvals")] },
  { id: "sec-garage", items: [item("cases-garage")] },
];

describe("withApprovalsBadge", () => {
  it("chỉ gắn số vào mục Chờ duyệt", () => {
    const result = withApprovalsBadge(sections, 7);
    expect(result[0].items[1].badgeCount).toBe(7);
    expect(result[0].items[0].badgeCount).toBeUndefined();
    expect(result[1]).toBe(sections[1]);
  });

  it("số 0 thì giữ nguyên menu", () => {
    expect(withApprovalsBadge(sections, 0)).toBe(sections);
  });
});

describe("useV2ShellApprovals", () => {
  beforeEach(() => {
    mocks.canApprove = true;
    mocks.data = {
      total: 3,
      byType: { JOURNAL_ENTRY: 3 },
      types: ["JOURNAL_ENTRY"],
    };
    mocks.countQuery.mockClear();
  });

  it("có quyền và có loại được duyệt: hiện nút kèm số, gắn số lên menu", () => {
    const { result } = renderHook(() => useV2ShellApprovals(sections, vi.fn()));
    render(<>{result.current.node}</>);
    expect(screen.getByTestId("node").textContent).toBe("3");
    expect(result.current.sections[0].items[1].badgeCount).toBe(3);
    expect(mocks.countQuery).toHaveBeenCalledWith("b1", true);
  });

  it("không có quyền duyệt: không gọi API, không hiện nút", () => {
    mocks.canApprove = false;
    const { result } = renderHook(() => useV2ShellApprovals(sections, vi.fn()));
    expect(result.current.node).toBeNull();
    expect(result.current.sections).toBe(sections);
    expect(mocks.countQuery).toHaveBeenCalledWith("b1", false);
  });

  it("API trả không có loại nào được duyệt: ẩn nút", () => {
    mocks.data = { total: 0, byType: {}, types: [] };
    const { result } = renderHook(() => useV2ShellApprovals(sections, vi.fn()));
    expect(result.current.node).toBeNull();
  });
});
