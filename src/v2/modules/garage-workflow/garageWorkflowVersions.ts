import type { WorkflowVersionList } from "@/v2/core/workflow";

import { GARAGE_WORKFLOW_V20261019 } from "./versions/garageWorkflow.v20261019";
import { GARAGE_WORKFLOW_V20261201 } from "./versions/garageWorkflow.v20261201";

/**
 * Các phiên bản sơ đồ Garage Hub, mới nhất trước (phần tử đầu là bản hiện hành).
 * Đổi quy tắc nghiệp vụ: thêm một bản mới dựng trên bản trước, không sửa bản cũ.
 */
export const GARAGE_WORKFLOW_VERSIONS: WorkflowVersionList = [
  GARAGE_WORKFLOW_V20261201,
  GARAGE_WORKFLOW_V20261019,
];
