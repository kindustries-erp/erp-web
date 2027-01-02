import { describe, expect, it } from "vitest";
import { V2ErpResource } from "@/v2/shared/types";
import { FALLBACK_RESOURCES } from "../data/fallbackResources.data";
import { ROLE_TEMPLATES } from "../data/roleTemplates.data";
import { ROLE_TEMPLATE_LABELS } from "../../roleTemplates.locale";
import { fillTemplateForm, templatePermissions } from "./roleTemplate";

const byKey = (key: string) => ROLE_TEMPLATES.find((item) => item.key === key);
const keysOf = (key: string) =>
  templatePermissions(byKey(key)).map((p) => `${p.resource}|${p.action}`);

describe("vai trò mẫu", () => {
  it.each(ROLE_TEMPLATES.map((item) => [item.key, item] as const))(
    "%s: chỉ dùng tài nguyên có trên ma trận, không có quyền quản trị",
    (_key, template) => {
      const known = new Set(FALLBACK_RESOURCES.map((r) => r.resource));
      const rows = templatePermissions(template);
      expect(rows.length).toBeGreaterThan(0);
      for (const { resource, action } of rows) {
        expect(known.has(resource)).toBe(true);
        expect(["*", "manage", "purge"]).not.toContain(action);
        expect([
          V2ErpResource.SUPER_ADMIN,
          V2ErpResource.ADMIN_USERS,
        ]).not.toContain(resource);
      }
    },
  );

  it("có đủ tên, mô tả và nhóm ở cả hai ngôn ngữ", () => {
    for (const labels of [ROLE_TEMPLATE_LABELS.vi, ROLE_TEMPLATE_LABELS.en]) {
      const templates: Record<string, { name: string; description: string }> =
        labels.templates;
      const groups: Record<string, string> = labels.templateGroups;
      for (const { key, group } of ROLE_TEMPLATES) {
        expect(templates[key]?.name).toBeTruthy();
        expect(templates[key]?.description).toBeTruthy();
        expect(groups[group]).toBeTruthy();
      }
    }
  });

  it("người lập không tự duyệt, người duyệt có quyền duyệt", () => {
    expect(keysOf("accountant").some((k) => /approve|delete/.test(k))).toBe(
      false,
    );
    expect(keysOf("purchasingStaff").some((k) => k.endsWith("|approve"))).toBe(
      false,
    );
    expect(keysOf("chiefAccountant")).toContain("journal_entries|approve");
    expect(keysOf("chiefAccountant")).toContain("fixed_assets|approve");
    expect(keysOf("director").some((k) => /create|update|delete/.test(k))).toBe(
      false,
    );
    expect(keysOf("auditor").every((k) => k.endsWith("|read"))).toBe(true);
  });

  it("HCNS chốt công nhưng không chốt lương; mẫu chi nhánh bắt buộc chọn chi nhánh", () => {
    for (const key of ["hrStaff", "hrBranchStaff"]) {
      expect(keysOf(key)).toContain("attendance|approve");
      expect(keysOf(key)).toContain("social_insurance|update");
      expect(keysOf(key)).not.toContain("payroll|approve");
    }
    expect(byKey("hrStaff")?.branchRequired).toBeFalsy();
    expect(byKey("hrBranchStaff")?.branchRequired).toBe(true);
  });

  it("giữ tên người dùng tự gõ, thay tên của mẫu trước", () => {
    const a = { name: "Kế toán viên", description: "A" };
    const b = { name: "Thủ quỹ", description: "B" };
    expect(fillTemplateForm({ name: "", description: "" }, b, a)).toEqual(a);
    expect(fillTemplateForm(a, a, b)).toEqual(b);
    expect(
      fillTemplateForm({ name: "Của tôi", description: "A" }, a, b),
    ).toEqual({ name: "Của tôi", description: "B" });
  });
});
