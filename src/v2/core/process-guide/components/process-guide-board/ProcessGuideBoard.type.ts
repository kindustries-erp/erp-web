import type { ProcessGuideDiagram } from "../../processGuide.type";
import type { ProcessGuideStepView } from "../../processGuideView.type";

export interface ProcessGuideBoardProps {
  title: string;
  diagram: ProcessGuideDiagram;
  steps: ProcessGuideStepView[];
  /** Tên làn theo id. */
  lanes: Record<string, string>;
  /** Tên giai đoạn theo id. */
  phases: Record<string, string>;
  /** Câu hỏi của điểm rẽ theo id ô. */
  decisions: Record<string, string>;
  /** Nhãn mũi tên theo khóa `label` của cạnh. */
  branches: Record<string, string>;
  activeId?: string | null;
  onSelect: (stepId: string) => void;
}
