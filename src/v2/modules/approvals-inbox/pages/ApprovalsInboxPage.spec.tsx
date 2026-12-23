import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApprovalsInboxPage } from "./ApprovalsInboxPage";

const api = vi.hoisted(() => ({ list: vi.fn(), count: vi.fn() }));
vi.mock("../api/approvalsInboxApi", () => ({ approvalsInboxApi: api }));

const row = {
  docType: "GARAGE_PROCUREMENT_REQUEST",
  id: "p1",
  docNo: "PR-0012",
  summary: "Dầu máy 5W30",
  amount: 3200000,
  requesterId: "u1",
  requesterName: "Lan",
  branchId: null,
  branchName: null,
  submittedAt: "2026-12-22T03:00:00.000Z",
  approverId: "me",
};
const journal = {
  ...row,
  docType: "JOURNAL_ENTRY",
  id: "j1",
  docNo: "JE-0098",
  summary: "Hóa đơn 0001234",
  requesterName: null,
};
const noExtra = { truncatedTypes: [], sourceLimit: 200 };

const renderPage = (onOpenPath = vi.fn(), branchId?: string) => {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <div className="h-[800px]">
        <ApprovalsInboxPage onOpenPath={onOpenPath} branchId={branchId} />
      </div>
    </QueryClientProvider>,
  );
  return onOpenPath;
};

describe("ApprovalsInboxPage", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/approvals");
    api.list.mockReset();
    api.count.mockReset();
    api.count.mockResolvedValue({
      total: 2,
      byType: { GARAGE_PROCUREMENT_REQUEST: 1, JOURNAL_ENTRY: 1 },
      types: ["GARAGE_PROCUREMENT_REQUEST", "JOURNAL_ENTRY"],
    });
    api.list.mockResolvedValue({
      items: [row, journal],
      total: 2,
      extra: noExtra,
    });
  });

  it("hiện dòng chờ duyệt và tab theo loại được quyền", async () => {
    renderPage(vi.fn(), "b1");
    expect(await screen.findByText("PR-0012")).toBeTruthy();
    expect(screen.getByText("JE-0098")).toBeTruthy();
    expect(await screen.findByRole("tab", { name: /Bút toán/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Tất cả/ })).toBeTruthy();
    expect(screen.queryByRole("tab", { name: /Phiếu thu chi/ })).toBeNull();
    expect(api.list).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, docType: undefined, branchId: "b1" }),
    );
    expect(api.count).toHaveBeenCalledWith("b1");
  });

  it("bấm số chứng từ mở đúng trang gốc", async () => {
    const onOpenPath = renderPage();
    fireEvent.click(await screen.findByText("JE-0098"));
    expect(onOpenPath).toHaveBeenCalledWith(
      "/journal-entries-finance?tab=pending&open=j1",
    );
  });

  it("chọn tab loại thì gọi API kèm docType", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("tab", { name: /Bút toán/ }));
    await waitFor(() =>
      expect(api.list).toHaveBeenCalledWith(
        expect.objectContaining({ docType: "JOURNAL_ENTRY" }),
      ),
    );
  });

  it("không có gì chờ duyệt thì hiện trạng thái trống", async () => {
    api.count.mockResolvedValue({ total: 0, byType: {}, types: [] });
    api.list.mockResolvedValue({ items: [], total: 0, extra: noExtra });
    renderPage();
    expect(
      await screen.findByText("Không có gì đang chờ bạn duyệt"),
    ).toBeTruthy();
  });

  it("báo khi một loại bị cắt ở mức API lấy về", async () => {
    api.list.mockResolvedValue({
      items: [journal],
      total: 200,
      extra: { truncatedTypes: ["JOURNAL_ENTRY"], sourceLimit: 200 },
    });
    renderPage();
    expect(
      await screen.findByText(/Đang hiện 200 dòng mới nhất của: Bút toán/),
    ).toBeTruthy();
  });

  it("loại chứng từ lạ vẫn hiện, bấm không điều hướng", async () => {
    api.list.mockResolvedValue({
      items: [{ ...row, docType: "NEW_TYPE", docNo: "X-1" }],
      total: 1,
      extra: noExtra,
    });
    const onOpenPath = renderPage();
    fireEvent.click(await screen.findByText("X-1"));
    expect(screen.getByText("Chứng từ khác")).toBeTruthy();
    expect(onOpenPath).not.toHaveBeenCalled();
  });
});
