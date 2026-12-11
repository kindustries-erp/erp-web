import { FLOW } from "../garageAutoFlows";
import { card, edge } from "../endUserCanvas.data";
import type { WorkflowCanvasPatch } from "@/v2/core/workflow";

/** Bản 01/12/2026: thẻ hoa hồng KGara theo đơn (nội dung chi 6.1, 6.2, 6.3) trên canvas end-user. */
export const COMMISSION_END_USER_PATCH: WorkflowCanvasPatch = {
  addNodes: [
    card("hc", "voucher", 2, 4, "Hoa hồng KGara theo đơn (6.1 / 6.2 / 6.3)", [
      "Bắt buộc gắn phiếu dịch vụ",
      "6.1, 6.2: trừ đúng dòng hoa hồng",
      "6.3 HH chung: tạm chưa trừ công nợ",
      "Chi vượt số còn lại: cảnh báo",
    ]),
  ],
  addEdges: [
    edge("ee17", "hc", "p1", "Đã chi: trừ dòng hoa hồng", {
      steps: { [FLOW.manual]: 5 },
    }),
  ],
};
