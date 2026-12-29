import type * as React from "react";

import type { V2InputSize } from "../../atoms/v2-input/V2Input.type";
import type { V2ComboboxOption } from "../v2-combobox/V2Combobox.type";

/** Ô nhập chữ tự do có gợi ý: gõ để lọc, chọn gợi ý để điền nhanh; không khớp vẫn giữ chữ đã gõ. */
export interface V2AutocompleteInputProps {
  /** Chữ đang hiển thị trong ô. */
  value: string;
  /** Người dùng gõ (giá trị tự do, chưa gắn gợi ý nào). */
  onChange: (text: string) => void;
  /** Danh sách gợi ý; component tự lọc theo chữ đang gõ (bỏ dấu). */
  options: V2ComboboxOption[];
  /** Chọn một gợi ý: ô điền nhãn của gợi ý. */
  onSelect: (option: V2ComboboxOption) => void;
  /** Tự lọc `options` theo chữ đang gõ (mặc định có). Tắt khi server đã lọc sẵn. */
  filterOptions?: boolean;
  /** Gọi khi gõ để module tìm trên server và thay `options`. */
  onSearchChange?: (query: string) => void;
  loading?: boolean;
  /** Số gợi ý tối đa hiển thị (mặc định 8). */
  maxSuggestions?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  "aria-label"?: string;
  /** Node đặt đầu ô (ví dụ tiền tố `+84` của ô SĐT). */
  leftIcon?: React.ReactNode;
  /** Kiểu bàn phím trên mobile (ví dụ `numeric`). */
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  /** Kiểu input (mặc định `text`; ô SĐT dùng `tel`). */
  type?: "text" | "tel" | "search";
  /** Trạng thái lỗi của ô. */
  error?: boolean | string;
  /** Cỡ ô (mặc định `lg`); ô trong bảng dòng dùng `xs`. */
  sizeVariant?: V2InputSize;
  /** Class cho khung gợi ý (render qua portal, mặc định rộng bằng ô; ví dụ `w-[26rem]` khi ô nằm trong cột hẹp). */
  panelClassName?: string;
  /**
   * Ô tự giãn xuống nhiều dòng để đọc hết chữ dài (tên hàng trong bảng dòng). Vẫn là một dòng dữ liệu: Enter và
   * nội dung dán có xuống dòng không tạo dòng mới. Chỉ dùng với cỡ `xs`; bỏ qua `type` và `leftIcon`.
   */
  multiline?: boolean;
  /** Rời ô (sau khi danh sách gợi ý đã đóng). */
  onBlur?: () => void;
}
