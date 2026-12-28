import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import type { HomeViewer } from "../../home.type";
import { HOME_INTENT_DEFS } from "../../intents/homeIntents.def";
import { ACCOUNTING_PROCESS } from "./accounting.process.data";
import { buildSectionProcess } from "./buildSectionProcess";

const viewer = (over: Partial<HomeViewer> = {}): HomeViewer => ({
  isAdmin: false,
  isImpersonating: false,
  can: () => true,
  ...over,
});
const build = (over: Partial<HomeViewer> = {}) =>
  buildSectionProcess(
    ACCOUNTING_PROCESS,
    HOME_INTENT_DEFS,
    V2_SHELL_SECTIONS,
    viewer(over),
  );
const card = (view: ReturnType<typeof build>, stepId: string, key: string) =>
  view.steps.find((s) => s.id === stepId)?.cards.find((c) => c.key === key);

describe("buildSectionProcess", () => {
  it("giữ đủ 6 bước, thẻ mang tab và hướng dẫn", () => {
    const view = build();
    expect(view.steps).toHaveLength(6);
    expect(view.section?.id).toBe("sec-accounting");
    const journal = card(view, "posting", "journal-entries-finance:pending");
    expect(journal?.target.id).toBe("journal-entries-finance");
    expect(journal?.tab).toBe("pending");
    expect(journal?.guideId).toBe("journal-entries-finance");
    expect(card(view, "reports", "financial-statements-finance:b03")?.tab).toBe(
      "b03",
    );
    expect(view.steps[5].cards).toEqual([]);
    expect(view.setup.map((c) => c.target.id)).toContain("settings-bank");
  });

  it("admin tới bản v2, người thường tới bản đang dùng", () => {
    expect(card(build(), "documents", "erp-invoices:in")?.target.id).toBe(
      "erp-invoices",
    );
    expect(
      card(build({ isAdmin: true }), "documents", "erp-invoices:in")?.target.id,
    ).toBe("invoices-finance");
  });

  it("trang adminOnly khóa với người thường, mở với admin", () => {
    expect(card(build(), "posting", "opex")?.lock).toBe("permission");
    expect(card(build({ isAdmin: true }), "posting", "opex")?.lock).toBe(
      undefined,
    );
  });

  it("người không có quyền nào: mọi thẻ khóa, không có quyền vào trang", () => {
    const view = build({ can: (requirement) => !requirement });
    const locked = view.steps
      .flatMap((s) => s.cards)
      .filter((c) => c.target.permission);
    expect(locked.length).toBeGreaterThan(0);
    for (const c of locked) expect(c.lock, c.key).toBe("permission");
    expect(build({ can: () => false }).hasAccess).toBe(false);
    expect(build().hasAccess).toBe(true);
  });

  it("câu Tôi muốn: đủ theo nhóm, câu chưa hỗ trợ không có trang", () => {
    const view = build();
    expect(view.intents.map((i) => i.id)).toEqual(
      HOME_INTENT_DEFS.filter((i) => i.groups.includes("accounting")).map(
        (i) => i.id,
      ),
    );
    const accrual = view.intents.find((i) => i.id === "accrual");
    expect(accrual?.status).toBe("missing");
    expect(accrual?.targets).toEqual([]);
    const request = view.intents.find((i) => i.id === "payment-request");
    expect(request?.targets[0]?.target.id).toBe("garage-procurement");
    expect(request?.targets[0]?.tab).toBe("requests");
  });

  it("phân hệ khác không lấy câu của Kế toán", () => {
    const view = buildSectionProcess(
      { ...ACCOUNTING_PROCESS, group: "khac" },
      HOME_INTENT_DEFS,
      V2_SHELL_SECTIONS,
      viewer(),
    );
    expect(view.intents).toEqual([]);
  });
});
