import type { HomeMenuSection } from "../home.type";

export interface CompanyFlowPageProps {
  /** Cấu hình menu của shell: nguồn duy nhất cho tên, icon, đường dẫn và quyền. */
  sections: HomeMenuSection[];
  isAdmin: boolean;
  isImpersonating: boolean;
  /** Mở trang theo id mục menu, kèm tab và tham số URL thêm (ví dụ `branch`) nếu có. */
  onNavigate: (
    pageId: string,
    tab?: string,
    query?: Record<string, string>,
  ) => void;
  /** Mở trang quy trình chi tiết của một phân hệ (tầng 2). */
  onOpenProcess: (group: string) => void;
}
