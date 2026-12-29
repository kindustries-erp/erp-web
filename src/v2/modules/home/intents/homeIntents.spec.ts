import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { SECTION_PROCESSES } from "../data/process/sectionProcesses.data";
import { flattenMenu } from "../data/resolveHomeCards";
import { homeLocale } from "../home.locale";
import { HOME_INTENT_CONTENT } from "./homeIntents.data";
import { HOME_INTENT_DEFS } from "./homeIntents.def";

const menuIds = new Set(
  V2_SHELL_SECTIONS.flatMap((sec) => flattenMenu(sec.items)).map((i) => i.id),
);
const ids = HOME_INTENT_DEFS.map((intent) => intent.id);
const keysOf = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => keysOf(v, `${prefix}${k}.`))
    : [prefix];

describe("câu Tôi muốn", () => {
  it("id không trùng và thuộc phân hệ có trang quy trình", () => {
    expect(new Set(ids).size).toBe(ids.length);
    const groups = new Set(SECTION_PROCESSES.map((p) => p.group));
    for (const intent of HOME_INTENT_DEFS) {
      expect(intent.groups.length, intent.id).toBeGreaterThan(0);
      for (const g of intent.groups)
        expect(groups.has(g), intent.id).toBe(true);
    }
  });

  it("VI và EN có đúng các câu đã khai báo", () => {
    expect(Object.keys(HOME_INTENT_CONTENT.vi).sort()).toEqual([...ids].sort());
    expect(Object.keys(HOME_INTENT_CONTENT.en).sort()).toEqual([...ids].sort());
  });

  it("trang đích có trong menu; câu chưa hỗ trợ không có trang", () => {
    for (const intent of HOME_INTENT_DEFS) {
      for (const target of intent.targets) {
        expect(menuIds.has(target.id), `${intent.id}:${target.id}`).toBe(true);
        if (target.v2Id) expect(menuIds.has(target.v2Id), intent.id).toBe(true);
      }
      if (intent.status === "missing") expect(intent.targets).toEqual([]);
      else expect(intent.targets.length, intent.id).toBeGreaterThan(0);
    }
  });

  it("câu làm được có các bước; câu thiếu có ghi phần chưa làm được", () => {
    for (const lang of ["vi", "en"] as const) {
      for (const intent of HOME_INTENT_DEFS) {
        const content = HOME_INTENT_CONTENT[lang][intent.id];
        const label = `${lang}:${intent.id}`;
        expect(content.question.trim(), label).not.toBe("");
        expect(content.keywords.length, label).toBeGreaterThan(0);
        if (intent.status === "missing")
          expect(content.steps, label).toEqual([]);
        else expect(content.steps.length, label).toBeGreaterThan(0);
        if (intent.status !== "available")
          expect(content.workaround?.trim(), label).toBeTruthy();
      }
    }
  });

  it("có đủ 5 câu người dùng hay hỏi", () => {
    for (const id of [
      "payment-request",
      "approve-pending",
      "stock-in-out",
      "accrual",
      "fix-journal",
    ])
      expect(ids).toContain(id);
  });
});

describe("locale trang quy trình", () => {
  it("VI và EN cùng bộ khóa", () => {
    expect(keysOf(homeLocale.en.process).sort()).toEqual(
      keysOf(homeLocale.vi.process).sort(),
    );
  });

  it("mỗi bước của mỗi phân hệ có tên và mô tả", () => {
    const process = homeLocale.vi.process as Record<string, unknown>;
    for (const def of SECTION_PROCESSES) {
      const group = process[def.group] as
        | { steps: Record<string, { title: string; desc: string }> }
        | undefined;
      for (const step of def.steps) {
        expect(group?.steps[step.id]?.title, step.id).toBeTruthy();
        expect(group?.steps[step.id]?.desc, step.id).toBeTruthy();
      }
    }
  });
});
