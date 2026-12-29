import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { HOME_INTENT_DEFS } from "../../intents/homeIntents.def";
import { homeLocale } from "../../home.locale";
import { flattenMenu } from "../resolveHomeCards";
import { buildSectionProcess } from "./buildSectionProcess";
import { DEPARTMENT_PROCESSES } from "./departments.process.data";
import { ORG_DEPARTMENTS } from "./orgStructure.data";
import { PAGE_TABS } from "./pageTabs.data";
import { findSectionProcess } from "./sectionProcesses.data";

const menuIds = new Set(
  V2_SHELL_SECTIONS.flatMap((sec) => flattenMenu(sec.items)).map((i) => i.id),
);
const viewer = { isAdmin: false, isImpersonating: false, can: () => true };

describe("quy trình chi tiết của phòng ban công ty", () => {
  it("mỗi phòng ban có nhóm menu hoặc trang riêng đều có quy trình, tra được theo id cột", () => {
    for (const dept of ORG_DEPARTMENTS.filter((d) => d.id !== "management"))
      expect(findSectionProcess(dept.id)?.group, dept.id).toBe(dept.id);
    // Ban giám đốc không có quy trình chi tiết: tên cột mở thẳng hộp Chờ duyệt.
    expect(findSectionProcess("management")).toBeUndefined();
  });

  it("mọi thẻ trỏ tới mục menu có thật; tab khai báo có trong danh mục tab của trang", () => {
    for (const def of DEPARTMENT_PROCESSES)
      for (const card of def.steps.flatMap((step) => step.cards)) {
        expect(menuIds.has(card.id), `${def.group}:${card.id}`).toBe(true);
        if (card.v2Id) expect(menuIds.has(card.v2Id), card.v2Id).toBe(true);
        if (!card.tab) continue;
        for (const id of [card.id, card.v2Id].filter(Boolean) as string[])
          expect(
            PAGE_TABS[id]?.some((tab) => tab.tab === card.tab),
            `${id}:${card.tab}`,
          ).toBe(true);
      }
  });

  it("phòng ban có nhóm menu: mọi trang trong nhóm đều có mặt trong quy trình", () => {
    for (const dept of ORG_DEPARTMENTS) {
      const def = findSectionProcess(dept.id);
      if (!def || dept.id === "accounting") continue;
      const used = new Set(
        def.steps
          .flatMap((step) => step.cards)
          .flatMap((c) => (c.v2Id ? [c.id, c.v2Id] : [c.id])),
      );
      const pages = V2_SHELL_SECTIONS.filter((sec) =>
        dept.sectionIds.includes(sec.id),
      ).flatMap((sec) => flattenMenu(sec.items));
      for (const page of pages)
        expect(used.has(page.id), `${dept.id}:${page.id}`).toBe(true);
    }
  });

  it("tên phòng ban và tên, mô tả từng bước có đủ tiếng Việt và tiếng Anh; dựng được trang", () => {
    for (const def of DEPARTMENT_PROCESSES) {
      for (const locale of [homeLocale.vi, homeLocale.en]) {
        const steps = (
          locale.process as unknown as Record<
            string,
            { steps: Record<string, { title: string; desc: string }> }
          >
        )[def.group].steps;
        for (const step of def.steps) {
          expect(steps[step.id]?.title, `${def.group}:${step.id}`).toBeTruthy();
          expect(steps[step.id]?.desc, `${def.group}:${step.id}`).toBeTruthy();
        }
        expect(
          (locale.company.org.departments as Record<string, string>)[def.group],
        ).toBeTruthy();
      }
      const view = buildSectionProcess(
        def,
        HOME_INTENT_DEFS,
        V2_SHELL_SECTIONS,
        viewer,
      );
      expect(view.hasAccess, def.group).toBe(true);
      expect(
        view.steps.every((s) => s.cards.length > 0),
        def.group,
      ).toBe(true);
    }
  });
});
