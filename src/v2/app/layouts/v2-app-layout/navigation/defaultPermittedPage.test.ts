import { describe, it, expect } from "vitest";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  resolveFirstPermittedPage,
  resolveLandingPage,
} from "./defaultPermittedPage";

describe("resolveFirstPermittedPage", () => {
  it("bỏ qua /dashboard đang tạm tắt và trả về admin-dashboard-v2 cho admin khi có quyền DASHBOARD:READ", () => {
    const page = resolveFirstPermittedPage(
      [{ collection: V2ErpResource.DASHBOARD, actions: [V2ErpAction.READ] }],
      "admin@liouni.com",
    );
    expect(page).toBe("admin-dashboard-v2");
    expect(
      resolveFirstPermittedPage(
        [{ collection: V2ErpResource.DASHBOARD, actions: [V2ErpAction.READ] }],
        "admin-son@liouni.com",
      ),
    ).toBe("admin-dashboard-v2");
  });

  it("bỏ qua /dashboard với user thường chỉ có DASHBOARD:READ và fallback về dashboard khi không còn mục nào khác", () => {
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
        {
          collection: V2ErpResource.GARAGE_ITEMS,
          actions: [V2ErpAction.READ],
        },
      ],
      "quy.vn@greenwayauto.vn",
    );
    // Mục Garage legacy chỉ admin thấy nên người thường vào trang Garage V2.
    expect(page).toBe("cases-garage");
  });

  it("nhóm Kế toán đứng trước Garage nên người có cả hai quyền vào trang Hóa đơn trước", () => {
    const page = resolveFirstPermittedPage(
      [
        { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
        { collection: V2ErpResource.INVOICES, actions: [V2ErpAction.READ] },
      ],
      "quy.vn@greenwayauto.vn",
    );
    expect(page).toBe("erp-invoices");
  });

  it("tài khoản admin cũng vào trang Garage V2, mục legacy xếp cuối nhóm", () => {
    const page = resolveFirstPermittedPage(
      [{ collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] }],
      "admin@liouni.com",
    );
    expect(page).toBe("cases-garage");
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

describe("resolveLandingPage", () => {
  it("về trang chủ khi có ít nhất một trang được phép", () => {
    expect(
      resolveLandingPage(
        [{ collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] }],
        "staff@greenwayauto.vn",
      ),
    ).toBe("home");
  });

  it("trả dashboard khi không có trang nào: chưa có quyền, hoặc chỉ có quyền trang của admin", () => {
    expect(resolveLandingPage([], "none@greenwayauto.vn")).toBe("dashboard");
    expect(
      resolveLandingPage(
        [{ collection: V2ErpResource.DASHBOARD, actions: [V2ErpAction.READ] }],
        "staff@greenwayauto.vn",
      ),
    ).toBe("dashboard");
  });
});
