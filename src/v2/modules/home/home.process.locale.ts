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
  canvasTitle: "Quy trình",
  flowsLabel: "Tôi muốn:",
  pickerPlaceholder: "Chọn việc bạn muốn làm để xem đường đi",
  canvasDesc:
    "Chứng từ đi từ trái sang phải. Chọn việc bạn muốn làm để thấy đường đi, bấm thẻ để mở trang.",
  setupTitle: "Thiết lập",
  setupDesc: "Danh mục dùng chung, khai báo một lần trước khi làm.",
  legacyTitle: "Bản cũ",
  legacyDesc: "Giữ để tra cứu số liệu cũ, không nhập mới ở đây.",
  stepMissing: "Phần mềm chưa có chức năng cho bước này.",
  openTarget: "Mở {{title}}",
  workaround: "Phần chưa làm được",
  viewGuide: "Xem hướng dẫn {{title}}",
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
  canvasTitle: "Workflow",
  flowsLabel: "I want to:",
  pickerPlaceholder: "Pick what you want to do to see the path",
  canvasDesc:
    "Documents move from left to right. Pick what you want to do to see the path, click a card to open the page.",
  setupTitle: "Setup",
  setupDesc: "Shared master data, set once before you start.",
  legacyTitle: "Old versions",
  legacyDesc: "Kept for looking up old numbers; do not enter new data here.",
  stepMissing: "The system has no feature for this step yet.",
  openTarget: "Open {{title}}",
  workaround: "What is not supported yet",
  viewGuide: "View the {{title}} guide",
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
};
