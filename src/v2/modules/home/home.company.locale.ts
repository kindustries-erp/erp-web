/** Chuỗi của sơ đồ toàn công ty (khóa `v2.home.company.*`). */
export const homeCompanyVi = {
  title: "Sơ đồ toàn công ty",
  desc: "Cột là phòng ban, hàng là công ty tổng và các đơn vị con; chứng từ dồn về Kế toán rồi hợp nhất ra báo cáo.",
  pageTitle: "Quy trình toàn công ty",
  pageDesc:
    "Cột là phòng ban, hàng là công ty tổng và từng đơn vị con. Nét chấm nối phân hệ tổng với bản riêng của đơn vị. Bấm thẻ để mở trang; bấm thẻ ở dải Kế toán để xem quy trình chi tiết.",
  node: "Doanh nghiệp",
  openProcess: "Xem quy trình {{title}}",
  viewCompany: "Sơ đồ toàn công ty",
  empty: "Bạn chưa được cấp quyền vào phân hệ nào",
  columns: {
    org: "Phòng ban, đơn vị con và phân hệ",
    accounting: "Kế toán",
    reports: "Hợp nhất và báo cáo",
  },
  org: {
    corner: "Đơn vị / Phòng ban",
    regions: {
      companyRow: "Công ty (tổng)",
      unitsFrame: "Đơn vị con",
      hub: "Kế toán trung tâm",
      company: "Công ty",
      units: "Đơn vị con",
      accounting: "Kế toán và báo cáo",
    },
    companyAccounting: "Kế toán công ty",
    ownBooks: "Hạch toán riêng",
    departments: {
      sales: "Kinh doanh",
      purchasing: "Mua hàng",
      production: "Sản xuất, lắp ráp",
      inventory: "Kho",
      hr: "Hành chính nhân sự",
      service: "Dịch vụ",
      finance: "Kế toán đơn vị",
      care: "Chăm sóc khách",
      parts: "Phụ tùng",
    },
    units: {
      garage: {
        name: "Garage",
        branch: "CN Phổ Quang",
        lane: "Garage · CN Phổ Quang",
        books: "Hạch toán Garage",
      },
      vinfast: {
        name: "VinFast",
        branch: "CN Đào Trí",
        lane: "VinFast · CN Đào Trí",
        books: "Hạch toán VinFast",
      },
      lvl: {
        name: "Lê Văn Lương",
        branch: "CN Lê Văn Lương",
        lane: "CN Lê Văn Lương",
        books: "Hạch toán Lê Văn Lương",
      },
    },
    notes: {
      noInvoice: "Không xuất hóa đơn",
    },
  },
};

export const homeCompanyEn: typeof homeCompanyVi = {
  title: "Company-wide flow",
  desc: "Columns are departments, rows are the parent company and its business units; documents flow into Accounting and are consolidated into reports.",
  pageTitle: "Company-wide workflow",
  pageDesc:
    "Columns are departments; rows are the parent company and each business unit. Dotted lines link a company module to the unit's own version. Click a card to open the page; click a card in the Accounting band for the detailed workflow.",
  node: "Business",
  openProcess: "View the {{title}} workflow",
  viewCompany: "Company-wide flow",
  empty: "You have not been given access to any module",
  columns: {
    org: "Departments, business units and modules",
    accounting: "Accounting",
    reports: "Consolidation and reports",
  },
  org: {
    corner: "Unit / Department",
    regions: {
      companyRow: "Company (parent)",
      unitsFrame: "Business units",
      hub: "Accounting hub",
      company: "Company",
      units: "Business units",
      accounting: "Accounting and reports",
    },
    companyAccounting: "Company accounting",
    ownBooks: "Own books",
    departments: {
      sales: "Sales",
      purchasing: "Purchasing",
      production: "Production and assembly",
      inventory: "Inventory",
      hr: "HR and administration",
      service: "Service",
      finance: "Unit accounting",
      care: "Customer care",
      parts: "Parts",
    },
    units: {
      garage: {
        name: "Garage",
        branch: "Pho Quang branch",
        lane: "Garage · Pho Quang branch",
        books: "Garage books",
      },
      vinfast: {
        name: "VinFast",
        branch: "Dao Tri branch",
        lane: "VinFast · Dao Tri branch",
        books: "VinFast books",
      },
      lvl: {
        name: "Le Van Luong",
        branch: "Le Van Luong branch",
        lane: "Le Van Luong branch",
        books: "Le Van Luong books",
      },
    },
    notes: {
      noInvoice: "No invoices issued",
    },
  },
};
