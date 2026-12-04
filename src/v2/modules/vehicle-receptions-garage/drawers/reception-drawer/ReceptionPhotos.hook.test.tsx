import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  OTHER_PHOTO_ANGLE,
  ReceptionStage,
  ReceptionStatus,
} from "@/v2/core/vehicle-receptions";
import {
  photo,
  receptionDetail,
} from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useReceptionPhotos } from "./ReceptionPhotos.hook";

const uploadPhotos = vi.fn();
const deletePhoto = vi.fn();
const toast = {
  t: (k: string) => k,
  ok: vi.fn(),
  fail: vi.fn(),
  warn: vi.fn(),
};

vi.mock("../../api", () => ({
  useReceptionPhotoSrcs: () => ({}),
  useVehicleReceptionMutations: () => ({
    uploadPhotos: { mutateAsync: uploadPhotos },
    deletePhoto: { mutateAsync: deletePhoto, isPending: false },
  }),
}));
vi.mock("../../hooks/useReceptionToast", () => ({
  useReceptionToast: () => toast,
}));

const file = new File(["a"], "a.jpg", { type: "image/jpeg" });

describe("useReceptionPhotos", () => {
  beforeEach(() => vi.clearAllMocks());

  it("phiếu nháp: lần nhận xe, sửa được, có tên hạng mục và tải ảnh theo góc", async () => {
    const detail = receptionDetail();
    const { result } = renderHook(() => useReceptionPhotos(detail));
    expect(result.current.stage).toBe(ReceptionStage.RECEPTION);
    expect(result.current.editable).toBe(true);
    expect(result.current.photos).toHaveLength(1);
    expect(result.current.itemNames.c1).toBe("Máy lạnh");

    uploadPhotos.mockResolvedValue(undefined);
    await act(() => result.current.upload("FRONT_LEFT", [file]));
    expect(uploadPhotos).toHaveBeenCalledWith({
      id: "r1",
      stage: ReceptionStage.RECEPTION,
      angle: "FRONT_LEFT",
      checkId: undefined,
      files: [file],
    });
    expect(toast.ok).toHaveBeenCalledWith("photosUploaded");
    expect(result.current.uploadingAngle).toBeNull();
  });

  it("xe đã nhận: mặc định lần giao; ảnh theo hạng mục dùng góc khác", async () => {
    const detail = receptionDetail({ status: ReceptionStatus.RECEIVED });
    const { result } = renderHook(() => useReceptionPhotos(detail));
    expect(result.current.stage).toBe(ReceptionStage.DELIVERY);
    expect(result.current.editable).toBe(true);

    const item = detail.checks.RECEPTION[0].items[0];
    await act(() =>
      result.current.uploadForItem(item, ReceptionStage.DELIVERY, [file]),
    );
    expect(uploadPhotos).toHaveBeenCalledWith(
      expect.objectContaining({
        stage: ReceptionStage.DELIVERY,
        angle: OTHER_PHOTO_ANGLE,
        checkId: "c1",
      }),
    );
  });

  it("tải ảnh lỗi thì báo lỗi; phiếu đã giao không sửa được", async () => {
    const error = new Error("boom");
    uploadPhotos.mockRejectedValue(error);
    const detail = receptionDetail({ status: ReceptionStatus.DELIVERED });
    const { result } = renderHook(() => useReceptionPhotos(detail));
    expect(result.current.editable).toBe(false);
    await act(() => result.current.upload("FRONT_LEFT", [file]));
    expect(toast.fail).toHaveBeenCalledWith(error);
  });

  it("xóa ảnh qua confirmDelete; lỗi thì giữ ảnh đang chọn", async () => {
    const detail = receptionDetail();
    const { result } = renderHook(() => useReceptionPhotos(detail));
    act(() => result.current.setDeleteTarget(photo()));
    deletePhoto.mockRejectedValueOnce(new Error("x"));
    await act(() => result.current.confirmDelete());
    expect(toast.fail).toHaveBeenCalled();
    expect(result.current.deleteTarget?.id).toBe("p1");

    deletePhoto.mockResolvedValue(undefined);
    await act(() => result.current.confirmDelete());
    expect(deletePhoto).toHaveBeenLastCalledWith({ id: "r1", photoId: "p1" });
    expect(toast.ok).toHaveBeenCalledWith("photoDeleted");
    expect(result.current.deleteTarget).toBeNull();
  });

  it("chưa có phiếu thì không làm gì", async () => {
    const { result } = renderHook(() => useReceptionPhotos(undefined));
    expect(result.current.photos).toEqual([]);
    expect(result.current.editable).toBe(false);
    await act(() => result.current.upload("FRONT_LEFT", [file]));
    expect(uploadPhotos).not.toHaveBeenCalled();
  });
});
