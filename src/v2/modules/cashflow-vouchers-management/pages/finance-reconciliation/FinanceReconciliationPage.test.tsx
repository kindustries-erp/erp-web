import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { financeReconWebApi } from "../../api/financeReconWebApi";
import { financeReconFixture as view } from "../../testing/financeRecon.fixture";
import { FinanceReconciliationPage } from "./FinanceReconciliationPage";

const rights = vi.hoisted(() => ({ update: true, invoices: true }));
const account = vi.hoisted(() => ({ restricted: false }));
vi.mock("@/v2/shared/hooks/useV2BranchRestriction", () => ({
  useV2BranchRestriction: () => () => account.restricted,
}));
vi.mock("@/v2/shared/api/v2HttpClient", async (load) => ({
  ...(await load<object>()),
  v2HttpClient: { get: vi.fn().mockRejectedValue(new Error("offline")) },
}));
const apply = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: (need: { action: string; collection: string }) =>
    need.action === "read" ||
    (rights.update && (need.collection !== "invoices" || rights.invoices)),
}));
vi.mock("../../api/reconciliationFinanceApi", async (load) => ({
  ...(await load<object>()),
  reconciliationFinanceApi: { apply },
}));
vi.mock("../../api/financeReconWebApi", () => ({
  financeReconWebApi: {
    open: vi.fn(),
    get: vi.fn(),
    saveDraft: vi.fn(),
    refresh: vi.fn(),
    preview: vi.fn(),
  },
}));
const api = vi.mocked(financeReconWebApi);

const PERIOD = "from=2026-08-01&to=2026-08-31";
const open = async (search = `?source=BANK&${PERIOD}`) => {
  window.history.replaceState(null, "", `/finance-reconciliation${search}`);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FinanceReconciliationPage />
    </QueryClientProvider>,
  );
  await waitFor(() => expect(screen.queryByText(/Đang lấy số/)).toBeNull());
};
const cell = (row: string, key: string) =>
  document.querySelector<HTMLElement>(
    `td[data-row="${row}"][data-key="${key}"]`,
  )!;
const fill = (row: string, key: string, text: string) => {
  fireEvent.doubleClick(cell(row, key));
  const input = cell(row, key).querySelector("input")!;
  fireEvent.change(input, { target: { value: text } });
  fireEvent.keyDown(input, { key: "Enter" });
};

