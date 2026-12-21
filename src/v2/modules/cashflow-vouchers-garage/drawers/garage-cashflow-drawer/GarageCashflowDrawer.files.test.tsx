import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  allocations: vi.fn(),
  create: vi.fn(),
  duplicateCheck: vi.fn(),
}));
const files = vi.hoisted(() => ({
  upload: vi.fn(),
  list: vi.fn(),
  ids: [] as string[],
}));
vi.mock("../../api/garageCashflowApi", async (orig) => {
  const actual = await orig<typeof import("../../api/garageCashflowApi")>();
  return {
    ...actual,
    garageCashflowApi: { ...actual.garageCashflowApi, ...api },
  };
});
vi.mock("../../api/garageCashflowFilesApi", () => ({
  GARAGE_CASHFLOW_MAX_FILES: 3,
  uploadGarageCashflowPendingFiles: files.upload,
  garageCashflowFilesApi: (id: string) => {
    files.ids.push(id);
    return {
      basePath: `/files/${id}`,
      list: files.list,
      upload: vi.fn(),
      remove: vi.fn(),
      downloadUrl: vi.fn(),
    };
  },
}));
vi.mock("../../api/garageCashflowAccountsApi", () => ({
  GARAGE_COMPANY_ACCOUNTS_URL: "",
  fetchGarageCompanyAccounts: vi.fn().mockResolvedValue([]),
}));
vi.mock("../../api/garageCashflowCaseLookupApi", () => ({
  garageCashflowCaseLookupApi: { search: vi.fn().mockResolvedValue([]) },
}));

import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { flowOf } from "../../test/flowOf";
import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import { GarageCashflowDrawerMode as Mode } from "./GarageCashflowDrawer.type";

const none = { items: [], total: 0 };
const row = {
  id: "v1",
  voucherCode: "PT-001",
  voucherType: "RECEIPT",
  status: "PENDING",
  transDate: "2026-11-30",
  amount: 300000,
  warnings: [],
};

const renderDrawer = (mode: Mode, recordId?: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowDrawer
        state={{ mode, recordId }}
        onClose={vi.fn()}
        onModeChange={vi.fn()}
        canUpdate
      />
    </QueryClientProvider>,
  );

const pickFiles = async (...names: string[]) => {
  const input = document.querySelector<HTMLInputElement>(
    '[data-testid="garage-cashflow-drawer"] input[type="file"]',
  );
  expect(input).not.toBeNull();
  await userEvent.upload(
    input!,
    names.map((n) => new File(["x"], n, { type: "application/pdf" })),
  );
};

const saveWithAmount = async () => {
  fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
    target: { value: "120000" },
  });
  fireEvent.change(screen.getByPlaceholderText("Lý do, chứng từ kèm theo"), {
    target: { value: "Thu trước" },
  });
  await userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
};

describe("GarageCashflowDrawer: đính kèm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    files.ids = [];
    files.list.mockResolvedValue({ items: [], policy: null, categories: [] });
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    useV2ToastStore.setState({ toasts: [] });
  });

  it("tạo phiếu: tệp chờ được tải lên sau khi phiếu có id", async () => {
    api.create.mockResolvedValue(
      flowOf({
        ...row,
        id: "new-1",
        voucherCode: "PT-020",
      }),
    );
    files.upload.mockResolvedValue(true);
    renderDrawer(Mode.CREATE);
    await pickFiles("a.pdf", "b.pdf");
    expect(screen.getByText("a.pdf")).toBeInTheDocument();
    await saveWithAmount();
    await waitFor(() => expect(files.upload).toHaveBeenCalled());
    expect(files.upload.mock.calls[0][0]).toBe("new-1");
    expect(files.upload.mock.calls[0][1]).toHaveLength(2);
    expect(api.create.mock.invocationCallOrder[0]).toBeLessThan(
      files.upload.mock.invocationCallOrder[0],
    );
  });

  it("tải tệp lỗi: phiếu vẫn lưu, báo toast cảnh báo", async () => {
    api.create.mockResolvedValue(
      flowOf({
        ...row,
        id: "new-2",
        voucherCode: "PT-021",
      }),
    );
    files.upload.mockResolvedValue(false);
    renderDrawer(Mode.CREATE);
    await pickFiles("a.pdf");
    await saveWithAmount();
    await waitFor(() =>
      expect(useV2ToastStore.getState().toasts[0]?.variant).toBe("warning"),
    );
    expect(useV2ToastStore.getState().toasts[0]?.title).toContain("PT-021");
  });

  it("chọn đủ 3 tệp thì ẩn ô chọn tệp", async () => {
    renderDrawer(Mode.CREATE);
    await pickFiles("a.pdf", "b.pdf", "c.pdf");
    expect(screen.getByTestId("v2-pending-files-full")).toBeInTheDocument();
  });

  it("sửa và xem phiếu: panel đính kèm dùng API của đúng phiếu", async () => {
    api.get.mockResolvedValue(row);
    api.allocations.mockResolvedValue([]);
    renderDrawer(Mode.EDIT, "v1");
    await waitFor(() => expect(files.list).toHaveBeenCalled());
    expect(files.ids).toContain("v1");
  });
});
