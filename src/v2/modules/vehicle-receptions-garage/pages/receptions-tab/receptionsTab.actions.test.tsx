import { describe, expect, it, vi } from "vitest";
import {
  ReceptionStatus,
  type ReceptionListItem,
} from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { getQuickActions } from "@/v2/shared/components/molecules/v2-table-row-actions/V2TableRowActions.helper";
import { buildReceptionRowActions } from "./receptionsTab.actions";

const k = (key: string) => `v2.receptionsGarage.actions.${key}`;
const row = (over: Partial<ReceptionListItem> = {}) =>
  ({ ...receptionDetail(), ...over }) as ReceptionListItem;

describe("buildReceptionRowActions", () => {
  it("không có quyền tạo phiếu dịch vụ: 2 nút nhanh là Xem và In / Xuất PDF", () => {
    const onView = vi.fn();
    const onPrint = vi.fn();
    const r = row();
    const quick = getQuickActions(
      buildReceptionRowActions((x) => x, { onView, onPrint })(r),
    );
    expect(quick.map((a) => a.label)).toEqual([k("view"), k("print")]);
    quick[1].onClick();
    expect(onPrint).toHaveBeenCalledWith(r);
    quick[0].onClick();
    expect(onView).toHaveBeenCalledWith(r);
  });

  it("phiếu chưa gắn RO: nút nhanh Tạo phiếu dịch vụ mở form với phiếu đó", () => {
    const onCreateCase = vi.fn();
    const r = row({ status: ReceptionStatus.RECEIVED, caseId: null });
    const quick = getQuickActions(
      buildReceptionRowActions((x) => x, {
        onView: vi.fn(),
        onPrint: vi.fn(),
        onCreateCase,
      })(r),
    );
    expect(quick.map((a) => a.label)).toEqual([k("view"), k("createCase")]);
    quick[1].onClick();
    expect(onCreateCase).toHaveBeenCalledWith(r);
  });

  it.each([
    [ReceptionStatus.RECEIVED, "k1"],
    [ReceptionStatus.DELIVERED, null],
    [ReceptionStatus.CANCELLED, null],
  ])("phiếu %s (caseId %s) không có Tạo phiếu dịch vụ", (status, caseId) => {
    const groups = buildReceptionRowActions((x) => x, {
      onView: vi.fn(),
      onPrint: vi.fn(),
      onCreateCase: vi.fn(),
    })(row({ status, caseId }));
    expect(
      groups.flatMap((g) => g.items).some((i) => i.label === k("createCase")),
    ).toBe(false);
  });
});
