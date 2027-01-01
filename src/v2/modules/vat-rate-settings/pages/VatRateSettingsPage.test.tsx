import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { vatRateSettingsApi } from "../api/vatRateSettingsApi";
import { VatRateSettingsPage } from "./VatRateSettingsPage";

const mocks = vi.hoisted(() => ({ canEdit: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => mocks.canEdit,
}));
vi.mock("../api/vatRateSettingsApi", () => ({
  vatRateSettingsApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

const RATES = [
  { id: "b", rate: 10, effectiveFrom: "2099-01-01" },
  { id: "a", rate: 8, effectiveFrom: "2025-07-01" },
];

const renderPage = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <VatRateSettingsPage />
    </QueryClientProvider>,
  );

describe("VatRateSettingsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.canEdit = true;
    vi.mocked(vatRateSettingsApi.list).mockResolvedValue(RATES);
  });

  it("hiện từng mức kèm ngày và tình trạng", async () => {
    renderPage();
    const page = within(await screen.findByTestId("vat-rate-settings"));
    expect(page.getAllByText("01/01/2099").length).toBeGreaterThan(0);
    expect(page.getAllByText("Sắp áp dụng").length).toBeGreaterThan(0);
    expect(page.getAllByText("Đang áp dụng").length).toBeGreaterThan(0);
  });

  it("sửa một mức: cảnh báo ngày đã qua, lưu gọi API", async () => {
    vi.mocked(vatRateSettingsApi.update).mockResolvedValue({} as never);
    renderPage();
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Sửa 01/07/2025" }))[0]!,
    );
    expect(screen.getByText(/không ở tương lai/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() =>
      expect(vatRateSettingsApi.update).toHaveBeenCalledWith("a", {
        rate: 8,
        effectiveFrom: "2025-07-01",
      }),
    );
  });

  it("thêm mức: chưa nhập đủ thì chưa lưu được", async () => {
    renderPage();
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Thêm mức thuế" }))[0]!,
    );
    expect(screen.getByRole("button", { name: "Lưu" })).toBeDisabled();
  });

  it("xóa phải xác nhận", async () => {
    vi.mocked(vatRateSettingsApi.remove).mockResolvedValue({} as never);
    renderPage();
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Xóa 01/01/2099" }))[0]!,
    );
    expect(vatRateSettingsApi.remove).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Xóa" }));
    await waitFor(() =>
      expect(vi.mocked(vatRateSettingsApi.remove).mock.calls[0]?.[0]).toBe("b"),
    );
  });

  it("chỉ còn một mức thì không xóa được; không có quyền thì chỉ xem", async () => {
    vi.mocked(vatRateSettingsApi.list).mockResolvedValue([RATES[1]!]);
    const { unmount } = renderPage();
    expect(
      (await screen.findAllByRole("button", { name: "Xóa 01/07/2025" }))[0],
    ).toBeDisabled();
    unmount();
    mocks.canEdit = false;
    renderPage();
    await screen.findByTestId("vat-rate-settings");
    expect(screen.queryByRole("button", { name: "Thêm mức thuế" })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Sửa/ })).toBeNull();
  });
});
