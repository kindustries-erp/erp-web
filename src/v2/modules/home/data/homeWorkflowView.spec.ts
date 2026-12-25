import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import type { HomeViewer } from "../home.type";
import {
  buildHomeLaneGroups,
  buildHomeStageColumns,
  buildHomeViewCards,
  getFlowCardIds,
  getFlowLaneIds,
} from "./homeWorkflowView";
import { resolveHomeCards } from "./resolveHomeCards";

const viewer = (over: Partial<HomeViewer> = {}): HomeViewer => ({
  isAdmin: false,
  isImpersonating: false,
  can: () => true,
  ...over,
});

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("homeWorkflowView", () => {
  const resolved = resolveHomeCards(V2_SHELL_SECTIONS, viewer());
  const viewCards = buildHomeViewCards(resolved, t);

  it("buildHomeLaneGroups lọc không dấu theo tên thẻ hoặc tên phân hệ", () => {
    const groups = buildHomeLaneGroups(
      V2_SHELL_SECTIONS,
      viewCards,
      "thanh pham",
      t,
    );
    expect(
      groups.some((g) => g.cards.some((c) => c.id === "erp-finished-goods")),
    ).toBe(true);
    expect(groups.every((g) => g.cards.length > 0)).toBe(true);
  });

  it("buildHomeStageColumns gom đúng 5 giai đoạn theo thứ tự khi chọn phân hệ garage", () => {
    const cols = buildHomeStageColumns(viewCards, "", t, {
      laneId: "sec-garage",
    });
    expect(cols.map((c) => c.id)).toEqual([
      "setup",
      "request",
      "process",
      "result",
      "report",
    ]);
    expect(cols[0]?.stepNumber).toBe(1);
    expect(cols[4]?.stepNumber).toBe(5);
  });

  it("getFlowCardIds lấy đúng các thẻ thuộc luồng tài chính", () => {
    const ids = getFlowCardIds("finance");
    expect(ids.has("erp-invoices")).toBe(true);
    expect(ids.has("journal-entries-finance")).toBe(true);
    expect(ids.has("erp-bom")).toBe(false);
  });

  it("getFlowLaneIds lấy đúng các phân hệ tham gia luồng mua hàng", () => {
    const lanes = getFlowLaneIds("purchasing");
    expect(lanes.has("sec-purchasing")).toBe(true);
    expect(lanes.has("sec-inventory")).toBe(true);
    expect(lanes.has("sec-accounting")).toBe(true);
    expect(lanes.has("sec-garage")).toBe(false);
  });
});
