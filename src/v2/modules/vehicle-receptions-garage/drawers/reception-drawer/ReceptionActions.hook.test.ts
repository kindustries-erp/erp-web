import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReceptionAction, ReceptionStatus } from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useReceptionActions } from "./ReceptionActions.hook";
import { ReceptionConfirm } from "./ReceptionDrawer.type";

const mut = () => ({
  mutateAsync: vi.fn().mockResolvedValue({}),
  isPending: false,
});
const m = { receive: mut(), deliver: mut(), cancel: mut(), remove: mut() };
const toast = { ok: vi.fn(), fail: vi.fn() };
let perm = true;

vi.mock("../../api", () => ({ useVehicleReceptionMutations: () => m }));
vi.mock("../../hooks/useReceptionToast", () => ({
  useReceptionToast: () => toast,
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => perm,
}));

const setup = (status = ReceptionStatus.DRAFT, before = true) => {
  const onDeleted = vi.fn();
  const beforeTransition = vi.fn().mockResolvedValue(before);
  const hook = renderHook(() =>
    useReceptionActions(
      receptionDetail({ status }),
      [],
      beforeTransition,
      onDeleted,
    ),
  );
  return { ...hook, onDeleted, beforeTransition };
};

describe("useReceptionActions", () => {
  beforeEach(() => {
    perm = true;
    vi.clearAllMocks();
  });

  it("phiếu nháp cho nhận xe, hủy, xóa; không cho giao xe", () => {
    const { result } = setup();
    expect(result.current.can(ReceptionAction.RECEIVE)).toBe(true);
    expect(result.current.can(ReceptionAction.DELETE)).toBe(true);
    expect(result.current.can(ReceptionAction.DELIVER)).toBe(false);
  });

  it("không có quyền thì không thao tác được", () => {
    perm = false;
    const { result } = setup();
    expect(result.current.can(ReceptionAction.RECEIVE)).toBe(false);
  });

  it("nhận xe: lưu checklist trước rồi gọi receive và đóng hộp xác nhận", async () => {
    const { result, beforeTransition } = setup();
    act(() => result.current.open(ReceptionConfirm.RECEIVE));
    await act(() => result.current.run());
    expect(beforeTransition).toHaveBeenCalled();
    expect(m.receive.mutateAsync).toHaveBeenCalledWith("r1");
    expect(toast.ok).toHaveBeenCalledWith("received");
    expect(result.current.confirm).toBeNull();
  });

  it("lưu checklist thất bại thì dừng, không chuyển trạng thái", async () => {
    const { result } = setup(ReceptionStatus.RECEIVED, false);
    act(() => result.current.open(ReceptionConfirm.DELIVER));
    await act(() => result.current.run());
    expect(m.deliver.mutateAsync).not.toHaveBeenCalled();
    expect(result.current.confirm).toBe(ReceptionConfirm.DELIVER);
  });

  it("hủy gửi lý do đã cắt khoảng trắng", async () => {
    const { result } = setup();
    act(() => result.current.open(ReceptionConfirm.CANCEL));
    act(() => result.current.setReason("  khách đổi ý  "));
    await act(() => result.current.run());
    expect(m.cancel.mutateAsync).toHaveBeenCalledWith({
      id: "r1",
      reason: "khách đổi ý",
    });
  });

  it("xóa nháp gọi onDeleted; lỗi API thì báo lỗi", async () => {
    const { result, onDeleted } = setup();
    act(() => result.current.open(ReceptionConfirm.DELETE));
    await act(() => result.current.run());
    expect(onDeleted).toHaveBeenCalled();

    m.receive.mutateAsync.mockRejectedValueOnce(new Error("x"));
    act(() => result.current.open(ReceptionConfirm.RECEIVE));
    await act(() => result.current.run());
    expect(toast.fail).toHaveBeenCalled();
  });
});
