export interface InvoiceCopyCellProps {
  value?: string | null;
  /** Nhãn nút copy, ví dụ "Copy MST" */
  copyLabel: string;
  /** Mã (MST, ký hiệu): chữ đều nét để dễ so */
  mono?: boolean;
}
