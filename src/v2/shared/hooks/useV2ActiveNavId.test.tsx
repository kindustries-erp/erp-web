import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { V2NavItem } from "@/v2/shared/types/v2-nav.type";
import { useV2ActiveNavId } from "./useV2ActiveNavId";

const { listBranchScopeOptions } = vi.hoisted(() => ({
  listBranchScopeOptions: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2BranchOptionsApi", () => ({
  v2BranchOptionsApi: { listBranchScopeOptions },
}));

const item = (id: string) => ({ id, label: "Hóa đơn" }) as V2NavItem;
const sections = [
  { items: [item("invoices-finance")] },
  { items: [item("branch:garage:invoices-finance")] },
  { items: [item("branch:dao-tri:invoices-finance")] },
];
const activeAt = (url: string) => {
  window.history.replaceState(null, "", url);
  listBranchScopeOptions.mockResolvedValue([
    {
      id: "id-dt",
      code: "ĐT",
      name: "Đào Trí",
      branchNo: "02",
      unitKeys: ["dao-tri"],
    },
  ]);
  const client = new QueryClient();
  return renderHook(() => useV2ActiveNavId(sections, "invoices-finance"), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  }).result;
};

describe("useV2ActiveNavId", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
    vi.clearAllMocks();
  });

  it("không có ?branch= thì chọn mục của kế toán tổng, không tải chi nhánh", () => {
    expect(activeAt("/invoices-finance").current).toBe("invoices-finance");
    expect(listBranchScopeOptions).not.toHaveBeenCalled();
  });

  it("?branch=<khóa nhóm> chọn ngay mục của nhóm", () => {
    expect(activeAt("/invoices-finance?branch=garage").current).toBe(
      "branch:garage:invoices-finance",
    );
  });

  it("link cũ ghi mã chi nhánh vẫn chọn đúng nhóm", async () => {
    const result = activeAt("/invoices-finance?branch=%C4%90T02");
    await waitFor(() =>
      expect(result.current).toBe("branch:dao-tri:invoices-finance"),
    );
  });
});
