import type { HomeMenuSection } from "../home.type";

export interface SectionProcessPageProps {
  /** Giá trị `?group=` trên URL. */
  group: string | null;
  /** Câu "Tôi muốn…" cần bung sẵn (`?intent=`), đến từ Ctrl+K. */
  intentId?: string | null;
  /** Cấu hình menu của shell: nguồn duy nhất cho tên, icon, đường dẫn và quyền. */
  sections: HomeMenuSection[];
  isAdmin: boolean;
  isImpersonating: boolean;
  /** Mở trang theo id mục menu, kèm tab nếu có. */
  onNavigate: (pageId: string, tab?: string) => void;
  onGoHome: () => void;
}
