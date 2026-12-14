import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { toChecklistDraft } from "@/v2/core/vehicle-receptions";
import { checkSections } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { V2SectionStatus } from "@/v2/shared/components/molecules/v2-section-nav";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import { emptyReceptionForm } from "./ReceptionDrawer.helper";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";
import {
  ReceptionSectionKey,
  useReceptionSectionNav,
} from "./ReceptionSectionNav.hook";

const ctl = (over: Partial<ReceptionDrawerController> = {}) =>
  ({
    t: (k: string) => k,
    formMode: true,
    attempted: false,
    form: emptyReceptionForm(),
    ...over,
  }) as unknown as ReceptionDrawerController;
const checks = {
  sections: checkSections(),
  draft: toChecklistDraft(checkSections()),
} as unknown as ReceptionChecksController;
const photos = (n: number) =>
  ({
    photos: Array.from({ length: n }),
  }) as unknown as ReceptionPhotosController;

const run = (c: ReceptionDrawerController, p = photos(0)) =>
  renderHook(() => useReceptionSectionNav(c, checks, p)).result.current.items;

describe("useReceptionSectionNav", () => {
  it("3 bước theo thứ tự thông tin → kiểm tra → ảnh", () => {
    expect(run(ctl()).map((i) => i.key)).toEqual([
      ReceptionSectionKey.INFO,
      ReceptionSectionKey.CHECKS,
      ReceptionSectionKey.PHOTOS,
    ]);
  });

  it("phiếu mới trống: thông tin chưa đủ, đã bấm lưu thì báo lỗi", () => {
    expect(run(ctl())[0].status).toBe(V2SectionStatus.PARTIAL);
    expect(run(ctl({ attempted: true }))[0].status).toBe(V2SectionStatus.ERROR);
  });

  it("đủ ô bắt buộc thì thông tin xong; có ảnh thì bước ảnh xong", () => {
    const form = {
      ...emptyReceptionForm(),
      customerPhone: "912345678",
      customerName: "A",
      licensePlate: "51A12345",
    };
    const items = run(ctl({ form }), photos(2));
    expect(items[0].status).toBe(V2SectionStatus.COMPLETE);
    expect(items[2].status).toBe(V2SectionStatus.COMPLETE);
  });

  it("chế độ xem: thông tin luôn đủ", () => {
    expect(run(ctl({ formMode: false }))[0].status).toBe(
      V2SectionStatus.COMPLETE,
    );
  });
});
