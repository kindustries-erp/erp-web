import { describe, it, expect } from "vitest";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { resolveFirstPermittedPage } from "./defaultPermittedPage";

describe("resolveFirstPermittedPage", () => {
  it("trả về dashboard khi user có quyền DASHBOARD:READ", () => {
    const page = resolveFirstPermittedPage(
      [{ collection: V2ErpResource.DASHBOARD, actions: [V2ErpAction.READ] }],
      "staff@greenwayauto.vn",
    );
    expect(page).toBe("dashboard");
  });

  it("bỏ qua dashboard và chọn trang đầu tiên trên menu được phân quyền (vd: Garage)", () => {
    const page = resolveFirstPermittedPage(
      [
        { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
        { collection: V2ErpResource.INVOICES, actions: [V2ErpAction.READ] },
      ],
      "quy.vn@greenwayauto.vn",
    );
    expect(page).toBe("garage-cases");
  });

  it("bỏ qua mục adminOnly đối với tài khoản thường và chọn mục hợp lệ kế tiếp", () => {
    const page = resolveFirstPermittedPage(
      [
        {
          collection: V2ErpResource.EMAIL_INGEST,
          actions: [V2ErpAction.READ],
        },
        { collection: V2ErpResource.SYS_TAGS, actions: [V2ErpAction.READ] },
      ],
      "user@greenwayauto.vn",
    );
    // email-inbox là adminOnly -> bị bỏ qua; đi xuống mục con sys-tags trong Thiết lập chung
    expect(page).toBe("sys-tags");
  });

  it("ưu tiên trang con đầu tiên trong sub-group Quản lý truy cập khi đủ quyền", () => {
    const page = resolveFirstPermittedPage(
      [{ collection: V2ErpResource.ADMIN_USERS, actions: [V2ErpAction.READ] }],
      "manager@greenwayauto.vn",
    );
    // Không có MANAGE cho users-management, nhưng có READ cho permission
    expect(page).toBe("permission");
  });

  it("fallback về dashboard khi user không có bất kỳ quyền menu nào", () => {
    const page = resolveFirstPermittedPage([], "none@greenwayauto.vn");
    expect(page).toBe("dashboard");
  });
});
