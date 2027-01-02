import type { WorkflowCardActions } from "@/v2/core/workflow";
import type { HomeIntentView } from "../components/home-intent-list";
import type { HomeViewCard } from "../data/homeWorkflowView";
import type { HomeMenuSection, HomeViewer } from "../home.type";

/** Vị trí đang xem trên URL (`?flow=&step=`). */
export interface ProcessGuidePosition {
  flowId: string;
  stepId: string | null;
}

export interface ProcessGuideContentProps {
  group: string;
  sections: HomeMenuSection[];
  viewer: HomeViewer;
  intents: HomeIntentView[];
  intentId?: string | null;
  flowId?: string | null;
  stepId?: string | null;
  /** Thẻ của các bước theo sơ đồ cũ; trang chưa có trong lưu đồ sẽ hiện ở "Trang khác". */
  stepCards: HomeViewCard[];
  setup: HomeViewCard[];
  legacy: HomeViewCard[];
  actions: WorkflowCardActions;
  onIntentChange?: (intentId: string | null) => void;
  onPositionChange?: (position: ProcessGuidePosition) => void;
  onNavigate: (pageId: string, tab?: string) => void;
  onViewGuide: (cardKey: string) => void;
}
