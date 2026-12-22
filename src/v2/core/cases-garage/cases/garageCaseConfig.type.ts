/** Cấu hình riêng của vụ việc garage (không dùng chung với module khác). */
export interface GarageCaseCategoryOption {
  id: string;
  code: string;
  name: string;
  nameEn: string | null;
  description: string | null;
  semanticKey: string | null;
  /** Mục đã tắt vẫn trả về để hiện giá trị cũ. */
  isActive: boolean;
}

export interface GarageCaseAttributeOption {
  value: string;
  label: string;
  labelEn?: string;
  labels?: { vi?: string; en?: string };
  /** Chỉ hiện khi thuộc tính cha đang mang giá trị này. */
  parentValue?: string;
}

export interface GarageCaseAttributeDefOption {
  id: string;
  code: string;
  name: string;
  nameEn: string | null;
  fieldType: string;
  options: GarageCaseAttributeOption[];
  parentAttrCode: string | null;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface GarageCaseConfigOptions {
  categories: GarageCaseCategoryOption[];
  attributeDefs: GarageCaseAttributeDefOption[];
}

/** Khóa là id định nghĩa. */
export type GarageCaseCustomAttributes = Record<string, string>;

/** Body `PATCH :id/config`. Field không gửi giữ nguyên; hai cờ không nhận null. */
export interface GarageCaseConfigPayload {
  categoryId?: string | null;
  classification?: string | null;
  excludeFromReports?: boolean;
  /** Phiếu OJ luôn theo hóa đơn đầu ra, giá trị gửi bị bỏ qua. */
  excludeFromDebt?: boolean;
  internalNotes?: string | null;
  /** Ghi chú sửa chữa in ở báo giá; rỗng hoặc null là xóa. */
  completionNote?: string | null;
  /** Bật/tắt "Xuất hóa đơn theo hạng mục riêng"; tắt thì dòng hóa đơn giữ nguyên, chỉ không dùng. */
  separateInvoiceLines?: boolean;
  /** Khóa là id hoặc mã định nghĩa; giá trị rỗng là xóa. */
  customAttributes?: Record<string, unknown>;
}
