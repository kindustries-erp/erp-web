import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { homeLocale } from "../../home.locale";
import { flattenMenu } from "../resolveHomeCards";
import {
  findOrgUnit,
  findOrgUnitBySection,
  ORG_ACCOUNTING_SECTION,
  ORG_ACCOUNTING_COLUMN,
  ORG_DEPARTMENTS,
  ORG_OUTSIDE_SECTIONS,
  ORG_UNITS,
} from "./orgStructure.data";

const menuIds = new Set(
  V2_SHELL_SECTIONS.flatMap((sec) => flattenMenu(sec.items)).map((i) => i.id),
);
const cardIds = (card: { id: string; v2Id?: string }) =>
  card.v2Id ? [card.id, card.v2Id] : [card.id];

describe("cơ cấu tổ chức khớp menu", () => {
  it("mỗi nhóm menu vận hành thuộc đúng một phòng ban hoặc một đơn vị con", () => {
    const owners = new Map<string, string[]>();
    const own = (sectionId: string, owner: string) =>
      owners.set(sectionId, [...(owners.get(sectionId) ?? []), owner]);
    for (const dept of ORG_DEPARTMENTS)
      for (const id of dept.sectionIds) own(id, dept.id);
    for (const unit of ORG_UNITS)
      if (unit.sectionId) own(unit.sectionId, unit.id);

    const outside = new Set<string>([
      ...ORG_OUTSIDE_SECTIONS,
      ORG_ACCOUNTING_SECTION,
    ]);
    for (const section of V2_SHELL_SECTIONS) {
      if (outside.has(section.id)) continue;
      expect(owners.get(section.id), section.id).toHaveLength(1);
    }
    for (const id of owners.keys())
      expect(
        V2_SHELL_SECTIONS.some((sec) => sec.id === id),
        id,
      ).toBe(true);
  });

  it("mọi thẻ trỏ tới mục menu có thật; id phòng ban và đơn vị không trùng", () => {
    const cards = [
      ...ORG_DEPARTMENTS.flatMap((d) => d.cards),
      ...ORG_UNITS.flatMap((u) => u.departments.map((d) => d.card)),
    ];
    for (const id of cards.flatMap(cardIds))
      expect(menuIds.has(id), id).toBe(true);
    const deptIds = ORG_DEPARTMENTS.map((d) => d.id);
    expect(new Set(deptIds).size).toBe(deptIds.length);
    const unitIds = ORG_UNITS.map((u) => u.id);
    expect(new Set(unitIds).size).toBe(unitIds.length);
    for (const unit of ORG_UNITS) {
      const ids = unit.departments.map((d) => d.id);
      expect(new Set(ids).size, unit.id).toBe(ids.length);
      expect(unit.departments.length, unit.id).toBeGreaterThan(0);
    }
  });

  it("có phòng Mua hàng ở công ty và ở Garage; Garage là Phổ Quang, VinFast là Đào Trí", () => {
    expect(ORG_DEPARTMENTS.map((d) => d.id)).toContain("purchasing");
    expect(findOrgUnit("garage")?.departments.map((d) => d.id)).toContain(
      "purchasing",
    );
    expect(findOrgUnit("garage")?.branchUnit).toBe("garage");
    expect(findOrgUnit("vinfast")?.branchUnit).toBe("dao-tri");
    expect(findOrgUnitBySection("sec-garage")?.id).toBe("garage");
    const lvl = findOrgUnit("lvl");
    expect(lvl?.branchUnit).toBe("le-van-luong");
    expect(lvl?.departments.map((d) => d.id)).toEqual([
      "sales",
      "purchasing",
      "inventory",
      "production",
      "hr",
      "management",
    ]);
    expect(lvl?.departments[0].note).toBe("noInvoice");
  });

  it("đơn vị con nào cũng có thẻ ở mọi cột phòng ban; Nhân sự là bản theo chi nhánh", () => {
    for (const unit of ORG_UNITS) {
      const columns = new Set(unit.departments.map((d) => d.column));
      // Cột Kế toán luôn có thẻ sổ của đơn vị nên không cần khai báo bộ phận.
      for (const dept of ORG_DEPARTMENTS.filter(
        (d) => d.id !== ORG_ACCOUNTING_COLUMN,
      ))
        expect(columns.has(dept.id), `${unit.id}:${dept.id}`).toBe(true);
      const hr = unit.departments.find((d) => d.column === "hr");
      expect([hr?.card.id, hr?.scope], unit.id).toEqual([
        "employees-management",
        "branch",
      ]);
    }
  });

  it("tên phòng ban, đơn vị và ghi chú có đủ tiếng Việt và tiếng Anh", () => {
    for (const lang of [homeLocale.vi, homeLocale.en]) {
      const org = lang.company.org;
      const deptIds = new Set([
        ...ORG_DEPARTMENTS.map((d) => d.id),
        ...ORG_UNITS.flatMap((u) => u.departments.map((d) => d.id)),
      ]);
      for (const id of deptIds)
        expect(
          org.departments[id as keyof typeof org.departments],
          id,
        ).toBeTruthy();
      for (const unit of ORG_UNITS) {
        const names = org.units[unit.id as keyof typeof org.units];
        expect(names?.name, unit.id).toBeTruthy();
        expect(names?.branch, unit.id).toBeTruthy();
        for (const dept of unit.departments)
          if (dept.note)
            expect(org.notes[dept.note as keyof typeof org.notes]).toBeTruthy();
      }
    }
  });

  it("bộ phận của đơn vị con xếp vào một cột phòng ban có thật; phân hệ tổng thuộc đúng cột đó", () => {
    for (const unit of ORG_UNITS) {
      // Mỗi đơn vị có đúng một bộ phận kế toán (không có cột): trang của nó là thẻ sổ.
      expect(
        unit.departments.filter((d) => !d.column).length,
        unit.id,
      ).toBeLessThanOrEqual(1);
      for (const dept of unit.departments) {
        if (!dept.column) {
          expect(dept.parent, `${unit.id}/${dept.id}`).toBeUndefined();
          continue;
        }
        const column = ORG_DEPARTMENTS.find((d) => d.id === dept.column);
        expect(column, `${unit.id}/${dept.id}`).toBeDefined();
        if (dept.parent)
          expect(
            column!.cards.some((card) => card.id === dept.parent),
            `${unit.id}/${dept.id} → ${dept.parent}`,
          ).toBe(true);
      }
    }
  });
});