describe("FinanceReconciliationPage", () => {
  beforeEach(() => {
    rights.update = true;
    rights.invoices = true;
    account.restricted = false;
    localStorage.clear();
    api.open.mockReset().mockResolvedValue(view);
    api.saveDraft
      .mockReset()
      .mockResolvedValue({ version: 2, savedAt: "2026-08-31T02:00:00Z" });
    api.preview.mockReset();
    api.get.mockReset().mockResolvedValue({ ...view, version: 2 });
    api.refresh.mockReset().mockResolvedValue({ ...view, version: 3 });
    apply.mockReset();
  });

  it("mở đúng nguồn, kỳ và sheet trên link", async () => {
    await open(`?source=BANK&${PERIOD}&sheet=invoice`);
    expect(api.open).toHaveBeenCalledWith({
      sourceType: "BANK",
      dateFrom: "2026-08-01",
      dateTo: "2026-08-31",
    });
    expect(screen.getByText("Đối soát sao kê")).toBeInTheDocument();
    expect(cell("invoice:i1", "verdict")).toHaveTextContent("Chưa có tiền");
  });

  it("link thiếu nguồn thì không gọi máy chủ", async () => {
    await open(`?${PERIOD}`);
    expect(screen.getByText("Chưa chọn kỳ đối soát")).toBeInTheDocument();
    expect(api.open).not.toHaveBeenCalled();
  });

  it("nhận một gợi ý: điền hóa đơn, số tiền và tính lại", async () => {
    await open();
    const suggested = cell("statement:s1", "invoice");
    expect(suggested).toHaveTextContent("C26T-i1 · cần xem");
    expect(suggested.title).toContain("cùng đối tác");
    fireEvent.click(screen.getByRole("button", { name: "Nhận C26T-i1" }));
    expect(cell("statement:s1", "invoice")).toHaveTextContent("C26T-i1");
    expect(cell("statement:s1", "amount")).toHaveTextContent("3.000.000");
    expect(cell("statement:s1", "left")).toHaveTextContent("2.000.000");
    expect(cell("statement:s1", "verdict")).toHaveTextContent("Còn thiếu");
  });

  it("nút nhận hàng loạt chỉ lấy gợi ý chắc", async () => {
    await open();
    fireEvent.click(
      screen.getByRole("button", { name: "Nhận gợi ý chắc (1)" }),
    );
    expect(cell("statement:s5", "verdict")).toHaveTextContent("Khớp đủ");
    expect(cell("statement:s1", "verdict")).toHaveTextContent(
      "Chưa có hóa đơn",
    );
    expect(
      screen.queryByRole("button", { name: /Nhận gợi ý chắc/ }),
    ).toBeNull();
  });

  it("cấn vượt số còn lại thì giữ số cũ", async () => {
    await open();
    fill("statement:s2", "amount", "2500000");
    expect(cell("statement:s2", "amount")).toHaveTextContent("1.500.000");
    fill("statement:s2", "amount", "2000000");
    expect(cell("statement:s2", "amount")).toHaveTextContent("2.000.000");
  });

  it("cặp của phiếu garage bị khóa và mở đối soát garage của phiếu", async () => {
    const openTab = vi.spyOn(window, "open").mockReturnValue(null);
    await open();
    expect(cell("statement:s3", "amount")).not.toHaveAttribute("data-editable");
    fireEvent.click(
      screen.getByRole("button", { name: /C26T-i4 · GR-PDV2608-0001/ }),
    );
    expect(openTab.mock.calls[0][0]).toBe("/garage-reconciliation?caseId=c1");
    openTab.mockRestore();
  });

  it("thêm hóa đơn thứ hai bằng chuột phải", async () => {
    await open();
    fireEvent.contextMenu(cell("statement:s2", "code"));
    fireEvent.click(await screen.findByText("Thêm hóa đơn"));
    expect(cell("statement:s2:+", "code")).toHaveTextContent("↳ BNK-s2");
    expect(cell("statement:s2:+", "invoice")).toHaveAttribute("data-editable");
    expect(cell("statement:s2:+", "description")).toHaveTextContent("");
  });

  it("kiểm tra rồi ghi: lưu nháp, xem trước, xác nhận, lấy số liệu mới", async () => {
    api.preview.mockResolvedValue({
      batchId: "b1",
      errors: [],
      draftKeys: {},
      changes: [
        {
          id: "c1",
          kind: "LINK_ADD",
          entityCode: "BNK-s5",
          linkCode: "C26T-i5",
          field: null,
          before: null,
          after: "700000",
          current: null,
          beforeLabel: null,
          afterLabel: null,
          currentLabel: null,
          conflict: false,
        },
      ],
    });
    apply.mockResolvedValue({ data: { batchId: "b1", applied: 1 } });
    await open();
    fireEvent.click(
      screen.getByRole("button", { name: "Nhận gợi ý chắc (1)" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra (1)" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Ghi 1 thay đổi" }),
    );
    expect(api.saveDraft).toHaveBeenCalledWith("session", 1, [
      expect.objectContaining({ id: "link:s5:i5", amount: 700_000 }),
    ]);
    expect(api.preview).toHaveBeenCalledWith("session", 2);
    expect(apply).not.toHaveBeenCalled();
    const confirm = screen
      .getAllByRole("button", { name: /xác nhận/i })
      .slice(-1)[0];
    fireEvent.click(confirm);
    await waitFor(() => expect(apply).toHaveBeenCalledWith("b1", ["c1"]));
    await waitFor(() => expect(api.refresh).toHaveBeenCalled());
  });

  it("chỉ có quyền xem thì không điền, không có gợi ý nhận", async () => {
    rights.update = false;
    await open();
    expect(document.querySelector("td[data-editable]")).toBeNull();
    expect(screen.queryByRole("button", { name: /Nhận/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Kiểm tra/ })).toBeNull();
  });

  it("nút + trong ô: còn tiền thì thêm hàng, hết tiền thì nhắc cách làm", async () => {
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Nhận C26T-i1" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Thêm hóa đơn, còn 2.000.000" }),
    );
    fireEvent.doubleClick(cell("statement:s1:+", "invoice"));
    fireEvent.click(await screen.findByRole("option", { name: /C26T-i2/ }));
    expect(cell("statement:s1:i2", "amount")).toHaveTextContent("2.000.000");
    const full = screen.getAllByRole("button", {
      name: /^Đã dùng hết tiền/,
    })[0];
    expect(full).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(full);
    expect(cell("statement:s1:+", "invoice")).toBeNull();
  });

  it("ô đang khóa ở cột điền nói lý do", async () => {
    await open();
    expect(cell("statement:s1", "amount").title).toContain(
      "Chọn chứng từ trước",
    );
  });

  it("sheet Theo hóa đơn: ghi chú của hóa đơn cần quyền sửa hóa đơn", async () => {
    const search = `?source=BANK&${PERIOD}&sheet=invoice`;
    await open(search);
    fill("invoice:i1", "note", "chờ khách");
    expect(cell("invoice:i1", "note")).toHaveTextContent("chờ khách");
  });

  it("không sửa được hóa đơn thì ô của hóa đơn khóa, ô ghép vẫn điền được", async () => {
    rights.invoices = false;
    await open(`?source=BANK&${PERIOD}&sheet=invoice`);
    expect(cell("invoice:i1", "note")).not.toHaveAttribute("data-editable");
    expect(cell("invoice:i1", "note").title).toContain("quyền sửa hóa đơn");
    expect(cell("invoice:i1", "statement")).toHaveAttribute("data-editable");
  });

  it("tài khoản giới hạn chi nhánh thì không lấy số liệu", async () => {
    account.restricted = true;
    await open();
    expect(
      screen.getByText("Chỉ kế toán tổng đối soát được"),
    ).toBeInTheDocument();
    expect(api.open).not.toHaveBeenCalled();
  });
});
