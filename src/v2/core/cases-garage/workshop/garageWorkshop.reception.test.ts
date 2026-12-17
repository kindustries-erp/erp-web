import { describe, expect, it } from "vitest";
import type {
  WorkshopCaseView,
  WorkshopReceptionView,
} from "./garageWorkshop.type";
import {
  entriesOfStatus,
  filterWorkshopReceptions,
  receptionWaitingMinutes,
  workshopEntryId,
} from "./garageWorkshop.reception";

const rec = (
  over: Partial<WorkshopReceptionView> = {},
): WorkshopReceptionView => ({
  id: "r1",
  receptionNo: "TN-2612-0001",
  status: "RECEIVED",
  licensePlate: "51A12345",
  customerName: "Khách A",
  vehicleBrandName: "Toyota",
  vehicleModelName: "Vios",
  customerRequest: "Thay dầu",
  receivedAt: "2026-12-14T08:00:00.000Z",
  createdAt: "2026-12-14T07:00:00.000Z",
  ...over,
});
const car = (id: string, status: WorkshopCaseView["status"]) =>
  ({
    id,
    status,
    progressStage: null,
    stageStartedAt: null,
  }) as WorkshopCaseView;

describe("garageWorkshop.reception", () => {
  it("lọc theo số phiếu, biển số, khách, yêu cầu", () => {
    const list = [
      rec(),
      rec({
        id: "r2",
        receptionNo: "TN-9",
        licensePlate: "30B",
        customerName: "B",
        customerRequest: null,
      }),
    ];
    expect(
      filterWorkshopReceptions(list, " tn-2612 ").map((r) => r.id),
    ).toEqual(["r1"]);
    expect(filterWorkshopReceptions(list, "30b").map((r) => r.id)).toEqual([
      "r2",
    ]);
    expect(filterWorkshopReceptions(list, "dầu").map((r) => r.id)).toEqual([
      "r1",
    ]);
    expect(filterWorkshopReceptions(list, "")).toHaveLength(2);
  });

  it("thời gian chờ tính từ lúc nhận xe, chưa nhận thì từ lúc lập", () => {
    const now = new Date("2026-12-14T09:30:00.000Z");
    expect(receptionWaitingMinutes(rec(), now)).toBe(90);
    expect(receptionWaitingMinutes(rec({ receivedAt: null }), now)).toBe(150);
  });

  it("cột Tiếp nhận: phiếu tiếp nhận (chờ lâu nhất trước) rồi tới xe; cột khác không có phiếu tiếp nhận", () => {
    const cases = [car("c1", "INTAKE"), car("c2", "QUOTED")];
    const receptions = [
      rec({ id: "r-new", receivedAt: "2026-12-14T09:00:00.000Z" }),
      rec(),
    ];
    expect(
      entriesOfStatus(cases, receptions, "INTAKE").map(workshopEntryId),
    ).toEqual(["reception:r1", "reception:r-new", "case:c1"]);
    expect(
      entriesOfStatus(cases, receptions, "QUOTED").map(workshopEntryId),
    ).toEqual(["case:c2"]);
  });
});
