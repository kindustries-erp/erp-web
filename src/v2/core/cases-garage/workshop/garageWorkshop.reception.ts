import type {
  WorkshopBoardEntry,
  WorkshopCaseStatus,
  WorkshopCaseView,
  WorkshopReceptionView,
} from "./garageWorkshop.type";
import { casesOfStatus } from "./garageWorkshop.helper";

/** Phiếu tiếp nhận luôn nằm ở cột Tiếp nhận (chưa có phiếu dịch vụ). */
export const WORKSHOP_RECEPTION_STATUS: WorkshopCaseStatus = "INTAKE";

/** Tìm theo số phiếu, biển số, tên khách, xe và yêu cầu (không phân biệt hoa thường). */
export function filterWorkshopReceptions(
  items: WorkshopReceptionView[],
  search: string,
): WorkshopReceptionView[] {
  const q = search.trim().toLowerCase();
  if (!q) return items;
  return items.filter((r) =>
    [
      r.receptionNo,
      r.licensePlate,
      r.customerName,
      r.vehicleBrandName,
      r.vehicleModelName,
      r.customerRequest,
    ].some((v) => v?.toLowerCase().includes(q)),
  );
}

/** Phút từ lúc nhận xe (chưa nhận thì từ lúc lập phiếu) tới `now`. */
export function receptionWaitingMinutes(
  r: Pick<WorkshopReceptionView, "receivedAt" | "createdAt">,
  now: Date,
): number {
  const start = new Date(r.receivedAt ?? r.createdAt).getTime();
  return Math.max(0, Math.floor((now.getTime() - start) / 60_000));
}

/** Khóa thẻ trên board, không trùng giữa xe và phiếu tiếp nhận. */
export const workshopEntryId = <C extends WorkshopCaseView>(
  e: WorkshopBoardEntry<C>,
) => `${e.kind}:${e.item.id}`;

/**
 * Thẻ của một cột: cột Tiếp nhận có phiếu tiếp nhận trước (phiếu chờ lâu nhất trên cùng) rồi tới xe.
 */
export function entriesOfStatus<C extends WorkshopCaseView>(
  cases: C[],
  receptions: WorkshopReceptionView[],
  status: WorkshopCaseStatus,
): WorkshopBoardEntry<C>[] {
  const caseEntries = casesOfStatus(cases, status).map(
    (item) => ({ kind: "case", item }) as const,
  );
  if (status !== WORKSHOP_RECEPTION_STATUS) return caseEntries;
  const waitingFrom = (r: WorkshopReceptionView) => r.receivedAt ?? r.createdAt;
  const receptionEntries = [...receptions]
    .sort((a, b) => waitingFrom(a).localeCompare(waitingFrom(b)))
    .map((item) => ({ kind: "reception", item }) as const);
  return [...receptionEntries, ...caseEntries];
}
