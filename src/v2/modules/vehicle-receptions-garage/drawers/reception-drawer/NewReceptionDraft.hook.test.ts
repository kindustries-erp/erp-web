import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CheckResult,
  CheckResultType,
  CheckTemplateKind,
  OTHER_PHOTO_ANGLE,
  ReceptionStage,
  VehicleBodyType,
  type CheckTemplateTree,
} from "@/v2/core/vehicle-receptions";
import {
  angle,
  receptionDetail,
} from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useNewReceptionDraft } from "./NewReceptionDraft.hook";

const saveChecks = vi.fn();
const uploadPhotos = vi.fn();
vi.mock("../../api", () => ({
  useVehicleReceptionMutations: () => ({
    saveChecks: { mutateAsync: saveChecks },
    uploadPhotos: { mutateAsync: uploadPhotos },
  }),
}));

const tree: CheckTemplateTree = {
  sections: [
    {
      ...angle({
        id: "s1",
        code: "INTERIOR",
        kind: CheckTemplateKind.SECTION,
        resultType: CheckResultType.OK_NG,
      }),
      items: [
        angle({
          id: "t1",
          code: "AIR_CONDITIONER",
          name: "Máy lạnh",
          kind: CheckTemplateKind.ITEM,
        }),
      ],
    },
  ],
  photoAngles: [angle()],
};

describe("useNewReceptionDraft", () => {
  beforeEach(() => {
    saveChecks.mockReset();
    uploadPhotos.mockReset();
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
  });

  it("nhập checklist + ảnh trước khi lưu, sau khi tạo phiếu thì lưu kết quả và tải ảnh", async () => {
    const { result } = renderHook(() =>
      useNewReceptionDraft(true, tree, VehicleBodyType.SEDAN_4D),
    );
    expect(result.current.checks.sections[0].items[0].id).toBe("t1");

    const front = new File(["a"], "front.jpg", { type: "image/jpeg" });
    const ng = new File(["b"], "ng.jpg", { type: "image/jpeg" });
    await act(async () => {
      result.current.checks.setDraft((d) => ({
        ...d,
        items: { AIR_CONDITIONER: { result: CheckResult.NG, note: "Hỏng" } },
      }));
      await result.current.photos.upload("FRONT_LEFT", [front]);
      await result.current.photos.uploadForItem(
        result.current.checks.sections[0].items[0],
        ReceptionStage.RECEPTION,
        [ng],
      );
    });
    expect(result.current.photoCount).toBe(2);
    expect(result.current.photos.photos[1].checkId).toBe("t1");

    const created = receptionDetail({ id: "r9" });
    await act(() => result.current.submit(created));

    expect(saveChecks).toHaveBeenCalledWith(
      expect.objectContaining({ id: "r9", stage: ReceptionStage.RECEPTION }),
    );
    expect(uploadPhotos).toHaveBeenCalledWith({
      id: "r9",
      stage: ReceptionStage.RECEPTION,
      angle: "FRONT_LEFT",
      checkId: undefined,
      files: [front],
    });
    expect(uploadPhotos).toHaveBeenCalledWith({
      id: "r9",
      stage: ReceptionStage.RECEPTION,
      angle: OTHER_PHOTO_ANGLE,
      checkId: "c1",
      files: [ng],
    });
    expect(result.current.photoCount).toBe(0);
  });

  it("xóa ảnh tạm qua confirmDelete", async () => {
    const { result } = renderHook(() =>
      useNewReceptionDraft(true, tree, VehicleBodyType.SEDAN_4D),
    );
    await act(() =>
      result.current.photos.upload("FRONT_LEFT", [
        new File(["a"], "a.jpg", { type: "image/jpeg" }),
      ]),
    );
    act(() =>
      result.current.photos.setDeleteTarget(result.current.photos.photos[0]),
    );
    await act(() => result.current.photos.confirmDelete());
    expect(result.current.photoCount).toBe(0);
  });

  it("ảnh gắn hạng mục hiện trong photoIds của hạng mục và mất khi xóa ảnh", async () => {
    const { result } = renderHook(() =>
      useNewReceptionDraft(true, tree, VehicleBodyType.SEDAN_4D),
    );
    expect(result.current.checks.sections[0].items[0].photoIds).toEqual([]);

    await act(() =>
      result.current.photos.uploadForItem(
        result.current.checks.sections[0].items[0],
        ReceptionStage.RECEPTION,
        [new File(["b"], "ng.jpg", { type: "image/jpeg" })],
      ),
    );
    const localId = result.current.photos.photos[0].id;
    expect(result.current.checks.sections[0].items[0].photoIds).toEqual([
      localId,
    ]);

    act(() =>
      result.current.photos.setDeleteTarget(result.current.photos.photos[0]),
    );
    await act(() => result.current.photos.confirmDelete());
    expect(result.current.checks.sections[0].items[0].photoIds).toEqual([]);
  });
});
