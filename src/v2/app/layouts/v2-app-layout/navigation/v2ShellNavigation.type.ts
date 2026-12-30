import type { V2SidebarItem } from "@/v2/shared/components/organisms/v2-sidebar";
import type { V2ErpResource } from "@/v2/shared/types";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

export interface V2ShellNavItemDef {
  id: string;
  labelKey: string;
  fallback: string;
  /** Nhãn riêng cho quản trị viên: họ thấy cả trang cũ lẫn trang mới cùng tên nên trang cũ ghi "(cũ)". */
  adminLabelKey?: string;
  adminFallback?: string;
  icon: V2SidebarItem["icon"];
  href: string;
  permission?: V2PermissionRequirement;
  /**
   * Ẩn mục khi người dùng có quyền này: trang đã là tab của một trang khác mà họ mở được.
   * Người không có quyền đó vẫn thấy mục menu riêng.
   */
  hiddenWhen?: V2PermissionRequirement;
  adminOnly?: boolean;
  /** Mục cá nhân hóa: mở cho mọi user đăng nhập, ẩn khi đang đăng nhập hộ */
  personalOnly?: boolean;
  /** Trang chủ: không cần quyền riêng, chỉ hiện khi người dùng có ít nhất một trang được phép */
  landing?: boolean;
  /**
   * Ẩn mục khi quyền của người dùng trên tài nguyên này bị giới hạn chi nhánh: họ dùng mục cùng
   * trang trong nhóm đơn vị của mình (ví dụ nhóm Đào Trí), không vào bản toàn công ty.
   * Trang mở được bằng nhiều quyền thì khai báo danh sách, xét tài nguyên đầu tiên họ đọc được.
   */
  hiddenWhenBranchRestricted?: V2ErpResource | readonly V2ErpResource[];
  /** Đánh dấu mục phiên bản V2 để chèn divider ngăn cách với V1 trong menu */
  isV2?: boolean;
  /** Hộp việc cần xử lý: có trên menu nhưng không làm trang mặc định khi tìm trang đầu tiên được phép */
  inbox?: boolean;
  children?: V2ShellNavItemDef[];
}

export interface V2ShellSectionDef {
  id: string;
  labelKey?: string;
  fallback?: string;
  personalOnly?: boolean;
  /** Phân hệ có trang quy trình: bấm tên nhóm mở `/workflow?group=<giá trị này>`. */
  processGroup?: string;
  items: V2ShellNavItemDef[];
}
