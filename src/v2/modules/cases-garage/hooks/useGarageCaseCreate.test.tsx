import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  caseDetail,
  caseLine,
} from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { casesApi } from "../api/casesApi";
import { useGarageCaseCreate } from "./useGarageCaseCreate";

const createFromReception = vi.fn();
let prefill: { data?: object; isLoading: boolean; error: unknown } = {
  isLoading: false,
  error: null,
};

vi.mock("../api/casesApi", () => ({
  casesApi: {
    create: vi.fn(),
    updateConfig: vi.fn(),
    detail: vi.fn(),
    plateSuggest: vi.fn(),
  },
}));
const defaultBranch = { data: { id: "pq", name: "Phổ Quang" } };
vi.mock("@/v2/shared/hooks/useV2GarageDefaultBranchQuery", () => ({
  useV2GarageDefaultBranchQuery: () => defaultBranch,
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

const setup = (
  fromReception: string | null,
  cloneFrom: string | null = null,
) => {
  const onCreated = vi.fn();
  const hook = renderHook(
    () => useGarageCaseCreate(fromReception, onCreated, cloneFrom, "b1"),
    { wrapper },
  );
  return { ...hook, onCreated };
};

describe("useGarageCaseCreate", () => {
  beforeEach(() => {
    vi.mocked(casesApi.create).mockReset();
    vi.mocked(casesApi.updateConfig).mockReset();
    vi.mocked(casesApi.detail).mockReset();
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

  it("phiếu mới: Cố vấn dịch vụ mặc định là người đang đăng nhập", () => {
    useAuthStore.setState({
      employee: { full_name: "Trần Cố Vấn", employee_code: "NV001" },
    } as never);
    try {
      const { result } = setup(null);
      expect(result.current.form?.draft.header).toMatchObject({
        advisorCode: "NV001",
        advisorName: "Trần Cố Vấn",
      });
    } finally {
      useAuthStore.setState({ employee: null } as never);
    }
  });

  it("đổi báo giá và đầu phiếu trong cùng một lần (chọn bên bảo hiểm) thì giữ cả hai", () => {
    const { result } = setup(null);
    const form = result.current.form!;
    act(() => {
      form.onQuoteChange({
        ...form.draft.quote,
        isInsuranceVehicle: true,
        insurerName: "BHBViet",
      });
      form.onHeaderChange({
        ...form.draft.header,
        insurerTaxCode: "0323232234",
      });
    });
    expect(result.current.form?.draft.quote).toMatchObject({
      isInsuranceVehicle: true,
      insurerName: "BHBViet",
    });
    expect(result.current.form?.draft.header.insurerTaxCode).toBe("0323232234");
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

  it("xe đang ở Tiếp nhận trên bảng xưởng: báo đã chuyển phiếu sang Báo giá, mở đúng phiếu đó", async () => {
    vi.mocked(casesApi.create).mockResolvedValue({
      message: "ok",
      data: { id: "c-intake", caseCode: "GR-PDV2612-0007" },
      promoted: true,
    } as never);
    const original = useV2ToastStore.getState().showToast;
    const showToast = vi.fn();
    useV2ToastStore.setState({ showToast });
    const { result, onCreated } = setup(null);
    fillRequired(result);
    await act(async () => result.current.save());
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("c-intake"));
    expect(showToast).toHaveBeenCalledWith({
      title: expect.stringContaining("từ Tiếp nhận sang Báo giá"),
      variant: "success",
    });
    useV2ToastStore.setState({ showToast: original });
  });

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
      branchId: "b1",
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

  it("nhân bản: điền sẵn từ phiếu gốc (kèm phân loại), Lưu gọi POST /cases-garage thành phiếu mới", async () => {
    vi.mocked(casesApi.detail).mockResolvedValue(
      caseDetail({
        id: "c0",
        caseCode: "RO-0",
        origin: "NATIVE",
        customerPhone: "84909123456",
        categoryId: "cat-1",
        receivedAt: "2026-12-01T01:44:00.000Z",
        services: [caseLine({ id: "l1", lineNumber: 1 })],
      }),
    );
    vi.mocked(casesApi.create).mockResolvedValue({
      message: "ok",
      data: { id: "c3", caseCode: "RO-3" },
    } as never);
    const { result, onCreated } = setup(null, "c0");
    await waitFor(() => expect(result.current.form).toBeDefined());
    expect(casesApi.detail).toHaveBeenCalledWith("c0");
    expect(result.current.cloneCode).toBe("RO-0");
    expect(result.current.categoryId).toBe("cat-1");
    expect(result.current.dirty).toBe(false);
    const { header, lines } = result.current.form!.draft;
    expect(header.licensePlate).toBe("51A-123.45");
    expect(header.receivedAt).toBe("");
    expect(lines.map((l) => l.lineId)).toEqual([null]);

    await act(async () => result.current.save());
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("c3"));
    const payload = vi.mocked(casesApi.create).mock.calls[0][0];
    expect(payload.services).toHaveLength(1);
    expect(payload).not.toHaveProperty("receivedAt");
    // Mã do server cấp số kế tiếp, không mang mã gốc hay hậu tố Copy; phân loại gửi kèm để chọn tiền tố.
    expect(payload).not.toHaveProperty("caseCode");
    expect(payload.categoryId).toBe("cat-1");
    expect(casesApi.updateConfig).toHaveBeenCalledWith("c3", {
      categoryId: "cat-1",
    });
  });

  it("chọn biển số đã làm: tải phiếu cũ, điền khách và xe, giữ hạng mục đang nhập", async () => {
    vi.mocked(casesApi.detail).mockResolvedValue(
      caseDetail({
        id: "old",
        customerId: "g1",
        customerCode: "KHG-0001",
        customerName: "Công ty An",
        customerPhone: "84912345678",
        licensePlate: "51L-906.83",
      }),
    );
    const { result } = setup(null);
    const lines = result.current.form?.draft.lines;
    await act(async () => {
      await result.current.form?.plateLookup?.pick({
        caseId: "old",
      } as never);
    });
    expect(casesApi.detail).toHaveBeenCalledWith("old");
    expect(result.current.form?.draft.header).toMatchObject({
      customerId: "g1",
      customerName: "Công ty An",
      customerPhone: "912345678",
      licensePlate: "51L-906.83",
    });
    expect(result.current.form?.draft.lines).toEqual(lines);
  });

  it("chọn khách đã từng sửa chữa: đang nhập xe khác thì giữ biển số và không nhắc ghi chú xe cũ", async () => {
    vi.mocked(casesApi.detail).mockResolvedValue(
      caseDetail({
        id: "old2",
        customerName: "Công ty An",
        customerPhone: "84912345678",
        licensePlate: "51L-906.83",
      }),
    );
    const { result } = setup(null);
    const pick = (plate: string) =>
      act(async () => {
        const header = result.current.form!.draft.header;
        result.current.form?.onHeaderChange?.({
          ...header,
          licensePlate: plate,
        });
        await result.current.form?.plateLookup?.pickCustomer(
          {
            caseId: "old2",
            licensePlate: "51L-906.83",
            lastCompletionNote: { note: "Thay má phanh" },
          } as never,
          plate,
        );
      });
    await pick("60A-111.22");
    expect(result.current.form?.draft.header).toMatchObject({
      customerName: "Công ty An",
      licensePlate: "60A-111.22",
    });
    expect(result.current.form?.plateLookup?.previousNote).toBeNull();
    await pick("");
    expect(result.current.form?.draft.header.licensePlate).toBe("51L-906.83");
    expect(result.current.form?.plateLookup?.previousNote?.note).toBe(
      "Thay má phanh",
    );
  });

  it("chi nhánh điền sẵn mặc định garage, không theo shell; đổi thì gửi chi nhánh đã chọn", async () => {
    vi.mocked(casesApi.create).mockResolvedValue({
      data: { id: "c9", caseCode: "GR-9" },
    } as never);
    const { result } = setup(null);
    expect(result.current.branch).toEqual({ id: "pq", name: "Phổ Quang" });
    fillRequired(result);
    await act(async () => result.current.save());
    expect(vi.mocked(casesApi.create).mock.lastCall?.[0]).toMatchObject({
      branchId: "pq",
    });
    act(() => result.current.setBranch({ id: "lvl", name: "LVL" }));
    await act(async () => result.current.save());
    expect(vi.mocked(casesApi.create).mock.lastCall?.[0]).toMatchObject({
      branchId: "lvl",
    });
  });
});
