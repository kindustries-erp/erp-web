import * as React from "react";
import { describe, expect, it } from "vitest";
import { act, render } from "@testing-library/react";
import type {
  V2ViewPresetState,
  V2ViewPresetStorage,
} from "../toolbar/V2StandardTable.toolbar.type";
import type {
  V2ColumnPreferences,
  V2ColumnPreferencesStorage,
} from "../V2StandardTable.type";
import { useV2ColumnPreferences } from "./V2StandardTable.preferences.hook";
import { useV2ViewPresets } from "./V2StandardTable.views.hook";

const memory = <T,>(initial: T | null) => {
  let value = initial;
  return {
    load: () => value,
    save: (_id: string, next: T) => {
      value = next;
    },
    clear: () => {
      value = null;
    },
  };
};

describe("chọn view tự tạo khi trang dựng lại bảng theo filter group", () => {
  it("vẫn lưu được cột và view đang chọn", () => {
    const columns = memory<V2ColumnPreferences>(
      null,
    ) satisfies V2ColumnPreferencesStorage;
    const views = memory<V2ViewPresetState>({
      customViews: [
        {
          key: "mine",
          label: "Của tôi",
          baseKey: "overview",
          visibility: { code: true, name: false },
          order: ["code", "name"],
          filterKey: "done",
        },
      ],
    }) satisfies V2ViewPresetStorage;
    let select: (key: string) => void = () => {};
    let filter = "all";

    function Table({ onFilter }: { onFilter: (key: string) => void }) {
      const prefs = useV2ColumnPreferences({
        tableId: "t",
        columnKeys: ["code", "name"],
        storage: columns,
      });
      const presets = useV2ViewPresets({
        tableId: "t",
        viewModes: {
          items: [{ key: "overview", label: "Tổng quan" }],
          activeKey: "overview",
          onSelect: () => {},
        },
        filterGroup: {
          items: [
            { key: "all", label: "Tất cả" },
            { key: "done", label: "Xong" },
          ],
          activeKey: filter,
          onChange: onFilter,
        },
        prefs,
        storage: views,
      });
      select = presets.viewModes!.onSelect;
      return null;
    }

    function Page() {
      const [key, setKey] = React.useState("all");
      filter = key;
      return <Table key={key} onFilter={setKey} />;
    }

    render(<Page />);
    act(() => select("mine"));

    expect(filter).toBe("done");
    expect(views.load()?.activeKey).toBe("mine");
    expect(columns.load()?.visibility).toEqual({ code: true, name: false });
  });
});
