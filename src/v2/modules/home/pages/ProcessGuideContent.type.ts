import type { HomeIntentView } from "../components/home-intent-list";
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
  onPositionChange?: (position: ProcessGuidePosition) => void;
  onNavigate: (pageId: string, tab?: string) => void;
}
