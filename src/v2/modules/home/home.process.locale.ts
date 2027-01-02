/** Chuỗi của trang quy trình phân hệ (khóa `v2.home.process.*`). */
export const homeProcessVi = {
  title: "{{section}} · Quy trình",
  desc: "Làm lần lượt từ trái sang phải. Bấm thẻ để mở trang, hoặc tìm việc bạn muốn làm ở ô bên dưới.",
  menuEntry: "Quy trình",
  searchPlaceholder: "Tìm việc muốn làm…",
  intentsTitle: "Tôi muốn…",
  intentsEmpty: "Không tìm thấy việc nào khớp",
  intentsShowAll: "Xem tất cả {{count}} việc",
  stepsTitle: "Các bước",
  sourcesTitle: "Nguồn chứng từ",
  corner: "Hàng / Bước",
  cornerByDepartment: "Bước / Phòng ban",
  canvasTitle: "Quy trình",
  flowsLabel: "Tôi muốn:",
  pickerPlaceholder: "Chọn việc bạn muốn làm để xem đường đi",
  canvasDesc:
    "Chứng từ đi từ trái sang phải. Chọn việc bạn muốn làm để thấy đường đi, bấm thẻ để mở trang.",
  canvasDescByDepartment:
    "Cột là phòng ban, hàng là bước; chứng từ đi từ trên xuống. Chọn việc bạn muốn làm để thấy đường đi, bấm thẻ để mở trang.",
  setupTitle: "Thiết lập",
  setupDesc: "Danh mục dùng chung, khai báo một lần trước khi làm.",
  legacyTitle: "Bản cũ",
  legacyDesc: "Giữ để tra cứu số liệu cũ, không nhập mới ở đây.",
  stepMissing: "Phần mềm chưa có chức năng cho bước này.",
  openTarget: "Mở {{title}}",
  workaround: "Phần chưa làm được",
  viewGuide: "Xem hướng dẫn {{title}}",
  guide: {
    desc: "Chọn lưu đồ, bấm một ô để xem cách làm kèm hình.",
    flows: "Các lưu đồ",
    example: "Ví dụ bằng số",
    cases: "Trường hợp hay gặp",
    others: "Trang khác",
    othersDesc: "Dùng khi phát sinh, không nằm trong các lưu đồ trên.",
    loadError: "Chưa tải được hướng dẫn",
    loadErrorHint: "Kiểm tra kết nối rồi thử lại.",
    retry: "Thử lại",
  },
  status: {
    available: "Có",
    partial: "Có một phần",
    missing: "Chưa hỗ trợ",
  },
  unknown: {
    title: "Phân hệ này chưa có trang quy trình",
    desc: "Quay lại Trang chủ để xem bản đồ các phân hệ.",
    back: "Về Trang chủ",
  },
  accounting: {
    steps: {
      documents: {
        title: "Chứng từ",
        desc: "Đưa hóa đơn, sao kê ngân hàng và phiếu thu chi vào phần mềm.",
      },
      classify: {
        title: "Phân loại",
        desc: "Gán phân loại, chi nhánh và có hay không có hóa đơn cho từng chứng từ.",
      },
      netoff: {
        title: "Cấn trừ",
        desc: "Ghép tiền đã thu, đã chi với hóa đơn để ra công nợ đúng.",
      },
      posting: {
        title: "Hạch toán",
        desc: "Dựng bút toán từ chứng từ, kiểm tra rồi duyệt để ghi sổ.",
      },
      reports: {
        title: "Báo cáo",
        desc: "Xem cân đối phát sinh, B01, B02 và B03 theo tháng.",
      },
      closing: {
        title: "Khóa kỳ",
        desc: "Kết chuyển và khóa sổ cuối kỳ.",
      },
    },
  },
  garage: {
    steps: {
      reception: {
        title: "Tiếp nhận xe",
        desc: "Phòng Dịch vụ mở phiếu dịch vụ, ghi tình trạng xe và hạng mục cần làm.",
      },
      supply: {
        title: "Mua và nhập hàng",
        desc: "Phòng Mua hàng lập đề nghị, đơn mua; Kho nhập phụ tùng về.",
      },
      repair: {
        title: "Sửa chữa, xuất vật tư",
        desc: "Kho xuất phụ tùng cho phiếu dịch vụ và theo dõi tồn.",
      },
      payment: {
        title: "Thu chi, công nợ",
        desc: "Kế toán đơn vị thu tiền khách, chi tiền nhà cung cấp và ghi chi phí vận hành.",
      },
      care: {
        title: "Chăm sóc khách",
        desc: "Gửi tin cảm ơn, nhận đánh giá sau khi xe ra xưởng.",
      },
      handover: {
        title: "Về kế toán công ty",
        desc: "Hóa đơn của Garage vào sổ kế toán công ty theo chi nhánh Phổ Quang.",
      },
    },
  },
  vinfast: {
    steps: {
      parts: {
        title: "Phụ tùng",
        desc: "Theo dõi nhập, xuất, tồn phụ tùng VinFast theo hóa đơn.",
      },
      handover: {
        title: "Về kế toán công ty",
        desc: "Hóa đơn, sao kê và bút toán nhập ở nhóm Đào Trí nằm chung bảng với kế toán công ty, gắn chi nhánh Đào Trí.",
      },
    },
  },
  lvl: {
    steps: {
      customers: {
        title: "Khách hàng, nhân sự",
        desc: "Khai báo khách hàng và nhân sự của chi nhánh.",
      },
      sales: {
        title: "Bán hàng",
        desc: "Lập đơn bán hàng. Chi nhánh này không xuất hóa đơn.",
      },
    },
  },
  sales: {
    steps: {
      customers: {
        title: "Khách hàng",
        desc: "Khai báo khách hàng trước khi bán.",
      },
      orders: {
        title: "Đơn bán hàng",
        desc: "Lập và theo dõi đơn bán hàng.",
      },
      invoice: {
        title: "Xuất hóa đơn",
        desc: "Xuất hóa đơn bán ra cho đơn đã giao.",
      },
      afterSales: {
        title: "Hậu mãi, bảo hành",
        desc: "Tiếp nhận và xử lý bảo hành sau bán.",
      },
      report: {
        title: "Báo cáo",
        desc: "Xem doanh số và tình hình bán hàng.",
      },
    },
  },
  purchasing: {
    steps: {
      suppliers: {
        title: "Nhà cung cấp",
        desc: "Khai báo nhà cung cấp trước khi mua.",
      },
      orders: {
        title: "Đơn mua hàng",
        desc: "Lập và theo dõi đơn mua hàng.",
      },
      receipt: {
        title: "Nhập kho",
        desc: "Nhập kho hàng mua về.",
      },
      invoice: {
        title: "Hóa đơn mua vào",
        desc: "Ghi nhận hóa đơn của nhà cung cấp.",
      },
      report: {
        title: "Báo cáo",
        desc: "Xem tình hình mua hàng.",
      },
    },
  },
  inventory: {
    steps: {
      vouchers: {
        title: "Chứng từ kho",
        desc: "Lập phiếu nhập, xuất, điều chỉnh kho.",
      },
      stock: {
        title: "Tồn kho",
        desc: "Xem số lượng tồn theo mặt hàng.",
      },
      tracking: {
        title: "Theo dõi hàng hóa",
        desc: "Theo dõi theo serial, lô.",
      },
      report: {
        title: "Tổng quan",
        desc: "Xem tổng quan kho.",
      },
    },
  },
  production: {
    steps: {
      bom: {
        title: "Định mức (BOM)",
        desc: "Khai báo định mức vật tư của sản phẩm.",
      },
      produce: {
        title: "Sản xuất",
        desc: "Lập và theo dõi lệnh sản xuất, lắp ráp.",
      },
      finished: {
        title: "Thành phẩm",
        desc: "Theo dõi thành phẩm đã hoàn tất.",
      },
    },
  },
  hr: {
    steps: {
      staff: {
        title: "Nhân sự",
        desc: "Khai báo nhân viên, chức vụ, chi nhánh làm việc.",
      },
      files: {
        title: "Hồ sơ đính kèm",
        desc: "Lưu hồ sơ, tài liệu đính kèm.",
      },
    },
  },
};

