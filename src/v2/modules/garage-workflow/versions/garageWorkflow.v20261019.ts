import type { WorkflowVersion } from "@/v2/core/workflow";

import { GARAGE_GUIDE } from "../garageGuideSource";
import { GARAGE_WORKFLOW_CANVASES } from "../garageWorkflowData";

/** Bản đầu của sơ đồ Garage Hub (19/10/2026). Giữ nguyên để xem lại; bản mới dựng thêm trên bản này. */
export const GARAGE_WORKFLOW_V20261019: WorkflowVersion = {
  id: "2026-10-19",
  releasedOn: "2026-10-19",
  label: {
    key: "workflow.versions.v20261019.label",
    fallback: "Bản 19/10/2026",
  },
  summary: {
    key: "workflow.versions.v20261019.summary",
    fallback: "Sơ đồ ban đầu: xưởng, thu chi, công nợ, OPEX, P&L",
  },
  canvases: GARAGE_WORKFLOW_CANVASES,
  guide: GARAGE_GUIDE,
};
