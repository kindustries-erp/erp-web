/** Hàm dịch của họ employees (fallback dạng chuỗi) dùng cho các phần xem trước import */
export type EmployeeImportTranslate = (
  key: string,
  fallback?: string,
) => string;
