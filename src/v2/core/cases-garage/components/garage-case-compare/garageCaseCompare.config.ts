import type { GarageCaseDetail } from "../../cases";
import {
  formatCompareDate,
  formatCompareMoney,
} from "./garageCaseCompare.format";

export type GarageCaseCompareCellKind =
  | "text"
  | "plate"
  | "customer"
  | "profit"
  | "lineCount"
  | "lineDetails";

export interface GarageCaseCompareMetricRow {
  key: string;
  labelKey: string;
  fallback: string;
  numeric?: boolean;
  kind?: GarageCaseCompareCellKind;
  getText?: (record: GarageCaseDetail) => string | number;
}

export interface GarageCaseCompareSectionConfig {
  key: string;
  titleKey: string;
  fallback: string;
  rows: GarageCaseCompareMetricRow[];
}

const joinParts = (parts: Array<string | number | null | undefined>) =>
  parts.filter(Boolean).join(" ") || "—";

/** Cấu hình các nhóm chỉ tiêu cột 1 cho bảng ma trận so sánh 4 cột. */
export const GARAGE_CASE_COMPARE_SECTIONS: GarageCaseCompareSectionConfig[] = [
  {
    key: "vehicleCustomer",
    titleKey: "v2.garageCases.compare.sections.vehicleCustomer",
    fallback: "Xe & Khách hàng",
    rows: [
      {
        key: "plate",
        labelKey: "v2.garageCases.compare.fields.plate",
        fallback: "Biển số",
        kind: "plate",
      },
      {
        key: "vehicle",
        labelKey: "v2.garageCases.compare.fields.vehicle",
        fallback: "Hãng / dòng xe",
        getText: (r) =>
          joinParts([
            r.vehicleBrandName,
            r.vehicleModelName,
            r.manufactureYear,
          ]),
      },
      {
        key: "chassis",
        labelKey: "v2.garageCases.compare.fields.chassis",
        fallback: "Số khung",
        getText: (r) => r.chassisNumber || "—",
      },
      {
        key: "customer",
        labelKey: "v2.garageCases.compare.fields.customer",
        fallback: "Khách hàng",
        kind: "customer",
      },
      {
        key: "phone",
        labelKey: "v2.garageCases.compare.fields.phone",
        fallback: "SĐT",
        getText: (r) => r.customerPhone || "—",
      },
      {
        key: "payer",
        labelKey: "v2.garageCases.compare.fields.payer",
        fallback: "Bên thanh toán",
        getText: (r) => r.payerName || "—",
      },
      {
        key: "advisor",
        labelKey: "v2.garageCases.compare.fields.advisor",
        fallback: "Cố vấn",
        getText: (r) => r.advisorName || "—",
      },
      {
        key: "branch",
        labelKey: "v2.garageCases.compare.fields.branch",
        fallback: "Chi nhánh",
        getText: (r) => r.branchName || "—",
      },
    ],
  },
  {
    key: "timeline",
    titleKey: "v2.garageCases.compare.sections.timeline",
    fallback: "Mốc thời gian",
    rows: [
      {
        key: "receivedAt",
        labelKey: "v2.garageCases.compare.fields.receivedAt",
        fallback: "Tiếp nhận",
        numeric: true,
        getText: (r) => formatCompareDate(r.receivedAt ?? r.issuedAt),
      },
      {
        key: "startedAt",
        labelKey: "v2.garageCases.compare.fields.startedAt",
        fallback: "Bắt đầu",
        numeric: true,
        getText: (r) => formatCompareDate(r.startedAt),
      },
      {
        key: "expectedCompletionAt",
        labelKey: "v2.garageCases.compare.fields.expectedAt",
        fallback: "Dự kiến xong",
        numeric: true,
        getText: (r) => formatCompareDate(r.expectedCompletionAt),
      },
      {
        key: "completedAt",
        labelKey: "v2.garageCases.compare.fields.completedAt",
        fallback: "Hoàn thành",
        numeric: true,
        getText: (r) => formatCompareDate(r.completedAt),
      },
      {
        key: "deliveredAt",
        labelKey: "v2.garageCases.compare.fields.deliveredAt",
        fallback: "Giao xe",
        numeric: true,
        getText: (r) => formatCompareDate(r.deliveredAt),
      },
    ],
  },
  {
    key: "financials",
    titleKey: "v2.garageCases.compare.sections.financials",
    fallback: "Tài chính & Công nợ",
    rows: [
      {
        key: "totalAmountWithTax",
        labelKey: "v2.garageCases.compare.fields.totalAmount",
        fallback: "Tổng cộng",
        numeric: true,
        getText: (r) => formatCompareMoney(r.totalAmountWithTax),
      },
      {
        key: "vatAmount",
        labelKey: "v2.garageCases.compare.fields.vatAmount",
        fallback: "Thuế VAT",
        numeric: true,
        getText: (r) => formatCompareMoney(r.vatAmount),
      },
      {
        key: "revenue",
        labelKey: "v2.garageCases.compare.fields.revenue",
        fallback: "Doanh thu",
        numeric: true,
        getText: (r) => formatCompareMoney(r.revenue),
      },
      {
        key: "cost",
        labelKey: "v2.garageCases.compare.fields.cost",
        fallback: "Chi phí",
        numeric: true,
        getText: (r) => formatCompareMoney(r.cost),
      },
      {
        key: "profit",
        labelKey: "v2.garageCases.compare.fields.profit",
        fallback: "Lợi nhuận",
        numeric: true,
        kind: "profit",
      },
      {
        key: "paidAmount",
        labelKey: "v2.garageCases.compare.fields.paidAmount",
        fallback: "Đã thu",
        numeric: true,
        getText: (r) => formatCompareMoney(r.paidAmount),
      },
      {
        key: "outstandingAmount",
        labelKey: "v2.garageCases.compare.fields.outstandingAmount",
        fallback: "Còn phải thu",
        numeric: true,
        getText: (r) => formatCompareMoney(r.outstandingAmount),
      },
      {
        key: "payableAmount",
        labelKey: "v2.garageCases.compare.fields.payableAmount",
        fallback: "Phải trả",
        numeric: true,
        getText: (r) => formatCompareMoney(r.payableAmount),
      },
      {
        key: "remainingPayable",
        labelKey: "v2.garageCases.compare.fields.remainingPayable",
        fallback: "Còn phải trả",
        numeric: true,
        getText: (r) => formatCompareMoney(r.remainingPayable),
      },
      {
        key: "linkedInvoiceCount",
        labelKey: "v2.garageCases.compare.fields.linkedInvoices",
        fallback: "Hóa đơn gắn",
        numeric: true,
        getText: (r) => r.linkedInvoiceCount,
      },
    ],
  },
  {
    key: "lines",
    titleKey: "v2.garageCases.compare.lines.sectionTitle",
    fallback: "Hạng mục",
    rows: [
      {
        key: "lineCount",
        labelKey: "v2.garageCases.compare.lines.countLabel",
        fallback: "Số hạng mục",
        numeric: true,
        kind: "lineCount",
      },
      {
        key: "lineDetails",
        labelKey: "v2.garageCases.compare.lines.detailsLabel",
        fallback: "Chi tiết hạng mục",
        kind: "lineDetails",
      },
    ],
  },
];
