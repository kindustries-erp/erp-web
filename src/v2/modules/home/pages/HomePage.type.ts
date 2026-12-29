import type { HomeMenuSection } from "../home.type";

export interface HomePageProps {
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
  /** Mở trang quy trình của phân hệ (`group`); không truyền thì lọc tại chỗ như cũ. */
  onOpenProcess?: (group: string) => void;
}
