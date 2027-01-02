import type { WorkflowCardActions } from "@/v2/core/workflow";
import type { HomeIntentView } from "../components/home-intent-list";
import type { HomeProcessStepView } from "../components/home-process-stepper";
import type { HomeViewCard } from "../data/homeWorkflowView";
import type { SectionProcessView } from "../data/process/buildSectionProcess";
import type { HomeMenuSection, HomeViewer } from "../home.type";
import type { ProcessGuidePosition } from "./ProcessGuideContent.type";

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
  /** Mở sơ đồ toàn công ty (tầng 1); không truyền thì không hiện nút. */
  onOpenCompany?: () => void;
  /** Lưu đồ và bước đang xem (`?flow=&step=`), chỉ với phân hệ có lưu đồ. */
  flowId?: string | null;
  stepId?: string | null;
  onPositionChange?: (position: ProcessGuidePosition) => void;
  /** Người dùng đổi câu đang chọn trên sơ đồ; host ghi lại vào `?intent=`. */
  onIntentChange?: (intentId: string | null) => void;
}

type Translate = (
  key: string,
  options?: string | Record<string, unknown>,
) => string;

/** Bản desktop: sơ đồ canvas dựng từ dữ liệu trang đã tính theo người xem. */
export interface SectionProcessPageDesktopProps {
  view: SectionProcessView;
  viewer: HomeViewer;
  sections: HomeMenuSection[];
  intents: HomeIntentView[];
  intentId?: string | null;
  onIntentChange?: (intentId: string | null) => void;
  onNavigate: (pageId: string, tab?: string) => void;
  /** Mở hướng dẫn theo khóa thẻ (trang + tab). */
  onViewGuide: (cardKey: string) => void;
  t: Translate;
}

/** Bản điện thoại: danh sách việc muốn làm, các bước, thiết lập và bản cũ. */
export interface SectionProcessPageMobileProps {
  intents: HomeIntentView[];
  intentId?: string | null;
  steps: HomeProcessStepView[];
  setup: HomeViewCard[];
  legacy: HomeViewCard[];
  actions: WorkflowCardActions;
  onViewGuide: (cardKey: string) => void;
}
