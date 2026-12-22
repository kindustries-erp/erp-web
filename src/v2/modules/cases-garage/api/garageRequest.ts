/** Header chi nhánh ERP của API garage v2: không bắt buộc, không gửi thì backend trả mọi chi nhánh. */
export const ERP_BRANCH_HEADER = "x-erp-branch-id";

/** Cấu hình request kèm chi nhánh ERP khi có chọn; không chọn thì rỗng. */
export const branchHeaders = (
  branchId?: string,
): { headers?: Record<string, string> } =>
  branchId ? { headers: { [ERP_BRANCH_HEADER]: branchId } } : {};

/** Bỏ các khóa rỗng để query string gọn và backend dùng giá trị mặc định. */
export function compactParams<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== "",
    ),
  ) as Partial<T>;
}

/** Tải dạng blob thì body lỗi cũng là blob: đổi lại JSON để hiện đúng thông báo của server. */
export async function readBlobError(error: unknown): Promise<never> {
  const response = (error as { response?: { data?: unknown } })?.response;
  if (response?.data instanceof Blob) {
    try {
      response.data = JSON.parse(await response.data.text());
    } catch {
      // Body không phải JSON: giữ nguyên, caller hiện thông báo mặc định.
    }
  }
  throw error;
}

/** Tên file trong `Content-Disposition` (ưu tiên `filename*` UTF-8). */
export function fileNameOf(header: unknown, fallback: string): string {
  const text = typeof header === "string" ? header : "";
  const utf = /filename\*=UTF-8''([^;]+)/i.exec(text);
  if (utf) return decodeURIComponent(utf[1]);
  const plain = /filename="?([^";]+)"?/i.exec(text);
  return plain?.[1] ?? fallback;
}
