import type { ErpHomeMenuSection } from "../erpHome.type";

export interface ErpHomePageProps {
  /** Cấu hình menu của shell: nguồn duy nhất cho tên, icon, đường dẫn và quyền. */
  sections: ErpHomeMenuSection[];
  isAdmin: boolean;
  isImpersonating: boolean;
  /** Mở trang theo id mục menu. */
  onNavigate: (pageId: string) => void;
}
