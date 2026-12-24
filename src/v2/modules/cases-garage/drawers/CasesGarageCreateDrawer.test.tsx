import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CATEGORIES } from "@/v2/core/cases-garage/components/garage-cases-table/mocks/garageCaseColumns.fixture";
import { attributeDefs } from "@/v2/core/cases-garage/components/garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import { casesApi } from "../api/casesApi";
import "../garageCasesPage.locale";
import { CasesGarageCreateDrawer } from "./CasesGarageCreateDrawer";
import { stubV2HttpOffline } from "./mocks/stubV2HttpOffline";

vi.mock("../api/casesApi", () => ({
  casesApi: {
    create: vi.fn(),
    updateConfig: vi.fn(),
    configOptions: vi.fn(),
    detail: vi.fn(),
  },
}));

vi.mock("@/v2/modules/vehicle-receptions-garage", () => ({
  useReceptionCaseDraftQuery: () => ({ isLoading: false, error: null }),
  useCreateCaseFromReceptionMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

const renderDrawer = (onCreated = vi.fn(), onClose = vi.fn()) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return {
    onCreated,
    onClose,
    ...render(
      <QueryClientProvider client={client}>
        <CasesGarageCreateDrawer
          fromReception={null}
          onClose={onClose}
          onCreated={onCreated}
        />
      </QueryClientProvider>,
    ),
  };
};

const openMore = () =>
  fireEvent.click(screen.getByRole("button", { name: /^Thông tin khác(?!h)/ }));

stubV2HttpOffline();

describe("CasesGarageCreateDrawer", () => {
  beforeEach(() => {
    vi.mocked(casesApi.create).mockReset();
    vi.mocked(casesApi.updateConfig).mockReset();
    vi.mocked(casesApi.configOptions).mockResolvedValue({
      categories: CATEGORIES,
      attributeDefs: attributeDefs(),
    });
  });

  it("cùng bố cục với drawer chi tiết: không cột phải, Phân loại và Cố vấn ở báo giá, phần quản lý ở Thông tin khác", async () => {
    renderDrawer();
    const body = await screen.findByTestId("case-garage-create-body");
    expect(screen.getByTestId("case-garage-create-drawer")).toBeInTheDocument();
    expect(screen.queryByTestId("drawer-desktop-right-panel")).toBeNull();
    const owner = within(within(body).getByTestId("garage-case-entry-owner"));
    expect(
      await owner.findByRole("combobox", { name: "Phân loại" }),
    ).toBeInTheDocument();
    expect(owner.getByLabelText("Cố vấn dịch vụ")).toBeInTheDocument();

    openMore();
    const more = within(screen.getByTestId("garage-case-entry-more"));
    expect(more.getByText("Thông tin chung")).toBeInTheDocument();
    expect(more.getByText("Không tính vào báo cáo")).toBeInTheDocument();
    expect(more.getByText("Không theo dõi công nợ")).toBeInTheDocument();
    expect(more.queryByLabelText("Cố vấn dịch vụ")).toBeNull();
  });

  it("nhập thông tin tối thiểu + ghi chú nội bộ và bấm Lưu gọi create + updateConfig", async () => {
    vi.mocked(casesApi.create).mockResolvedValue({
      message: "ok",
      data: { id: "new-c1", caseCode: "RO-999" },
    } as never);
    vi.mocked(casesApi.updateConfig).mockResolvedValue({} as never);

    const { onCreated } = renderDrawer();
    await screen.findByTestId("case-garage-create-drawer");
    fireEvent.change(screen.getByLabelText("Biển số xe"), {
      target: { value: "51A-999.99" },
    });
    fireEvent.change(screen.getByLabelText("Số điện thoại"), {
      target: { value: "912345678" },
    });
    fireEvent.change(screen.getByLabelText("Khách hàng"), {
      target: { value: "Chị Bình" },
    });

    openMore();
    fireEvent.change(screen.getByLabelText("Số chứng từ"), {
      target: { value: "VV-CUSTOM-01" },
    });
    const notesInput = screen.getByPlaceholderText(/ghi chú/i);
    fireEvent.change(notesInput, { target: { value: "Khách hẹn 14h" } });
    fireEvent.click(screen.getByRole("button", { name: "Xong" }));

    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() =>
      expect(casesApi.create).toHaveBeenCalledWith(
        expect.objectContaining({ caseCode: "VV-CUSTOM-01" }),
      ),
    );
    await waitFor(() =>
      expect(casesApi.updateConfig).toHaveBeenCalledWith(
        "new-c1",
        expect.objectContaining({ internalNotes: "Khách hẹn 14h" }),
      ),
    );
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("new-c1"));
  });
});
