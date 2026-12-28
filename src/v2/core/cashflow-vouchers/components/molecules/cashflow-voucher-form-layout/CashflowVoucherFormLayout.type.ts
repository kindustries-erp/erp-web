import type * as React from "react";

/**
 * Các nhóm của form dòng tiền, theo thứ tự hiển thị. Giá trị là `sectionKey` cho thanh mục lục;
 * giữ các khóa đã dùng ở form garage để nơi gọi và E2E cũ không đổi.
 */
export enum CashflowFormSection {
  INFO = "info",
  /** Nhóm riêng của từng phân hệ (garage: xe và phiếu dịch vụ; sao kê: quản lý). */
  OWN = "partner",
  ATTACHMENTS = "attachments",
  NOTE = "note",
  /** Đối tượng, ở cột phải của drawer. */
  PARTY = "transfer",
}

export interface CashflowFormSectionProps {
  section: CashflowFormSection;
  title: string;
  titleExtra?: React.ReactNode;
  /** Tiền tố `data-testid`, mặc định `cashflow-form-section`. */
  testIdPrefix?: string;
  children: React.ReactNode;
}

export interface CashflowVoucherFormLayoutProps {
  /** Tiêu đề các nhóm ở cột trái (đã dịch). */
  titles: {
    info: string;
    own: string;
    attachments: string;
    note: string;
  };
  /** Thu/Chi, chiếm cả hàng đầu. */
  type: React.ReactNode;
  /** Bốn ô chính: Số tiền, Ngày, Hình thức hoặc Tài khoản, Nội dung hoặc Mục đích. */
  main: React.ReactNode;
  /** Hàng ngay dưới bốn ô chính. */
  mainExtra?: React.ReactNode;
  own: React.ReactNode;
  ownTitleExtra?: React.ReactNode;
  attachments: React.ReactNode;
  note: React.ReactNode;
  testIdPrefix?: string;
}
