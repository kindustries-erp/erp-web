import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "./appStore";

const STORAGE_KEY = "erp-app";

/** Tab đã lưu trong localStorage từ phiên trước khi gỡ page riêng khỏi shell. */
function persistSnapshot(openTabs: unknown[], currentInstanceId: string) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      state: {
        isLoggedIn: false,
        openTabs,
        currentInstanceId,
        currentPage: "garage-cases",
      },
      version: 0,
    }),
  );
}

describe("appStore: bỏ tab của page đã gỡ khi khôi phục", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("bỏ tab garage-debts-v2 và garage-workshop-progress, giữ tab còn hợp lệ", async () => {
    persistSnapshot(
      [
        {
          instanceId: "garage-debts-v2",
          pageKey: "garage-debts-v2",
          instanceIndex: 1,
          url: "/garage-debts-v2?tab=payable",
        },
        {
          instanceId: "garage-workshop-progress",
          pageKey: "garage-workshop-progress",
          instanceIndex: 1,
        },
        {
          instanceId: "garage-cases-v2",
          pageKey: "garage-cases-v2",
          instanceIndex: 1,
          url: "/garage-cases-v2?tab=workshop",
        },
      ],
      "garage-cases-v2",
    );

    await useAppStore.persist.rehydrate();

    const keys = useAppStore.getState().openTabs.map((t) => t.pageKey);
    expect(keys).toEqual(["garage-cases-v2"]);
    expect(useAppStore.getState().currentInstanceId).toBe("garage-cases-v2");
  });

  it("tab đang mở là tab đã gỡ thì chuyển sang tab còn lại", async () => {
    persistSnapshot(
      [
        {
          instanceId: "garage-cashflow-v2",
          pageKey: "garage-cashflow-v2",
          instanceIndex: 1,
        },
        {
          instanceId: "garage-debts-v2",
          pageKey: "garage-debts-v2",
          instanceIndex: 1,
        },
      ],
      "garage-debts-v2",
    );

    await useAppStore.persist.rehydrate();

    expect(useAppStore.getState().currentInstanceId).toBe("garage-cashflow-v2");
    expect(useAppStore.getState().currentPage).toBe("garage-cashflow-v2");
  });
});
