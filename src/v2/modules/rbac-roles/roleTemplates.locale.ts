/** Chữ của ô chọn vai trò mẫu; khóa `v2.rbacRoles.templates.*`, `templateGroups.*`, `template.*`. */
export const ROLE_TEMPLATE_LABELS = {
  vi: {
    templates: {
      director: {
        name: "Giám đốc",
        description:
          "Xem mọi phân hệ; duyệt đơn mua, đề nghị mua, bút toán, tài sản.",
      },
      branchManager: {
        name: "Quản lý chi nhánh",
        description: "Xem kế toán và nhân sự của chi nhánh; duyệt đơn mua.",
      },
      chiefAccountant: {
        name: "Kế toán trưởng",
        description:
          "Toàn bộ kế toán; duyệt bút toán, chốt khấu hao, cấu hình kế toán.",
      },
      accountant: {
        name: "Kế toán viên",
        description:
          "Nhập và sửa hóa đơn, sao kê, nhật ký, tài sản; không duyệt, không xóa.",
      },
      cashier: {
        name: "Thủ quỹ",
        description: "Ghi sổ quỹ tiền mặt; chỉ xem sao kê ngân hàng.",
      },
      salesStaff: {
        name: "Nhân viên bán hàng",
        description: "Đơn bán và khách hàng; xem báo cáo bán hàng, tồn kho.",
      },
      purchasingStaff: {
        name: "Nhân viên mua hàng",
        description: "Đề nghị mua, đơn mua, nhà cung cấp; không tự duyệt.",
      },
      storekeeper: {
        name: "Thủ kho",
        description: "Nhập, xuất, điều chỉnh, tồn kho; xem đơn mua.",
      },
      productionManager: {
        name: "Quản lý sản xuất",
        description: "Định mức BOM và lệnh sản xuất; xem tồn kho.",
      },
      garageManager: {
        name: "Quản lý garage",
        description: "Toàn bộ phân hệ garage và duyệt mua hàng garage.",
      },
      serviceAdvisor: {
        name: "Cố vấn dịch vụ",
        description: "Phiếu dịch vụ, tiếp nhận xe, khách hàng, chăm sóc khách.",
      },
      technician: {
        name: "Kỹ thuật viên",
        description: "Xem phiếu dịch vụ, cập nhật tiến độ xưởng.",
      },
      garageStorekeeper: {
        name: "Thủ kho garage",
        description:
          "Nhập, xuất, điều chuyển, tồn kho và danh mục hàng garage.",
      },
      hrStaff: {
        name: "Nhân sự",
        description: "Nhân viên, lịch chung, tệp đính kèm.",
      },
      auditor: {
        name: "Chỉ xem (kiểm toán)",
        description: "Xem kế toán, kho, mua bán; không ghi gì.",
      },
    },
    templateGroups: {
      executive: "Điều hành",
      accounting: "Kế toán",
      trading: "Kinh doanh",
      operations: "Kho, sản xuất",
      garage: "Garage",
      administration: "Hành chính",
      control: "Kiểm soát",
    },
    template: {
      title: "Bắt đầu từ mẫu",
      role: "Vai trò mẫu",
      none: "Không dùng mẫu",
      branch: "Chi nhánh",
      wholeCompany: "Toàn công ty",
      wholeCompanyHint: "Để trống là xem toàn công ty.",
      branchHint:
        "Chi nhánh áp cho hóa đơn, công nợ, sao kê, sổ quỹ, nhật ký, nhân viên, đơn mua chung và tài sản. Quyền khác, gồm quyền riêng của Garage, vẫn là toàn công ty.",
      overwriteTitle: "Thay quyền đang chọn?",
      overwriteMessage:
        "Ma trận đã được sửa tay. Đổi mẫu sẽ thay toàn bộ quyền đang chọn.",
      overwriteConfirm: "Thay bằng mẫu",
      overwriteCancel: "Giữ nguyên",
    },
  },
  en: {
    templates: {
      director: {
        name: "Director",
        description:
          "Views every area; approves purchases, journal entries and assets.",
      },
      branchManager: {
        name: "Branch manager",
        description: "Views branch accounting and staff; approves purchases.",
      },
      chiefAccountant: {
        name: "Chief accountant",
        description:
          "Full accounting; approves entries, closes depreciation, manages settings.",
      },
      accountant: {
        name: "Accountant",
        description:
          "Enters and edits invoices, statements, entries and assets; no approval or deletion.",
      },
      cashier: {
        name: "Cashier",
        description: "Keeps cash books; views bank statements only.",
      },
      salesStaff: {
        name: "Sales staff",
        description:
          "Sales orders and customers; views sales reports and stock.",
      },
      purchasingStaff: {
        name: "Purchasing staff",
        description: "Purchase requests, orders and suppliers; no approval.",
      },
      storekeeper: {
        name: "Storekeeper",
        description:
          "Receipts, issues, adjustments and stock; views purchase orders.",
      },
      productionManager: {
        name: "Production manager",
        description: "BOM and production orders; views stock.",
      },
      garageManager: {
        name: "Garage manager",
        description: "Full garage access, including purchase approval.",
      },
      serviceAdvisor: {
        name: "Service advisor",
        description:
          "Service cases, vehicle check-in, customers and customer care.",
      },
      technician: {
        name: "Technician",
        description: "Views service cases, updates workshop progress.",
      },
      garageStorekeeper: {
        name: "Garage storekeeper",
        description:
          "Garage receipts, issues, transfers, stock and item catalog.",
      },
      hrStaff: {
        name: "HR staff",
        description: "Employees, shared calendar and attachments.",
      },
      auditor: {
        name: "Read-only (auditor)",
        description: "Views accounting, stock and trading; writes nothing.",
      },
    },
    templateGroups: {
      executive: "Executive",
      accounting: "Accounting",
      trading: "Trading",
      operations: "Warehouse, production",
      garage: "Garage",
      administration: "Administration",
      control: "Control",
    },
    template: {
      title: "Start from a template",
      role: "Role template",
      none: "No template",
      branch: "Branches",
      wholeCompany: "Whole company",
      wholeCompanyHint: "Leave empty for the whole company.",
      branchHint:
        "Branches apply to invoices, debts, bank statements, cash books, journal, employees, shared purchase orders and assets. Other permissions, including garage-only ones, still cover the whole company.",
      overwriteTitle: "Replace selected permissions?",
      overwriteMessage:
        "The matrix was edited by hand. Changing the template replaces every selected permission.",
      overwriteConfirm: "Use template",
      overwriteCancel: "Keep current",
    },
  },
};
