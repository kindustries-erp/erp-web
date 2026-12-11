import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { casesApi } from "../api/casesApi";
import { useGarageCaseCreate } from "./useGarageCaseCreate";

const createFromReception = vi.fn();
let prefill: { data?: object; isLoading: boolean; error: unknown } = {
  isLoading: false,
  error: null,
};

vi.mock("../api/casesApi", () => ({
  casesApi: { create: vi.fn(), updateConfig: vi.fn() },
}));
vi.mock("@/v2/modules/vehicle-receptions-garage", () => ({
  useReceptionCaseDraftQuery: () => prefill,
  useCreateCaseFromReceptionMutation: () => ({
    mutateAsync: createFromReception,
    isPending: false,
  }),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

const setup = (fromReception: string | null) => {
  const onCreated = vi.fn();
  const hook = renderHook(() => useGarageCaseCreate(fromReception, onCreated), {
    wrapper,
  });
  return { ...hook, onCreated };
};

describe("useGarageCaseCreate", () => {
  beforeEach(() => {
    vi.mocked(casesApi.create).mockReset();
    vi.mocked(casesApi.updateConfig).mockReset();
    createFromReception.mockReset();
    prefill = { isLoading: false, error: null };
  });

  it("phiếu độc lập: form trống, thiếu biển số/SĐT thì không gọi API", async () => {
    const { result } = setup(null);
    expect(result.current.form?.draft.header.licensePlate).toBe("");
    // Có sẵn một dòng trống để nhập ngay.
    expect(result.current.form?.draft.lines).toHaveLength(1);
    await act(async () => result.current.save());
    expect(casesApi.create).not.toHaveBeenCalled();
    expect(result.current.form?.errors?.header).toEqual(
      expect.arrayContaining(["licensePlate", "customerPhone", "customerName"]),
    );
  });

  it("phiếu độc lập: Lưu gửi đầu phiếu kèm hạng mục rồi mở phiếu vừa tạo", async () => {
    vi.mocked(casesApi.create).mockResolvedValue({
      message: "ok",
      data: { id: "c1", caseCode: "RO-1" },
    } as never);
    const { result, onCreated } = setup(null);
    const form = () => result.current.form!;
    act(() =>
      form().onHeaderChange({
        ...form().draft.header,
        licensePlate: "51A-123.45",
        customerPhone: "912345678",
        customerName: "Anh An",
      }),
    );
    act(() =>
      form().onLinesChange([
        {
          ...form().draft.lines[0],
          productTypeCode: "DV",
          productName: "Thay nhớt",
          unitPrice: 100,
        },
      ]),
    );
    act(() =>
      form().onQuoteChange({ ...form().draft.quote, discountRate: 10 }),
    );
    // Dòng trống thêm sau không gửi lên.
    act(() => form().onAddLine());
    expect(result.current.dirty).toBe(true);
    await act(async () => result.current.save());
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("c1"));
    const payload = vi.mocked(casesApi.create).mock.calls[0][0];
    expect(payload).toMatchObject({
      licensePlate: "51A-123.45",
      customerPhone: "84912345678",
      quote: { discountRate: 10 },
      services: [
        expect.objectContaining({
          lineNumber: 1,
          productTypeCode: "DV",
          productName: "Thay nhớt",
        }),
      ],
    });
    expect(createFromReception).not.toHaveBeenCalled();
    // Không chọn phân loại thì không gọi cấu hình.
    expect(casesApi.updateConfig).not.toHaveBeenCalled();
  });

  const fillRequired = (result: {
    current: ReturnType<typeof useGarageCaseCreate>;
  }) =>
    act(() =>
      result.current.form!.onHeaderChange({
        ...result.current.form!.draft.header,
        licensePlate: "51A-123.45",
        customerPhone: "912345678",
        customerName: "Anh An",
      }),
    );

  it("chọn Phân loại ERP: tạo xong lưu cấu hình theo id phiếu vừa tạo", async () => {
    vi.mocked(casesApi.create).mockResolvedValue({
      message: "ok",
      data: { id: "c1", caseCode: "RO-1" },
    } as never);
    vi.mocked(casesApi.updateConfig).mockResolvedValue({} as never);
    const { result, onCreated } = setup(null);
    fillRequired(result);
    act(() => result.current.setCategoryId("cat-retail"));
    expect(result.current.categoryId).toBe("cat-retail");
    await act(async () => result.current.save());
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("c1"));
    expect(casesApi.updateConfig).toHaveBeenCalledWith("c1", {
      categoryId: "cat-retail",
    });
  });

  it("lưu phân loại lỗi: vẫn mở phiếu đã tạo", async () => {
    vi.mocked(casesApi.create).mockResolvedValue({
      message: "ok",
      data: { id: "c2", caseCode: "RO-2" },
    } as never);
    vi.mocked(casesApi.updateConfig).mockRejectedValue(new Error("400"));
    const { result, onCreated } = setup(null);
    fillRequired(result);
    act(() => result.current.setCategoryId("cat-retail"));
    await act(async () => result.current.save());
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("c2"));
  });

  it("từ phiếu tiếp nhận: điền sẵn, Lưu gọi create-case của phiếu đó", async () => {
    prefill = {
      isLoading: false,
      error: null,
      data: {
        licensePlate: "30K-999.99",
        customerName: "An",
        customerPhone: "84909123456",
        requestDescription: "Kêu gầm",
        extraData: { reception: { id: "r1", receptionNo: "TN-1" } },
      },
    };
    createFromReception.mockResolvedValue({
      id: "r1",
      caseId: "c2",
      caseCode: "RO-2",
    });
    const { result, onCreated } = setup("r1");
    expect(result.current.receptionNo).toBe("TN-1");
    const header = result.current.form!.draft.header;
    expect(header).toMatchObject({
      licensePlate: "30K-999.99",
      customerName: "An",
      customerPhone: "909123456",
      requestDescription: "Kêu gầm",
    });
    expect(result.current.dirty).toBe(false);
    await act(async () => result.current.save());
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("c2"));
    expect(createFromReception).toHaveBeenCalledWith({
      receptionId: "r1",
      payload: expect.objectContaining({
        licensePlate: "30K-999.99",
        customerPhone: "84909123456",
      }),
    });
    expect(casesApi.create).not.toHaveBeenCalled();
  });

  it("từ phiếu tiếp nhận đang tải: chưa có form", () => {
    prefill = { isLoading: true, error: null };
    const { result } = setup("r1");
    expect(result.current.form).toBeUndefined();
    expect(result.current.loading).toBe(true);
  });

  it("tạo lỗi thì không mở phiếu", async () => {
    prefill = {
      isLoading: false,
      error: null,
      data: { licensePlate: "30K-1", customerPhone: "84909123456" },
    };
    createFromReception.mockRejectedValue(new Error("409"));
    const { result, onCreated } = setup("r1");
    await act(async () => result.current.save());
    expect(onCreated).not.toHaveBeenCalled();
  });
});
