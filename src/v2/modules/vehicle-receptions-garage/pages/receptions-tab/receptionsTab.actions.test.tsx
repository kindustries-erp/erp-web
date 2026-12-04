import { describe, expect, it, vi } from "vitest";
import type { ReceptionListItem } from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { getQuickActions } from "@/v2/shared/components/molecules/v2-table-row-actions/V2TableRowActions.helper";
import { buildReceptionRowActions } from "./receptionsTab.actions";

describe("buildReceptionRowActions", () => {
  it("2 nút nhanh là Xem và In / Xuất PDF", () => {
    const onView = vi.fn();
    const onPrint = vi.fn();
    const row = receptionDetail() as ReceptionListItem;
    const groups = buildReceptionRowActions((k) => k, onView, onPrint)(row);
    const quick = getQuickActions(groups);
    expect(quick.map((a) => a.label)).toEqual([
      "v2.receptionsGarage.actions.view",
      "v2.receptionsGarage.actions.print",
    ]);
    quick[1].onClick();
    expect(onPrint).toHaveBeenCalledWith(row);
    quick[0].onClick();
    expect(onView).toHaveBeenCalledWith(row);
  });
});
