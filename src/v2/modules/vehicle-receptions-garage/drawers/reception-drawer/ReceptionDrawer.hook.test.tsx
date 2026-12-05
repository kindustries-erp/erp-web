import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ReceptionStatus,
  type ReceptionDetail,
} from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useReceptionDrawer } from "./ReceptionDrawer.hook";

const create = vi.fn();
const update = vi.fn();
const submitDraft = vi.fn();
const toast = {
  t: (k: string) => k,
  ok: vi.fn(),
  fail: vi.fn(),
  warn: vi.fn(),
};
const param = {
  openValue: null as string | null,
  isNew: false,
  openId: null as string | null,
  open: vi.fn(),
  openNew: vi.fn(),
  replace: vi.fn(),
  close: vi.fn(),
};
let detail: ReceptionDetail | undefined;
let canUpdate = true;

vi.mock("../../api", () => ({
  useReceptionDetailQuery: () => ({ data: detail, isLoading: false }),
  useCheckTemplatesQuery: () => ({ data: undefined }),
  useVehicleReceptionMutations: () => ({
    create: { mutateAsync: create, isPending: false },
    update: { mutateAsync: update, isPending: false },
  }),
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => canUpdate,
}));
vi.mock("../../hooks/useReceptionOpenParam", () => ({
  useReceptionOpenParam: () => param,
}));
vi.mock("../../hooks/useReceptionToast", () => ({
  useReceptionToast: () => toast,
}));
vi.mock("./NewReceptionDraft.hook", () => ({
  useNewReceptionDraft: () => ({ submit: submitDraft }),
}));

const openExisting = (d: ReceptionDetail) => {
  detail = d;
  Object.assign(param, { openValue: d.id, openId: d.id, isNew: false });
};

describe("useReceptionDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    canUpdate = true;
    detail = undefined;
    Object.assign(param, { openValue: null, openId: null, isNew: false });
  });

  it("phiếu mới: tạo phiếu, lưu nháp checklist/ảnh rồi thay URL bằng id thật", async () => {
    Object.assign(param, { openValue: "new", isNew: true });
    const created = receptionDetail({ id: "r9" });
    create.mockResolvedValue(created);
    const { result } = renderHook(() => useReceptionDrawer());
    expect(result.current.open).toBe(true);
    expect(result.current.entryMode).toBe(true);

    act(() =>
      result.current.patch({ customerName: "An", licensePlate: "51H-1" }),
    );
    act(() => result.current.changePhone("912345678"));
    let saved: ReceptionDetail | null = null;
    await act(async () => {
      saved = await result.current.save();
    });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        customerName: "An",
        licensePlate: "51H-1",
        customerPhone: "912345678",
        customerId: null,
      }),
    );
    expect(submitDraft).toHaveBeenCalledWith(created);
    expect(toast.ok).toHaveBeenCalledWith("created");
    expect(param.replace).toHaveBeenCalledWith("r9");
    expect(saved).toBe(created);
  });

  it("chọn khách thì điền id, mã, tên; gõ số khác thì bỏ khách", () => {
    Object.assign(param, { openValue: "new", isNew: true });
    const { result } = renderHook(() => useReceptionDrawer());
    act(() =>
      result.current.resolveCustomer({
        id: "g1",
        code: "KHG-0001",
        name: "Nguyễn An",
      } as never),
    );
    expect(result.current.form).toMatchObject({
      customerId: "g1",
      customerCode: "KHG-0001",
      customerName: "Nguyễn An",
    });
    act(() => result.current.changePhone("98"));
    expect(result.current.form).toMatchObject({
      customerPhone: "98",
      customerId: null,
      customerCode: "",
      customerName: "Nguyễn An",
    });
    expect(result.current.attempted).toBe(false);
  });

  it("thiếu tên khách hoặc biển số thì cảnh báo, không gọi API", async () => {
    Object.assign(param, { openValue: "new", isNew: true });
    const { result } = renderHook(() => useReceptionDrawer());
    await act(async () => {
      expect(await result.current.save()).toBeNull();
    });
    expect(toast.warn).toHaveBeenCalledWith(
      "v2.receptionsGarage.drawer.required",
    );
    expect(create).not.toHaveBeenCalled();
  });

  it("phiếu đã nhận: sửa header gọi update và thoát chế độ sửa", async () => {
    openExisting(receptionDetail({ status: ReceptionStatus.RECEIVED }));
    update.mockResolvedValue(detail);
    const { result } = renderHook(() => useReceptionDrawer());
    expect(result.current.entryMode).toBe(false);
    expect(result.current.canEdit).toBe(true);

    act(() => result.current.startEdit());
    expect(result.current.formMode).toBe(true);
    await act(async () => {
      await result.current.save();
    });
    expect(update).toHaveBeenCalledWith({
      id: "r1",
      form: expect.objectContaining({ customerName: "Nguyễn Văn An" }),
    });
    expect(toast.ok).toHaveBeenCalledWith("saved");
    expect(result.current.formMode).toBe(false);
  });

  it("không có quyền sửa thì phiếu nháp không vào chế độ nhập; lỗi API thì báo lỗi", async () => {
    canUpdate = false;
    openExisting(receptionDetail());
    const error = new Error("boom");
    update.mockRejectedValue(error);
    const { result } = renderHook(() => useReceptionDrawer());
    expect(result.current.entryMode).toBe(false);
    await act(async () => {
      expect(await result.current.save()).toBeNull();
    });
    expect(toast.fail).toHaveBeenCalledWith(error);
  });

  it("phiếu đã giao thì không sửa được header", () => {
    openExisting(receptionDetail({ status: ReceptionStatus.DELIVERED }));
    const { result } = renderHook(() => useReceptionDrawer());
    expect(result.current.canEdit).toBe(false);
  });
});
