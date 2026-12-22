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
        currentPage: "garage-cases-legacy",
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
          instanceId: "cases-garage",
          pageKey: "cases-garage",
          instanceIndex: 1,
          url: "/cases-garage?tab=workshop",
        },
      ],
      "cases-garage",
    );

    await useAppStore.persist.rehydrate();

    const keys = useAppStore.getState().openTabs.map((t) => t.pageKey);
    expect(keys).toEqual(["cases-garage"]);
    expect(useAppStore.getState().currentInstanceId).toBe("cases-garage");
  });

  it("tab đang mở là tab đã gỡ thì chuyển sang tab còn lại", async () => {
    persistSnapshot(
      [
        {
          instanceId: "cashflow-garage",
          pageKey: "cashflow-garage",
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

    expect(useAppStore.getState().currentInstanceId).toBe("cashflow-garage");
    expect(useAppStore.getState().currentPage).toBe("cashflow-garage");
  });
});
