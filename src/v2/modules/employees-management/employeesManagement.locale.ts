import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ hiển thị riêng của module employees-management; phần dùng chung nằm ở lõi employees */
registerV2ModuleLocale("employeesManagement", {
  vi: {
    title: "Quản lý nhân viên",
    description:
      "Hồ sơ nhân viên, chức danh, phòng ban, chi nhánh và trạng thái",
    branchScope:
      "Đang xem nhân sự chi nhánh {{branch}}. Nhân viên thêm ở đây gắn sẵn chi nhánh này và vẫn hiện ở trang toàn công ty.",
    branchScopeClear: "Xem toàn công ty",
    create: "Thêm nhân viên",
    list: "Danh sách",
    empty: "Chưa có nhân viên",
  },
  en: {
    title: "Employee management",
    description: "Employee profiles, job title, department, branch and status",
    branchScope:
      "Showing employees of branch {{branch}}. Employees added here get this branch and still show on the company-wide page.",
    branchScopeClear: "Show whole company",
    create: "Add employee",
    list: "List",
    empty: "No employees yet",
  },
});
