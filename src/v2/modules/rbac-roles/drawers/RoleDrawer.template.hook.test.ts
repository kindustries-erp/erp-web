import * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FALLBACK_RESOURCES } from "../domain/data/fallbackResources.data";
import type { PermissionMap } from "../domain/entities/permission";
import { emptyRoleForm } from "../domain/entities/role";
import { useRoleTemplate } from "./RoleDrawer.template.hook";

const setBranches = vi.fn();
const setup = () =>
  renderHook(() => {
    const [permMap, setPermMap] = React.useState<PermissionMap>({});
    const [form, setForm] = React.useState(emptyRoleForm);
    const template = useRoleTemplate({
      resources: FALLBACK_RESOURCES,
      permMap,
      setPermMap,
      setForm,
      setBranches,
      t: (key) => key,
    });
    return { permMap, setPermMap, form, template };
  });

describe("useRoleTemplate", () => {
  it("áp mẫu điền ma trận và tên, đổi mẫu ngay khi chưa sửa tay", () => {
    const { result } = setup();
    act(() => result.current.template.selectTemplate("cashier"));
    expect(result.current.permMap.cash_statements).toMatchObject({
      read: true,
      create: true,
      update: true,
      delete: false,
    });
    expect(result.current.form.name).toBe(
      "v2.rbacRoles.templates.cashier.name",
    );
    act(() => result.current.template.selectTemplate("hrStaff"));
    expect(result.current.template.confirming).toBe(false);
    expect(result.current.permMap.cash_statements.read).toBe(false);
    expect(result.current.permMap.employees.create).toBe(true);
  });

  it("đã sửa tay thì hỏi trước; giữ nguyên hoặc thay", () => {
    const { result } = setup();
    act(() => result.current.template.selectTemplate("cashier"));
    act(() =>
      result.current.setPermMap({
        ...result.current.permMap,
        invoices: { read: true },
      }),
    );
    act(() => result.current.template.selectTemplate("hrStaff"));
    expect(result.current.template.confirming).toBe(true);
    act(() => result.current.template.cancelReplace());
    expect(result.current.template.templateKey).toBe("cashier");
    expect(result.current.permMap.invoices.read).toBe(true);

    act(() => result.current.template.selectTemplate("hrStaff"));
    act(() => {
      result.current.template.confirmReplace();
    });
    expect(result.current.template.templateKey).toBe("hrStaff");
    expect(result.current.permMap.invoices.read).toBe(false);
  });

  it("không tick ô tài nguyên không hỗ trợ và chuyển chi nhánh ra ngoài", () => {
    const { result } = setup();
    act(() => result.current.template.selectTemplate("chiefAccountant"));
    expect(result.current.permMap.fixed_assets.approve).toBe(true);
    expect(result.current.permMap.fixed_assets.reject).toBeUndefined();
    act(() => result.current.template.selectBranches(["dt"]));
    expect(setBranches).toHaveBeenCalledWith(["dt"]);
  });

  it("chỉ mẫu HCNS chi nhánh bắt buộc chọn chi nhánh", () => {
    const { result } = setup();
    act(() => result.current.template.selectTemplate("hrBranchStaff"));
    expect(result.current.template.branchRequired).toBe(true);
    expect(result.current.permMap.attendance.approve).toBe(true);
    act(() => result.current.template.selectTemplate("hrStaff"));
    expect(result.current.template.branchRequired).toBe(false);
  });
});
