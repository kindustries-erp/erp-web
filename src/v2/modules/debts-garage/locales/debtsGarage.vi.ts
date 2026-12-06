export const debtsGarageVi = {
  page: {
    title: "Công nợ Garage (v2)",
    subtitle: "Phải thu và phải trả đọc từ sổ nợ, mặc định gộp theo xe",
  },
  tabs: {
    overview: "Tổng quan",
    debtsOverview: "Tổng quan công nợ",
    receivable: "Phải thu",
    payable: "Phải trả",
    stats: {
      remainingReceivable: "Còn phải thu",
      remainingPayable: "Còn phải trả",
    },
  },
  horizonDrawer: {
    title: "Phải thu: {{horizon}}",
    remaining: "Còn phải thu",
    received: "Đã thu",
    count: "Số phiếu",
  },
  groupDrawer: {
    createReceipt: "Tạo phiếu thu",
    related: "Liên quan",
    receivableParties: "Khách hàng, bảo hiểm (phải thu)",
    payableParties: "Nhà cung cấp, hoa hồng (phải trả)",
    noDebt: "Không có công nợ ở chiều này",
  },
  export: {
    title: "Xuất Excel công nợ garage",
    subtitle: "Xuất theo bộ lọc đang xem trên trang",
    columnsTitle: "Cột trong file (cố định)",
    kindLabel: "File xuất",
    kinds: {
      customers: "Phải thu",
      suppliers: "Phải trả",
      all: "Cả hai",
    },
    kindHints: {
      customers: "Giữ từ khóa và bộ lọc cột của bảng Phải thu",
      suppliers: "Giữ từ khóa và bộ lọc cột của bảng Phải trả",
      all: "Hai sheet; chỉ áp dụng cách gộp và phạm vi",
    },
    keyword: "Từ khóa",
    noKeyword: "Không có",
    columnFilters: "Lọc cột",
    columnFilterCount: "{{count}} điều kiện",
    none: "Không có",
    open: "Xuất Excel",
  },
  errors: {
    load: "Không tải được dữ liệu công nợ",
  },
};
