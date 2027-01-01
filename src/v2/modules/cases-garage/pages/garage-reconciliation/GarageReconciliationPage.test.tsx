import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { garageReconWebApi as api } from "../../api/reconciliationGarageApi";
import type { GarageReconApiDiff } from "../../domain/caseReconciliation.type";
import { garageReconWebFixture as view } from "../../testing/garageReconWeb.fixture";
import { GarageReconciliationPage } from "./GarageReconciliationPage";

const rights = vi.hoisted(() => ({ create: true }));
const apply = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: ({ action }: { action: string }) =>
    action === "read" || rights.create,
}));
vi.mock("../../api/reconciliationGarageApi", async (load) => ({
  ...(await load<object>()),
  reconciliationGarageApi: { apply },
  garageReconWebApi: {
    open: vi.fn(),
    get: vi.fn(),
    saveDraft: vi.fn(),
    refresh: vi.fn(),
    preview: vi.fn(),
  },
}));
const mocked = vi.mocked(api);

/** Bản xem trước có một dòng tạo phiếu áp được. */
const PREVIEW: GarageReconApiDiff = {
  batchId: "b1",
  errors: [],
  changes: [
    {
      id: "n1",
      kind: "CREATE",
      groupId: "c3",
      entityId: null,
      field: null,
      before: null,
      after: null,
      current: null,
      conflict: false,
      rowNumber: 1,
      fields: { amount: "100" },
      caseCode: "PDV-3",
      voucherCode: null,
    },
  ],
  review: {
    groups: [
      {
        caseId: "c3",
        caseCode: "PDV-3",
        plate: "51A-1",
        customer: "Khách A",
        outstanding: 100,
        counts: { error: 0, warning: 0, change: 1 },
        rows: [
          {
            id: "WORK:1",
            sheet: "WORK",
            rowNumber: 1,
            status: "CREATE",
            changeIds: ["n1"],
            cells: { amount: 100 },
            current: null,
            messages: [],
          },
        ],
      },
    ],
    counts: {
      cases: 1,
      rows: 1,
      error: 0,
      warning: 0,
      create: 1,
      link: 0,
      mismatch: 0,
      missing: 0,
      unchanged: 0,
    },
  },
};

const open = async (search = "?from=2026-12-01&to=2026-12-31") => {
  window.history.replaceState(null, "", `/garage-reconciliation${search}`);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageReconciliationPage />
    </QueryClientProvider>,
  );
  if (search) await screen.findByRole("table", { name: "Đối soát" });
};
const cell = (index: number, key: string) =>
  document.querySelector<HTMLElement>(
    `td[data-row="${view.rowIds[index]}"][data-key="${key}"]`,
  )!;

describe("GarageReconciliationPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rights.create = true;
    mocked.open.mockResolvedValue(view);
    mocked.saveDraft.mockImplementation((_id, version) =>
      Promise.resolve({ version: version + 1, savedAt: view.snapshotAt }),
    );
  });

  it("thiếu kỳ trên link thì hướng dẫn, không gọi máy chủ", async () => {
    await open("");
    expect(screen.getByText("Chưa chọn kỳ đối soát")).toBeInTheDocument();
    expect(mocked.open).not.toHaveBeenCalled();
  });

  it("mở theo kỳ: sáu sheet, bấm mã phiếu sang Thông tin phiếu", async () => {
    await open();
    expect(mocked.open).toHaveBeenCalledWith({
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
    });
    for (const { label } of view.sheets) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
    fireEvent.click(screen.getAllByRole("button", { name: "PDV-2" })[0]);
    expect(
      screen.getByRole("table", { name: "Thông tin phiếu" }),
    ).toBeInTheDocument();
  });

  it("điền ghi chú rồi Kiểm tra: lưu nháp trước, kiểm tra bằng version mới", async () => {
    mocked.preview.mockResolvedValue({
      batchId: "b1",
      changes: [],
      errors: [],
    });
    await open();
    expect(screen.getByRole("button", { name: "Kiểm tra (0)" })).toBeDisabled();
    fireEvent.doubleClick(cell(5, "note"));
    const input = screen.getByRole("textbox", { name: "Ghi chú" });
    fireEvent.change(input, { target: { value: "hẹn trả" } });
    fireEvent.blur(input);
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra (1)" }));
    await waitFor(() => expect(mocked.preview).toHaveBeenCalledWith("s1", 1));
    expect(mocked.saveDraft).toHaveBeenCalledTimes(1);
    expect(mocked.saveDraft.mock.calls[0][2][0].cells).toEqual({
      note: "hẹn trả",
    });
  });

  it("ghi từ bản xem trước rồi tự lấy số liệu mới một lần", async () => {
    mocked.open.mockResolvedValue({
      ...view,
      draft: [
        {
          id: view.rowIds[5],
          caseCode: "PDV-3",
          category: "Chi nhà cung cấp",
          party: "NCC",
          cells: { note: "x" },
        },
      ],
    });
    mocked.preview.mockResolvedValue(PREVIEW);
    apply.mockResolvedValue({ data: { applied: 1 } });
    mocked.get.mockResolvedValue({ ...view, version: 7 });
    mocked.refresh.mockResolvedValue({ ...view, version: 8 });
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra (1)" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Áp dụng 1 dòng" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Xác nhận" }));
    await waitFor(() => expect(apply).toHaveBeenCalledWith("b1", ["n1"]));
    await waitFor(() => expect(mocked.refresh).toHaveBeenCalledWith("s1", 7));
    expect(mocked.open).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByRole("button", { name: "Kiểm tra (0)" }),
    ).toBeDisabled();
  });

  it("lọc rồi điền: hàng vừa điền ở lại; bấm × bỏ lọc; ghi chú riêng không tính vào Kiểm tra", async () => {
    await open();
    const count = () => document.querySelectorAll("tr[aria-rowindex]").length;
    const all = count();
    fireEvent.contextMenu(cell(5, "category"));
    fireEvent.click(
      screen.getByRole("menuitem", { name: /Lọc theo giá trị ô này/ }),
    );
    const filtered = count();
    expect(filtered).toBeLessThan(all);
    fireEvent.click(screen.getByRole("button", { name: "Bỏ hết lọc" }));
    expect(count()).toBe(all);
    fireEvent.contextMenu(cell(5, "note"));
    fireEvent.click(
      screen.getByRole("menuitem", { name: /Lọc theo giá trị ô này/ }),
    );
    const blank = count();
    fireEvent.doubleClick(cell(5, "note"));
    const input = screen.getByRole("textbox", { name: "Ghi chú" });
    fireEvent.change(input, { target: { value: "hẹn trả" } });
    fireEvent.blur(input);
    expect(count()).toBe(blank);
    expect(cell(5, "note")).toHaveTextContent("hẹn trả");
  });

  it("thêm hàng rồi bỏ hàng trống", async () => {
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Thêm hàng" }));
    fireEvent.click(screen.getByRole("button", { name: "Bỏ hàng này" }));
    expect(screen.queryByRole("button", { name: "Bỏ hàng này" })).toBeNull();
  });

  it("chỉ có quyền xem: không có ô điền, không có nút Kiểm tra", async () => {
    rights.create = false;
    await open();
    expect(document.querySelector("td[data-editable]")).toBeNull();
    expect(screen.queryByRole("button", { name: /Kiểm tra/ })).toBeNull();
    expect(screen.getByText(/chỉ được xem/)).toBeInTheDocument();
  });
});
