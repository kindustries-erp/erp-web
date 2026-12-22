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

  it("dùng chung cột phải với drawer chi tiết: Thông tin chung & Thuộc tính nằm ở rightPanel, không trùng ở Thông tin xe", async () => {
    renderDrawer();
    const body = await screen.findByTestId("case-garage-create-body");
    const rightPanel = await screen.findByTestId("drawer-desktop-right-panel");
    expect(screen.getByTestId("case-garage-create-drawer")).toBeInTheDocument();

    expect(
      await within(rightPanel).findByText("Thông tin chung"),
    ).toBeInTheDocument();
    expect(
      await within(rightPanel).findByText("Thuộc tính mặc định"),
    ).toBeInTheDocument();
    expect(screen.getByText("Không tính vào báo cáo")).toBeInTheDocument();
    expect(screen.getByText("Không theo dõi công nợ")).toBeInTheDocument();

    // Cố vấn dịch vụ chỉ có một ô (ở Thông tin chung bên cột phải), không lặp ở Thông tin xe.
    expect(within(body).queryByLabelText("Cố vấn dịch vụ")).toBeNull();
    expect(within(rightPanel).getAllByLabelText("Cố vấn dịch vụ")).toHaveLength(
      1,
    );
  });

  it("nhập thông tin tối thiểu + ghi chú nội bộ và bấm Lưu gọi create + updateConfig", async () => {
    vi.mocked(casesApi.create).mockResolvedValue({
      message: "ok",
      data: { id: "new-c1", caseCode: "RO-999" },
    } as never);
    vi.mocked(casesApi.updateConfig).mockResolvedValue({} as never);

    const { onCreated } = renderDrawer();
    await screen.findByTestId("case-garage-create-drawer");
    await screen.findByText("Thuộc tính mặc định");

    fireEvent.change(screen.getByLabelText("Số chứng từ"), {
      target: { value: "VV-CUSTOM-01" },
    });
    fireEvent.change(screen.getByLabelText("Biển số xe"), {
      target: { value: "51A-999.99" },
    });
    fireEvent.change(screen.getByLabelText("Số điện thoại"), {
      target: { value: "912345678" },
    });
    fireEvent.change(screen.getByLabelText("Khách hàng"), {
      target: { value: "Chị Bình" },
    });

    const notesInput = screen.getByPlaceholderText(/ghi chú/i);
    fireEvent.change(notesInput, { target: { value: "Khách hẹn 14h" } });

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
