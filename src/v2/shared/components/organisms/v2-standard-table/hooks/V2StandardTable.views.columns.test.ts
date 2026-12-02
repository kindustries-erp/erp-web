import { act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { V2ViewModeItem } from "@/v2/shared/components/molecules/v2-view-mode-combobox";
import {
  createViewPrefs,
  createViewStorage,
  renderViews,
  viewModes,
} from "../mocks/V2StandardTable.views.fixture";

const AUDIT_COLUMNS = {
  visibility: { name: false },
  order: ["qty", "code", "name"],
};

const modesWithColumns = () => {
  const modes = viewModes();
  const items: V2ViewModeItem[] = [
    modes.items[0],
    { ...modes.items[1], columns: AUDIT_COLUMNS },
  ];
  return { ...modes, items };
};

describe("cột của chế độ xem hệ thống", () => {
  it("chọn view có khai báo cột thì bảng áp cột rồi báo trang", () => {
    const prefs = createViewPrefs();
    const modes = modesWithColumns();
    const hook = renderViews({ prefs, modes });
    act(() => hook.result.current.viewModes!.onSelect("audit"));
    expect(prefs.applyView).toHaveBeenCalledWith(AUDIT_COLUMNS);
    expect(modes.onSelect).toHaveBeenCalledWith("audit");
  });

  it("view không khai báo cột thì không đụng cột", () => {
    const prefs = createViewPrefs();
    const hook = renderViews({ prefs, modes: modesWithColumns() });
    act(() => hook.result.current.viewModes!.onSelect("overview"));
    expect(prefs.applyView).not.toHaveBeenCalled();
  });

  it("view tùy chỉnh dựa trên view hệ thống vẫn giữ cột của nó", () => {
    const prefs = createViewPrefs();
    const custom = {
      key: "mine",
      label: "Của tôi",
      baseKey: "audit",
      visibility: { qty: false },
      order: ["code", "name", "qty"],
    };
    const hook = renderViews({
      prefs,
      modes: modesWithColumns(),
      storage: createViewStorage({ customViews: [custom] }),
    });
    act(() => hook.result.current.viewModes!.onSelect("mine"));
    expect(prefs.applyView).toHaveBeenCalledTimes(1);
    expect(prefs.applyView).toHaveBeenCalledWith(custom);
  });
});
