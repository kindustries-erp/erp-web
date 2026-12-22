import type { HomeMenuSection } from "../home.type";

export interface HomePageProps {
  /** Cấu hình menu của shell: nguồn duy nhất cho tên, icon, đường dẫn và quyền. */
  sections: HomeMenuSection[];
  isAdmin: boolean;
  isImpersonating: boolean;
  /** Mở trang theo id mục menu. */
  onNavigate: (pageId: string) => void;
}

export interface HomePageDesktopProps extends HomePageProps {
  /** Chuyển sang chế độ xem Sơ đồ Canvas hòa vào trang. */
  onOpenCanvas?: () => void;
}

export interface HomePageDesktopCanvasProps extends HomePageProps {
  /** Quay lại chế độ xem Bản đồ phân hệ. */
  onSwitchToHub?: () => void;
}
