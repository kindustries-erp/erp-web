import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { getV2UserPreferences } from "@/v2/shared/api/userPreferencesApi";
import {
  DEFAULT_V2_UI_SETTINGS,
  useV2UiSettingsStore,
} from "@/v2/shared/stores/useV2UiSettingsStore";
import { V2LoadingVariant } from "@/v2/shared/components/atoms/v2-loading/V2Loading.type";
import { V2FontSizePreset } from "@/v2/shared/theme/v2FontScaleHelper";
import { useV2TablePreferencesStore } from "./useV2TablePreferencesStore";
import {
  loadV2ServerPreferences,
  loadV2TablePreferences,
  toTableMap,
  V2_TABLE_PREFERENCES_TIMEOUT_MS,
} from "./v2ServerPreferences";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

vi.mock("@/v2/shared/api/userPreferencesApi", () => ({
  getV2UserPreferences: vi.fn(),
}));

describe("loadV2ServerPreferences", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2UiSettingsStore.setState({ ...DEFAULT_V2_UI_SETTINGS });
  });

  it("hydrates uiConfigs from /api/v2/user-preferences without blocking on other failures", async () => {
    vi.mocked(v2HttpClient.get).mockRejectedValue(new Error("network"));
    vi.mocked(getV2UserPreferences).mockResolvedValueOnce({
      theme: "midnight",
      language: "vi",
      uiConfigs: {
        fontSize: V2FontSizePreset.LG,
        loadingVariant: V2LoadingVariant.ORBIT,
        topProgressBarEnabled: false,
      },
    });

    await loadV2ServerPreferences();

    expect(v2HttpClient.get).toHaveBeenCalledTimes(1);
    expect(v2HttpClient.get).toHaveBeenCalledWith(
      "/api/v2/table-preferences",
      expect.anything(),
    );
    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.LG);
    expect(useV2UiSettingsStore.getState().loadingVariant).toBe(
      V2LoadingVariant.ORBIT,
    );
    expect(useV2UiSettingsStore.getState().topProgressBarEnabled).toBe(false);
  });
});

const item = (tableId: string, rest: object) => ({
  tableId,
  updatedAt: "2027-01-01T00:00:00.000Z",
  ...rest,
});
const view = (leadInfoKeys: string[]) => ({
  views: { customViews: [], leadInfoKeys },
});
const serverHas = (...items: object[]) =>
  vi.mocked(v2HttpClient.get).mockResolvedValue({ data: { items } });
const tables = () => useV2TablePreferencesStore.getState().tables;

describe("toTableMap", () => {
  it("bù khóa còn thiếu, phần chưa từng lưu thì để trống", () => {
    const map = toTableMap({
      items: [
        item("a", { columns: {}, views: { leadInfoKeys: [] } }),
        item("b", { columns: { order: ["x"] }, views: {} }),
      ],
    });
    expect(map.a.columns).toBeUndefined();
    expect(map.a.views).toMatchObject({ customViews: [], leadInfoKeys: [] });
    expect(map.b.columns).toEqual({ visibility: {}, order: ["x"], sizing: {} });
    expect(map.b.views).toBeUndefined();
  });
});

describe("loadV2TablePreferences", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    vi.mocked(v2HttpClient.patch).mockResolvedValue({});
    useV2TablePreferencesStore.setState({
      tables: {},
      unsynced: {},
      ownerId: undefined,
    });
  });
  afterEach(() => vi.useRealTimers());

  it("server ghi đè bảng cùng tên, bảng chỉ có ở máy này được giữ", async () => {
    useV2TablePreferencesStore.setState({
      tables: { a: view(["old"]), local: view(["keep"]) },
    });
    serverHas(item("a", view(["new"])));
    await loadV2TablePreferences("u1");
    expect(tables().a.views?.leadInfoKeys).toEqual(["new"]);
    expect(tables().local.views?.leadInfoKeys).toEqual(["keep"]);
  });

  it("giữ và gửi lại thay đổi mà server chưa nhận", async () => {
    vi.mocked(v2HttpClient.patch).mockRejectedValueOnce(new Error("offline"));
    useV2TablePreferencesStore.getState().patchTable("a", view(["mine"]));
    await vi.runAllTimersAsync();
    expect(useV2TablePreferencesStore.getState().unsynced).toEqual({ a: true });

    serverHas(item("a", view(["old"])));
    await loadV2TablePreferences("u1");
    await vi.runAllTimersAsync();

    expect(tables().a.views?.leadInfoKeys).toEqual(["mine"]);
    expect(v2HttpClient.patch).toHaveBeenCalledTimes(2);
    expect(useV2TablePreferencesStore.getState().unsynced).toEqual({});
  });

  it("đổi người dùng thì không trộn cấu hình của người trước", async () => {
    serverHas(item("a", view(["u1"])));
    await loadV2TablePreferences("u1");
    useV2TablePreferencesStore.getState().patchTable("b", view(["u1"]));

    serverHas(item("c", view(["u2"])));
    await loadV2TablePreferences("u2");
    expect(Object.keys(tables())).toEqual(["c"]);
  });

  it("quá giờ thì thôi chờ và giữ cấu hình đang có", async () => {
    useV2TablePreferencesStore.setState({ tables: { a: view(["local"]) } });
    vi.mocked(v2HttpClient.get).mockImplementation(
      (_url, config) =>
        new Promise((_resolve, reject) => {
          config?.signal?.addEventListener?.("abort", () =>
            reject(new Error("canceled")),
          );
        }),
    );
    const loading = loadV2TablePreferences("u1");
    await vi.advanceTimersByTimeAsync(V2_TABLE_PREFERENCES_TIMEOUT_MS);
    await loading;
    expect(tables().a.views?.leadInfoKeys).toEqual(["local"]);
  });
});
