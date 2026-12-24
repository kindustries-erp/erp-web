import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { flattenMenu } from "../resolveHomeCards";
import { ACCOUNTING_PROCESS } from "./accounting.process.data";
import { PAGE_TABS } from "./pageTabs.data";
import {
  findSectionProcess,
  findSectionProcessBySection,
  SECTION_PROCESSES,
} from "./sectionProcesses.data";

const menuIds = new Set(
  V2_SHELL_SECTIONS.flatMap((sec) => flattenMenu(sec.items)).map((i) => i.id),
);
const section = V2_SHELL_SECTIONS.find(
  (sec) => sec.id === ACCOUNTING_PROCESS.sectionId,
);
const stepCards = ACCOUNTING_PROCESS.steps.flatMap((step) => step.cards);
const allCards = [
  ...stepCards,
  ...ACCOUNTING_PROCESS.setup,
  ...ACCOUNTING_PROCESS.legacy,
];
const usedIds = new Set(
  allCards.flatMap((c) => (c.v2Id ? [c.id, c.v2Id] : [c.id])),
);

/** Nơi khai báo key tab của trang đích; spec đọc file nguồn để không import chéo module. */
const TAB_SOURCES: Record<string, string> = {
  "journal-entries-finance":
    "src/v2/modules/journal-entries-finance/pages/JournalEntriesPage.tabs.ts",
  "cashflow-management:bank":
    "src/v2/modules/cashflow-vouchers-management/pages/cashflow-management-list/cashflowManagementList.config.ts",
  "cashflow-management:b03":
    "src/v2/modules/cashflow-vouchers-management/pages/cashflow-management-list/CashflowManagementListPage.tabs.tsx",
};

describe("quy trình Kế toán khớp menu", () => {
  it("có 6 bước đúng thứ tự, bước Khóa kỳ chưa hỗ trợ", () => {
    expect(ACCOUNTING_PROCESS.steps.map((s) => s.id)).toEqual([
      "documents",
      "classify",
      "netoff",
      "posting",
      "reports",
      "closing",
    ]);
    const closing =
      ACCOUNTING_PROCESS.steps[ACCOUNTING_PROCESS.steps.length - 1];
    expect(closing?.status).toBe("missing");
    expect(closing?.cards).toEqual([]);
  });

  it("mọi thẻ trỏ tới mục menu có thật", () => {
    for (const id of usedIds) expect(menuIds.has(id), id).toBe(true);
  });

  it("mỗi mục menu của nhóm Kế toán đều có chỗ trên trang", () => {
    const sectionIds = flattenMenu(section?.items ?? []).map((i) => i.id);
    expect(sectionIds.length).toBeGreaterThan(0);
    for (const id of sectionIds) expect(usedIds.has(id), id).toBe(true);
  });

  it("một mục menu không nằm ở hai khối khác loại", () => {
    const groups = [
      stepCards,
      ACCOUNTING_PROCESS.setup,
      ACCOUNTING_PROCESS.legacy,
    ];
    for (const id of usedIds) {
      const hits = groups.filter((cards) =>
        cards.some((c) => c.id === id || c.v2Id === id),
      );
      expect(hits.length, id).toBe(1);
    }
  });

  it("tab khai báo có trong cấu hình tab của trang đích", () => {
    for (const card of allCards.filter((c) => c.tab)) {
      // Tab đã có trong danh mục tab của trang (đối chiếu ở Gate 0) thì không cần đọc file nguồn.
      if (PAGE_TABS[card.id]?.some((tab) => tab.tab === card.tab)) continue;
      const file =
        TAB_SOURCES[`${card.id}:${card.tab}`] ?? TAB_SOURCES[card.id];
      expect(file, `${card.id}:${card.tab}`).toBeTruthy();
      const source = readFileSync(resolve(process.cwd(), file), "utf8");
      expect(source, `${card.id}:${card.tab}`).toContain(`key: "${card.tab}"`);
    }
  });
});

describe("tra cứu quy trình", () => {
  it("tìm theo group và theo section", () => {
    expect(findSectionProcess("accounting")).toBe(ACCOUNTING_PROCESS);
    expect(findSectionProcessBySection("sec-accounting")).toBe(
      ACCOUNTING_PROCESS,
    );
    expect(findSectionProcess("khong-co")).toBeUndefined();
    expect(findSectionProcess(null)).toBeUndefined();
  });

  it("group và section không trùng nhau giữa các phân hệ", () => {
    const groups = SECTION_PROCESSES.map((p) => p.group);
    const sections = SECTION_PROCESSES.flatMap((p) => p.sectionId ?? []);
    expect(new Set(groups).size).toBe(groups.length);
    expect(new Set(sections).size).toBe(sections.length);
  });

  it("processGroup trên menu khớp với các phân hệ đã có trang quy trình", () => {
    const fromMenu = V2_SHELL_SECTIONS.filter((sec) => sec.processGroup).map(
      (sec) => `${sec.id}:${sec.processGroup}`,
    );
    expect(fromMenu.sort()).toEqual(
      // Đơn vị không có nhóm menu riêng (Lê Văn Lương) chỉ vào được từ sơ đồ công ty.
      SECTION_PROCESSES.filter((p) => p.sectionId)
        .map((p) => `${p.sectionId}:${p.group}`)
        .sort(),
    );
  });
});
