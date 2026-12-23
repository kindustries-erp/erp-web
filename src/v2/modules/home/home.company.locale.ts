/** Chuỗi của sơ đồ toàn công ty (khóa `v2.home.company.*`). */
export const homeCompanyVi = {
  title: "Sơ đồ toàn công ty",
  desc: "Doanh nghiệp đi qua các phân hệ vận hành, chứng từ dồn về Kế toán rồi ra báo cáo.",
  pageTitle: "Quy trình toàn công ty",
  pageDesc:
    "Đọc từ trái sang phải. Bấm một phân hệ để mở; Kế toán có quy trình chi tiết từng bước.",
  node: "Doanh nghiệp",
  openProcess: "Xem quy trình {{title}}",
  viewCompany: "Sơ đồ toàn công ty",
  empty: "Bạn chưa được cấp quyền vào phân hệ nào",
  columns: {
    start: "Bắt đầu",
    operate: "Vận hành",
    downstream: "Kho",
    accounting: "Kế toán",
    reports: "Báo cáo",
  },
};

export const homeCompanyEn: typeof homeCompanyVi = {
  title: "Company-wide flow",
  desc: "The business runs through the operating modules, documents flow into Accounting, then into reports.",
  pageTitle: "Company-wide workflow",
  pageDesc:
    "Read from left to right. Click a module to open it; Accounting has a detailed step-by-step workflow.",
  node: "Business",
  openProcess: "View the {{title}} workflow",
  viewCompany: "Company-wide flow",
  empty: "You have not been given access to any module",
  columns: {
    start: "Start",
    operate: "Operations",
    downstream: "Inventory",
    accounting: "Accounting",
    reports: "Reports",
  },
};
