export interface V2PendingFilesFieldProps {
  /** Tệp đã chọn, chờ tải lên sau khi chứng từ được tạo. */
  files: File[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
  /** Tổng số tệp tối đa. Đủ thì ẩn ô chọn tệp. Bỏ trống là không giới hạn. */
  maxFiles?: number;
  /** Đuôi tệp hoặc mime được nhận (truyền cho V2FileUpload). */
  accept?: string[];
  maxSizeBytes?: number;
  /** Nhãn trên ô chọn tệp. Mặc định "Đính kèm tài liệu". */
  label?: string;
  hint?: string;
  /** Ô chọn tệp thấp một hàng. */
  compact?: boolean;
  disabled?: boolean;
  className?: string;
}
