import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  candidates: vi.fn(),
  link: vi.fn(),
  unlink: vi.fn(),
}));
vi.mock("../../api/garageCashflowStatementApi", () => ({
  garageCashflowStatementApi: api,
}));

import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { flowOf, nettingIssue } from "../../test/flowOf";
import { storyVoucher } from "../../test/garageCashflow.story";
import {
  statementCandidates,
  statementLine,
  statementLink,
} from "../../test/statementLink.fixture";
import { GarageCashflowStatementLink } from "./GarageCashflowStatementLink";

const setup = (canUpdate = true, patch = {}) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  render(
    <QueryClientProvider client={client}>
      <GarageCashflowStatementLink
        voucher={{ ...storyVoucher, ...patch }}
        canUpdate={canUpdate}
      />
    </QueryClientProvider>,
  );
  return { invalidate };
};
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const openPicker = async () => {
  await userEvent.click(
    await screen.findByRole("button", { name: "Gắn sao kê" }),
  );
  return screen.findByRole("dialog");
};

describe("GarageCashflowStatementLink", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(statementLink());
    api.candidates.mockResolvedValue({
      items: statementCandidates,
      pagination: { page: 1, pageSize: 10, total: 3, totalPages: 1 },
    });
    api.link.mockResolvedValue(flowOf(storyVoucher));
    api.unlink.mockResolvedValue(flowOf(storyVoucher));
  });

  it("chọn dòng gợi ý rồi gắn; làm mới phiếu và sao kê", async () => {
    const { invalidate } = setup();
    expect(
      await screen.findByText("Có 1 dòng khớp số tiền và ngày"),
    ).toBeInTheDocument();
    const dialog = await openPicker();
    const confirm = within(dialog).getByRole("button", {
      name: "Gắn vào phiếu",
    });
    expect(confirm).toBeDisabled();
    await userEvent.click(
      await within(dialog).findByRole("radio", { name: /BNK-20261204-0001/ }),
    );
    await userEvent.click(confirm);
    await waitFor(() =>
      expect(api.link).toHaveBeenCalledWith(storyVoucher.id, "m1"),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    const keys = invalidate.mock.calls.map((c) => c[0]?.queryKey);
    expect(keys).toContainEqual(["v2", "cashflow-vouchers-garage"]);
    expect(keys).toContainEqual(["v2", "cashflow-vouchers-management"]);
  });

  it("dòng không đủ tiền không chọn được và ghi rõ phần còn lại", async () => {
    setup();
    const dialog = await openPicker();
    const short = await within(dialog).findByRole("radio", {
      name: /BNK-20261130-0002/,
    });
    expect(short).toBeDisabled();
    expect(
      within(dialog).getByText(/Không đủ tiền, chưa gắn 500\.000/),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/· Chưa gắn 5\.000\.000/),
    ).toBeInTheDocument();
  });

  it("đổi từ khóa: gọi API với từ khóa mới và bỏ dòng đang chọn", async () => {
    setup();
    const dialog = await openPicker();
    await userEvent.click(
      await within(dialog).findByRole("radio", { name: /BNK-20261204-0001/ }),
    );
    await userEvent.type(within(dialog).getByRole("textbox"), "tam ung{Enter}");
    await waitFor(() =>
      expect(api.candidates).toHaveBeenLastCalledWith(
        storyVoucher.id,
        expect.objectContaining({ search: "tam ung", page: 1 }),
      ),
    );
    expect(
      within(dialog).getByRole("button", { name: "Gắn vào phiếu" }),
    ).toBeDisabled();
  });

  it("gắn lỗi: báo lỗi của API và giữ hộp chọn", async () => {
    const showToast = vi.fn();
    useV2ToastStore.setState({ showToast });
    api.link.mockRejectedValue(new Error("Dòng tiền đã dùng hết"));
    setup();
    const dialog = await openPicker();
    await userEvent.click(
      await within(dialog).findByRole("radio", { name: /BNK-20261204-0001/ }),
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Gắn vào phiếu" }),
    );
    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith(
        expect.objectContaining({ variant: "destructive" }),
      ),
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("đã gắn: mở được dòng tiền, gỡ phải xác nhận", async () => {
    const openGlobalDocument = vi.fn();
    useV2GlobalDocumentDrawerStore.setState({ openGlobalDocument });
    api.get.mockResolvedValue(
      statementLink({ linked: true, line: statementLine() }),
    );
    setup();
    await userEvent.click(
      await screen.findByRole("button", { name: /Mở dòng tiền BNK/ }),
    );
    expect(openGlobalDocument).toHaveBeenCalledWith(
      expect.objectContaining({
        docType: "cashflow_management",
        recordId: "m1",
      }),
    );
    const note = nettingIssue("Gỡ phần cấn sao kê BNK-1 với hóa đơn HĐ 1: 5 đ");
    api.unlink.mockResolvedValue({ ...flowOf(storyVoucher), issues: [note] });
    await userEvent.click(button("Gỡ"));
    // Mở hộp thì chỉ chạy thử, và nói trước phần cấn đi theo.
    expect(await screen.findByText(note.message)).toBeInTheDocument();
    expect(api.unlink.mock.calls).toEqual([[storyVoucher.id, true]]);
    await userEvent.click(button("Gỡ sao kê"));
    await waitFor(() =>
      expect(api.unlink).toHaveBeenLastCalledWith(storyVoucher.id),
    );
  });

  it("phiếu chi theo đơn mua: báo trước hạch toán chuyển sang dòng tiền", async () => {
    api.get.mockResolvedValue(statementLink({ affectsPosting: true }));
    setup();
    const dialog = await openPicker();
    expect(
      within(dialog).getByText(/hạch toán đi theo dòng sao kê/),
    ).toBeInTheDocument();
  });

  it.each([
    ["chỉ xem", false, {}, {}],
    ["không có quyền nguồn", true, { sources: [], suggestionCount: 0 }, {}],
    ["phiếu đã hủy", true, { suggestionCount: 0 }, { status: "CANCELLED" }],
  ])("%s: không có nút gắn", async (_name, canUpdate, link, voucher) => {
    api.get.mockResolvedValue(statementLink(link as never));
    setup(canUpdate, voucher);
    expect(
      (await screen.findAllByText(/Chưa gắn|Cần quyền xem/)).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Gắn sao kê" })).toBeNull();
  });

  it("đã gắn nhưng không xem được dòng: chỉ người có cả hai quyền nguồn mới gỡ được", async () => {
    api.get.mockResolvedValue(
      statementLink({ linked: true, sources: ["CASH"] }),
    );
    setup();
    expect(
      await screen.findByText(/chưa có quyền xem dòng đó/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Gỡ" })).toBeNull();
  });

  it("lỗi tải: có nút thử lại", async () => {
    api.get.mockRejectedValueOnce(new Error("500"));
    setup();
    await userEvent.click(
      await screen.findByRole("button", { name: "Thử lại" }),
    );
    expect(
      await screen.findByRole("button", { name: "Gắn sao kê" }),
    ).toBeInTheDocument();
  });
});
