import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales/moduleRegistry";

export const garageCaseCustomerLocale: V2ModuleLocale = {
  vi: {
    unnamed: "Khách chưa có tên",
    customerCode: "Mã khách",
    noCode: "Phiếu không có mã khách nên bảng chỉ gồm phiếu đang mở",
    caseCount: "{{count}} phiếu dịch vụ",
    recoveryRate: "Tỷ lệ thu hồi",
    scope:
      "Các thẻ chỉ tính {{count}} phiếu hoàn thành, không bị loại khỏi công nợ và báo cáo. Tổng của bảng có thể lớn hơn.",
    totalReceivable: "Tổng phải thu",
    collected: "Đã thu",
    outstanding: "Còn nợ",
    maxAge: "Tuổi nợ lớn nhất",
    days: "{{count}} ngày",
    agingTitle: "Còn nợ theo tuổi nợ",
    aging: {
      days0To30: "0–30 ngày",
      days31To60: "31–60 ngày",
      days61To90: "61–90 ngày",
      daysOver90: "Trên 90 ngày",
      unknownAge: "Không rõ tuổi",
    },
    columns: {
      licensePlate: "Biển số xe",
      totalAmountWithTax: "Tổng phải thu",
      paidAmount: "Đã thu",
      agingDays: "Tuổi nợ",
      agingUnit: "ngày",
    },
    settled: "Đã thu đủ",
    unknownAge: "Không rõ",
    currentCase: "Phiếu đang mở",
    excludedDebt: "Không theo dõi công nợ",
    excludedReports: "Không tính vào báo cáo",
  },
  en: {
    unnamed: "Unnamed customer",
    customerCode: "Customer code",
    noCode:
      "This case has no customer code, so the table only lists the open case",
    caseCount: "{{count}} service cases",
    recoveryRate: "Recovery rate",
    scope:
      "The cards only count {{count}} completed cases that are not excluded from debt or reports. Table totals may be higher.",
    totalReceivable: "Total receivable",
    collected: "Collected",
    outstanding: "Outstanding",
    maxAge: "Oldest debt age",
    days: "{{count}} days",
    agingTitle: "Outstanding by debt age",
    aging: {
      days0To30: "0–30 days",
      days31To60: "31–60 days",
      days61To90: "61–90 days",
      daysOver90: "Over 90 days",
      unknownAge: "Unknown age",
    },
    columns: {
      licensePlate: "License plate",
      totalAmountWithTax: "Total receivable",
      paidAmount: "Collected",
      agingDays: "Debt age",
      agingUnit: "days",
    },
    settled: "Fully collected",
    unknownAge: "Unknown",
    currentCase: "Open case",
    excludedDebt: "Excluded from debt",
    excludedReports: "Excluded from reports",
  },
};

registerV2ModuleLocale("garageCaseCustomer", garageCaseCustomerLocale);
