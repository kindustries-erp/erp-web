import type * as React from "react";

export interface V2SearchInputProps {
  /** Giá trị đã áp dụng; đổi từ bên ngoài (ví dụ xóa bộ lọc) thì ô nhập cập nhật theo */
  value?: string;
  onChange: (text: string) => void;
  placeholder?: string;
  /** Độ trễ (ms) trước khi gọi `onChange` lúc đang gõ. Enter hoặc nút xóa gọi ngay */
  debounceMs?: number;
  /** Mặc định rộng 160px từ `sm`, không giãn khi focus; trong drawer/modal truyền `sm:w-full` */
  className?: string;
  /** Class cho thẻ `<input>` (vd. cao 44px, chữ 16px trên mobile) */
  inputClassName?: string;
  /** Hiển thị AppTooltip chứa đầy đủ placeholder khi hover (mặc định true) */
  showTooltip?: boolean;
  /** Ref gắn vào thẻ `<input>` để focus bằng phím tắt */
  inputRef?: React.RefObject<HTMLInputElement>;
  /** Phím tắt ghi trong tooltip (vd `["Ctrl", "F"]`) */
  shortcutKeys?: string[];
}
