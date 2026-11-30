import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales/moduleRegistry";

export const garageCaseConfigFormLocale: V2ModuleLocale = {
  vi: {
    classification: "Phân loại phiếu (ERP)",
    classificationPlaceholder: "Chọn phân loại",
    reportsHint:
      "Loại phiếu này khỏi báo cáo lãi lỗ, checkpoint và doanh thu garage",
    debtHint: "Loại phiếu này khỏi sổ theo dõi công nợ khách hàng garage",
    debtLocked: "Xe ngoài (OJ) theo hóa đơn đầu ra, hệ thống tính lại khi lưu",
    selectPlaceholder: "Chọn giá trị",
    selectParentFirst: "Chọn thuộc tính cha trước",
    inactive: "Thuộc tính đã tắt, chỉ xem",
    notes: "Ghi chú ERP",
    notesPlaceholder: "Ghi chú nội bộ trên ERP",
  },
  en: {
    classification: "Case classification (ERP)",
    classificationPlaceholder: "Select a classification",
    reportsHint:
      "Leave this case out of the garage P&L, checkpoint and revenue reports",
    debtHint: "Leave this case out of the garage customer debt ledger",
    debtLocked:
      "Outside vehicles (OJ) follow sales invoices; recalculated on save",
    selectPlaceholder: "Select a value",
    selectParentFirst: "Select the parent attribute first",
    inactive: "Inactive attribute, read only",
    notes: "ERP notes",
    notesPlaceholder: "Internal ERP notes",
  },
};

registerV2ModuleLocale("garageCaseConfigForm", garageCaseConfigFormLocale);
