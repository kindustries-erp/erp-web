import { describe, expect, it, vi } from "vitest";

import type { ActionGroup } from "@/shared/components/ActionDropdown";

import {
  buildGarageHeaderActions,
  buildGarageMainAction,
} from "./buildGarageHeaderActions";

const translate = (_key: string, def?: string) => def ?? _key;

function findExportGroup(groups: ReturnType<typeof buildGarageHeaderActions>) {
  return groups[0] as ActionGroup;
}

describe("buildGarageHeaderActions", () => {
  it("KGara đã ngừng: dropdown chỉ còn xem sơ đồ quy trình", () => {
    const actions = buildGarageHeaderActions({}, translate);
    const labels = findExportGroup(actions).items.map((item) => item.label);

    expect(labels).toEqual(["Xem sơ đồ quy trình"]);
  });

  it("bấm action sơ đồ gọi đúng callback onOpenWorkflow", () => {
    const onOpenWorkflow = vi.fn();
    const actions = buildGarageHeaderActions({ onOpenWorkflow }, translate);

    findExportGroup(actions).items[0].onClick();

    expect(onOpenWorkflow).toHaveBeenCalledTimes(1);
  });

  it("KGara đã ngừng: nút chính là Xuất Excel, kể cả khi có quyền đồng bộ", () => {
    const onSync = vi.fn();
    const onExportExcel = vi.fn();
    const main = buildGarageMainAction(
      { canSyncGarage: true, onSync, onExportExcel },
      translate,
    );

    main.onCreate?.();

    expect(main.createLabel).toBe("Xuất Excel");
    expect(onExportExcel).toHaveBeenCalledTimes(1);
    expect(onSync).not.toHaveBeenCalled();
  });
});