export const homeProcessEn: typeof homeProcessVi = {
  title: "{{section}} · Workflow",
  desc: "Work from left to right. Click a card to open the page, or search for what you want to do below.",
  menuEntry: "Workflow",
  searchPlaceholder: "Search for what you want to do…",
  intentsTitle: "I want to…",
  intentsEmpty: "No matching task found",
  intentsShowAll: "Show all {{count}} tasks",
  stepsTitle: "Steps",
  sourcesTitle: "Document sources",
  corner: "Row / Step",
  cornerByDepartment: "Step / Department",
  canvasTitle: "Workflow",
  flowsLabel: "I want to:",
  pickerPlaceholder: "Pick what you want to do to see the path",
  canvasDesc:
    "Documents move from left to right. Pick what you want to do to see the path, click a card to open the page.",
  canvasDescByDepartment:
    "Columns are departments, rows are steps; documents move from top to bottom. Pick what you want to do to see the path, click a card to open the page.",
  setupTitle: "Setup",
  setupDesc: "Shared master data, set once before you start.",
  legacyTitle: "Old versions",
  legacyDesc: "Kept for looking up old numbers; do not enter new data here.",
  stepMissing: "The system has no feature for this step yet.",
  openTarget: "Open {{title}}",
  workaround: "What is not supported yet",
  viewGuide: "View the {{title}} guide",
  guide: {
    desc: "Pick a flowchart, then click a box to see how it is done.",
    flows: "Flowcharts",
    example: "Worked example",
    cases: "Common situations",
    others: "Other pages",
    othersDesc: "Used when needed, outside the flowcharts above.",
    loadError: "The guide did not load",
    loadErrorHint: "Check your connection and try again.",
    retry: "Try again",
  },
  status: {
    available: "Available",
    partial: "Partly available",
    missing: "Not supported",
  },
  unknown: {
    title: "This module has no workflow page yet",
    desc: "Go back to Home to see the module map.",
    back: "Back to Home",
  },
  accounting: {
    steps: {
      documents: {
        title: "Documents",
        desc: "Bring invoices, bank statements and cash vouchers into the system.",
      },
      classify: {
        title: "Classify",
        desc: "Set the category, branch and invoiced or non-invoiced flag of each document.",
      },
      netoff: {
        title: "Net off",
        desc: "Match money received and paid with invoices to get the right debts.",
      },
      posting: {
        title: "Posting",
        desc: "Build journal entries from documents, check them, then approve to post.",
      },
      reports: {
        title: "Reports",
        desc: "View the trial balance, B01, B02 and B03 by month.",
      },
      closing: {
        title: "Period closing",
        desc: "Closing entries and locking the books at period end.",
      },
    },
  },
  garage: {
    steps: {
      reception: {
        title: "Vehicle reception",
        desc: "Service opens the service ticket and records the vehicle condition and work items.",
      },
      supply: {
        title: "Buy and receive",
        desc: "Purchasing raises requests and orders; Inventory receives the parts.",
      },
      repair: {
        title: "Repair and issue",
        desc: "Inventory issues parts to service tickets and tracks stock.",
      },
      payment: {
        title: "Cash and debts",
        desc: "Unit accounting collects from customers, pays suppliers and records operating expenses.",
      },
      care: {
        title: "Customer care",
        desc: "Send thank-you messages and collect ratings after the vehicle leaves.",
      },
      handover: {
        title: "To company accounting",
        desc: "Garage invoices enter the company books under the Pho Quang branch.",
      },
    },
  },
  vinfast: {
    steps: {
      parts: {
        title: "Parts",
        desc: "Track VinFast parts receipts, issues and stock by invoice.",
      },
      handover: {
        title: "To company accounting",
        desc: "Invoices, statements and journal entries entered in the Dao Tri group share the company tables, tagged with the Dao Tri branch.",
      },
    },
  },
  lvl: {
    steps: {
      customers: {
        title: "Customers and staff",
        desc: "Set up the branch's customers and staff.",
      },
      sales: {
        title: "Sales",
        desc: "Create sales orders. This branch does not issue invoices.",
      },
    },
  },
  sales: {
    steps: {
      customers: {
        title: "Customers",
        desc: "Set up customers before selling.",
      },
      orders: {
        title: "Sales orders",
        desc: "Create and track sales orders.",
      },
      invoice: {
        title: "Invoicing",
        desc: "Issue sales invoices for delivered orders.",
      },
      afterSales: {
        title: "After-sales, warranty",
        desc: "Receive and handle warranty requests.",
      },
      report: {
        title: "Reports",
        desc: "Review revenue and sales activity.",
      },
    },
  },
  purchasing: {
    steps: {
      suppliers: {
        title: "Suppliers",
        desc: "Set up suppliers before buying.",
      },
      orders: {
        title: "Purchase orders",
        desc: "Create and track purchase orders.",
      },
      receipt: {
        title: "Goods receipt",
        desc: "Receive purchased goods into stock.",
      },
      invoice: {
        title: "Purchase invoices",
        desc: "Record supplier invoices.",
      },
      report: {
        title: "Reports",
        desc: "Review purchasing activity.",
      },
    },
  },
  inventory: {
    steps: {
      vouchers: {
        title: "Stock vouchers",
        desc: "Create receipts, issues and adjustments.",
      },
      stock: {
        title: "Stock on hand",
        desc: "See quantity on hand per item.",
      },
      tracking: {
        title: "Goods tracking",
        desc: "Track by serial and lot.",
      },
      report: {
        title: "Overview",
        desc: "See the warehouse overview.",
      },
    },
  },
  production: {
    steps: {
      bom: {
        title: "Bill of materials",
        desc: "Define the materials for each product.",
      },
      produce: {
        title: "Production",
        desc: "Create and track production and assembly orders.",
      },
      finished: {
        title: "Finished goods",
        desc: "Track completed finished goods.",
      },
    },
  },
  hr: {
    steps: {
      staff: {
        title: "Staff",
        desc: "Set up employees, positions and branches.",
      },
      files: {
        title: "Attachments",
        desc: "Store documents and attachments.",
      },
    },
  },
};
