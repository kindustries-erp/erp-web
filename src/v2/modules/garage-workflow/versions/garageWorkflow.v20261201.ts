import {
  extendGuideContent,
  extendWorkflowCanvas,
  type GuideSource,
  type WorkflowVersion,
} from "@/v2/core/workflow";

import { DEV_GUIDE, END_USER_GUIDE } from "../guide/guideContent.data";
import { COMMISSION_END_USER_PATCH } from "./commission.canvas.data";
import {
  COMMISSION_DEV_GUIDE_PATCH,
  COMMISSION_END_USER_GUIDE_PATCH,
  COMMISSION_GUIDE_DETAILS,
} from "./commission.guide.data";
import { GARAGE_WORKFLOW_V20261019 } from "./garageWorkflow.v20261019";

const base = GARAGE_WORKFLOW_V20261019;
const baseGuide = base.guide as GuideSource;

const END_USER_GUIDE_V20261201 = extendGuideContent(
  END_USER_GUIDE,
  COMMISSION_END_USER_GUIDE_PATCH,
);
const DEV_GUIDE_V20261201 = extendGuideContent(
  DEV_GUIDE,
  COMMISSION_DEV_GUIDE_PATCH,
);

/** Bản 01/12/2026: thêm hoa hồng KGara theo đơn (thẻ 6.1/6.2/6.3, mục hướng dẫn, quy tắc mới). */
export const GARAGE_WORKFLOW_V20261201: WorkflowVersion = {
  id: "2026-12-01",
  releasedOn: "2026-12-01",
  label: {
    key: "workflow.versions.v20261201.label",
    fallback: "Bản 01/12/2026",
  },
  summary: {
    key: "workflow.versions.v20261201.summary",
    fallback:
      "Thêm hoa hồng KGara theo đơn: nội dung chi 6.1, 6.2, 6.3 và danh sách kiểm",
  },
  canvases: {
    ...base.canvases,
    "end-user": extendWorkflowCanvas(
      base.canvases["end-user"],
      COMMISSION_END_USER_PATCH,
    ),
  },
  guide: {
    ...baseGuide,
    contentFor: (canvas) =>
      canvas.audience === "dev"
        ? DEV_GUIDE_V20261201
        : END_USER_GUIDE_V20261201,
    details: { ...baseGuide.details, ...COMMISSION_GUIDE_DETAILS },
  },
};
