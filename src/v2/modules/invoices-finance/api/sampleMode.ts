/**
 * Dữ liệu mẫu chỉ dùng cho test và Storybook.
 * Không suy ra từ API URL rỗng: bản deploy để URL rỗng để gọi API cùng địa chỉ.
 * Lỗi gọi API thật KHÔNG được thay bằng dữ liệu mẫu: trả lỗi về cho UI.
 */
export const isInvoiceSampleMode = () =>
  import.meta.env.MODE === "test" || import.meta.env.VITE_STORYBOOK === "true";
