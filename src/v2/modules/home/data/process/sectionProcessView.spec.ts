import { describe, expect, it, vi } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import type { HomeViewer } from "../../home.type";
import { HOME_INTENT_DEFS } from "../../intents/homeIntents.def";
import { ACCOUNTING_PROCESS } from "./accounting.process.data";
import { buildSectionProcess } from "./buildSectionProcess";
import { resolveCompanyGroups } from "./companyGroups";
import {
  buildSectionProcessCanvas,
  resolveProcessSources,
  sourceNodeId,
  stepNodeId,
} from "./sectionProcessCanvas";
import { toCanvasActions } from "./sectionProcessView";

const t = (key: string, options?: string | Record<string, unknown>) =>
  typeof options === "object" && options.title
    ? `${key}:${String(options.title)}`
    : key;

const actionsFor = (viewer: HomeViewer) => {
  const view = buildSectionProcess(
    ACCOUNTING_PROCESS,
    HOME_INTENT_DEFS,
    V2_SHELL_SECTIONS,
    viewer,
  );
  const built = buildSectionProcessCanvas(
    view,
    resolveProcessSources(
      ACCOUNTING_PROCESS.sectionId ?? "",
      resolveCompanyGroups(V2_SHELL_SECTIONS, viewer),
    ),
  );
  const onNavigate = vi.fn();
  return { built, onNavigate, actions: toCanvasActions(built, t, onNavigate) };
};

describe("toCanvasActions", () => {
  it("mọi thẻ trên sơ đồ đều có hành động", () => {
    const { built, actions } = actionsFor({
      isAdmin: true,
      isImpersonating: false,
      can: () => true,
    });
    for (const node of built.canvas.nodes)
      expect(actions[node.id], node.id).toBeDefined();
  });

  it("thẻ trang mở đúng trang và tab; thẻ nguồn mở trang của phân hệ nguồn", () => {
    const { actions, onNavigate } = actionsFor({
      isAdmin: true,
      isImpersonating: false,
      can: () => true,
    });
    const bank = actions[stepNodeId("classify", "cashflow-management:bank")];
    expect(bank.href).toBe("/cashflow-management?tab=bank");
    bank.onActivate?.();
    expect(onNavigate).toHaveBeenLastCalledWith("cashflow-management", "bank");

    const garage = actions[sourceNodeId("sec-garage")];
    expect(garage.locked).toBeFalsy();
    garage.onActivate?.();
    expect(onNavigate).toHaveBeenCalledTimes(2);
    expect(onNavigate.mock.calls[1]).toHaveLength(1);
  });

  it("bước chưa có chức năng khóa với lý do Chưa hỗ trợ; trang không có quyền khóa theo quyền", () => {
    const { actions } = actionsFor({
      isAdmin: false,
      isImpersonating: false,
      can: () => false,
    });
    expect(actions["closing/missing"]).toEqual({
      locked: true,
      lockedReason: "v2.home.process.status.missing",
    });
    const invoices = actions[stepNodeId("documents", "erp-invoices:in")];
    expect(invoices?.locked).toBe(true);
    expect(invoices?.lockedReason).toBe("v2.home.locked.permission");
  });
});
