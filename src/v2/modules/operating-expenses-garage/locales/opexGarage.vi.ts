export const opexGarageVi = {
  page: {
    title: "Chi phí vận hành Garage",
    subtitle: "Bảng kê chi phí theo kỳ, đồng bộ từ V1 để kiểm thử",
  },
  tabs: {
    all: "Tất cả",
  },
  actions: {
    create: "Thêm chi phí",
    view: "Xem chi tiết",
    edit: "Chỉnh sửa",
    duplicate: "Nhân đôi",
    delete: "Xóa",
    export: "Xuất Excel",
    groupLookup: "Tra cứu",
    groupOperate: "Thao tác",
  },
  delete: {
    title: "Xóa khoản chi phí",
    message:
      "Khoản chi phí sẽ bị xóa mềm khỏi danh sách. Anh/chị có chắc không?",
  },
  drawer: {
    viewTitle: "Chi tiết chi phí",
    createTitle: "Thêm chi phí",
    editTitle: "Sửa chi phí",
    duplicateTitle: "Nhân đôi chi phí",
    save: "Lưu",
    cancel: "Hủy",
    sectionGeneral: "Thông tin chung",
    sectionAmount: "Số tiền",
    sectionRecurrence: "Lặp tháng",
    costGroup: "Nhóm chi phí",
    v1Notice:
      "Dòng đồng bộ từ V1. Người dùng vẫn nhập ở V1, nên lần V1 sửa tiếp theo sẽ ghi đè thay đổi ở đây.",
    readOnlyNotice:
      "Dòng ghi nhận từ phiếu chi, chỉ sửa được tại Thu chi garage.",
    required: "Vui lòng nhập đủ kỳ, loại chi phí, nội dung và số tiền",
  },
  export: {
    title: "Xuất Excel bảng kê chi phí",
    subtitle:
      "Tạo file theo kỳ hoặc theo bộ lọc của bảng, tải lại file đã tạo.",
    columnsTitle: "Cột trong file (cố định)",
    groupColumns: "Bảng kê",
    categoryCode: "Mã loại",
    fromVoucher: "Từ phiếu chi",
    costGroupFilter: "Nhóm chi phí",
    keyword: "Từ khóa",
    noKeyword: "Không có",
    columnFilters: "Lọc theo cột",
    columnFilterCount: "{{count}} cột",
    none: "Không có",
  },
  readOnlyReason: "Dòng ghi nhận từ phiếu chi, sửa tại Thu chi garage",
  toast: {
    listError: "Không tải được danh sách chi phí",
    created: "Đã thêm chi phí",
    updated: "Đã cập nhật chi phí",
    deleted: "Đã xóa chi phí",
    recurring: "Đã áp dụng: cập nhật {{updated}}, tạo mới {{created}} kỳ",
    saveError: "Không lưu được chi phí",
  },
};
